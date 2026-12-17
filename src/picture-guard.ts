import type { ReactiveController, ReactiveControllerHost } from 'lit';

const RETRY_MS = 30_000;

/** Remembers a picture that failed to load and tries it again in the background. */
export class PictureGuard implements ReactiveController {
  private src: string | null = null;
  private timer?: ReturnType<typeof setInterval>;

  constructor(private readonly host: ReactiveControllerHost) { host.addController(this); }

  failed(src: string): boolean { return this.src === src; }

  fail(src: string): void {
    this.src = src;
    this.watch();
    this.host.requestUpdate();
  }

  hostConnected(): void { if (this.src) this.watch(); }
  hostDisconnected(): void { clearInterval(this.timer); }

  private watch(): void {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      const src = this.src!;
      const probe = new Image();
      probe.onload = () => {
        if (this.src !== src) return;
        clearInterval(this.timer);
        this.src = null;
        this.host.requestUpdate();
      };
      probe.src = src;
    }, RETRY_MS);
  }
}
