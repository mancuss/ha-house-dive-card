import type { Hass, HassEntity } from './types';

export interface Pending<T = unknown> { value: T | undefined; error: boolean }

interface Request extends Pending { confirmed: (e: HassEntity) => boolean; timer: ReturnType<typeof setTimeout> | undefined }

const CONFIRM_MS = 5_000;
const ERROR_MS = 4_000;

export function isAvailable(e: HassEntity | undefined): e is HassEntity {
  return Boolean(e) && e!.state !== 'unavailable';
}

/**
 * The only place that calls Home Assistant services. Controls show the requested value
 * at once; it is dropped when confirmed, or reverted with an error when it is not.
 */
export class Actions {
  private readonly requests = new Map<string, Request>();

  constructor(private readonly getHass: () => Hass, private readonly onChange: () => void) {}

  pending(entity: string, key: string): Pending | undefined {
    const r = this.requests.get(`${entity}|${key}`);
    return r && { value: r.value, error: r.error };
  }

  async run<T>(
    entity: string, key: string, value: T,
    call: { domain: string; service: string; data?: object },
    confirmed: ((e: HassEntity) => boolean) | null, // null: nothing to wait for
  ): Promise<void> {
    await this.send([entity], key, value, call, confirmed, entity);
  }

  async toggleLights(ids: string[]): Promise<void> {
    const hass = this.getHass();
    const usable = ids.filter((id) => isAvailable(hass.states[id]));
    if (!usable.length) return;
    const target = usable.some((id) => hass.states[id].state === 'on') ? 'off' : 'on';
    await this.send(usable, 'state', target, { domain: 'light', service: `turn_${target}` }, (e) => e.state === target, usable);
  }

  hassChanged(): void {
    const { states } = this.getHass();
    for (const [id, r] of this.requests) {
      const entity = states[id.split('|')[0]];
      if (!r.error && entity && r.confirmed(entity)) this.forget(id);
    }
  }

  dispose(): void {
    for (const id of [...this.requests.keys()]) this.forget(id);
  }

  private async send(
    entities: string[], key: string, value: unknown,
    call: { domain: string; service: string; data?: object },
    confirmed: ((e: HassEntity) => boolean) | null, target: string | string[],
  ): Promise<void> {
    const hass = this.getHass();
    if (!entities.every((id) => isAvailable(hass.states[id]))) return;
    const mine = entities.map((entity) => {
      const id = `${entity}|${key}`;
      this.forget(id);
      const request: Request = { value, error: false, confirmed: confirmed ?? (() => true), timer: undefined };
      request.timer = setTimeout(() => this.fail(id, request), CONFIRM_MS);
      this.requests.set(id, request);
      return { id, request };
    });
    this.onChange();
    try {
      await hass.callService(call.domain, call.service, call.data ?? {}, { entity_id: target });
      if (!confirmed) for (const { id, request } of mine) if (this.requests.get(id) === request) this.forget(id);
      this.hassChanged(); // the device may already be in the requested state
      this.onChange();
    } catch {
      for (const { id, request } of mine) this.fail(id, request);
    }
  }

  private fail(id: string, request: Request): void {
    if (this.requests.get(id) !== request) return; // replaced or confirmed meanwhile
    clearTimeout(request.timer);
    request.value = undefined;
    request.error = true;
    request.timer = setTimeout(() => {
      this.forget(id);
      this.onChange();
    }, ERROR_MS);
    this.onChange();
  }

  private forget(id: string): void {
    clearTimeout(this.requests.get(id)?.timer);
    this.requests.delete(id);
  }
}
