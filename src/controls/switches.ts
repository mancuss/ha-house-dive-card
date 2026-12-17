import { html, nothing } from 'lit';
import { moreInfo } from '../navigate';
import { Control } from './base';
import './slider';

export class LightControl extends Control {
  render() {
    const on = this.current('state', this.state?.state) === 'on';
    const modes: string[] = this.state?.attributes.supported_color_modes ?? [];
    const dimmable = this.available && on && modes.some((m) => m !== 'onoff');
    const percent = this.current('brightness', Math.round((this.state?.attributes.brightness ?? 0) / 2.55));
    const next = on ? 'off' : 'on';
    return html`<div class=${this.rowClass}>
        ${this.heading(['state', 'brightness'], dimmable ? `${percent}%` : undefined)}
        ${this.toggle(on, () => this.call('state', next, `light.turn_${next}`, undefined, (e) => e.state === next))}
      </div>
      ${dimmable ? html`<hdc-slider .value=${percent} .min=${1} .label=${`${this.friendlyName}: ${this.text('brightness')}`}
        @hdc-slide=${(e: CustomEvent<number>) => this.dim(e.detail)}></hdc-slider>` : nothing}`;
  }

  private dim(percent: number): void {
    this.call('brightness', percent, 'light.turn_on', { brightness_pct: percent },
      (e) => Math.abs((e.attributes.brightness ?? 0) / 2.55 - percent) <= 1);
  }
}

export class SwitchControl extends Control {
  render() {
    const on = this.current('state', this.state?.state) === 'on';
    const next = on ? 'off' : 'on';
    return html`<div class=${this.rowClass}>${this.heading(['state'])}
      ${this.toggle(on, () => this.call('state', next, `switch.turn_${next}`, undefined, (e) => e.state === next))}</div>`;
  }
}

const OPEN = 1;
const CLOSE = 2;
const STOP = 8;

export class CoverControl extends Control {
  render() {
    const position = this.state?.attributes.current_position;
    const where = typeof position === 'number' ? `${position}%` : this.state && (this.hass.formatEntityState?.(this.state) ?? this.state.state);
    const button = (flag: number, cls: string, icon: string, label: string, run: () => void) => this.supports(flag)
      ? html`<button class="round ${cls}" ?disabled=${!this.available} aria-label="${this.friendlyName}: ${label}" @click=${run}><ha-icon icon=${icon}></ha-icon></button>`
      : nothing;
    const moving = (...states: string[]) => (e: { state: string }) => states.includes(e.state);
    return html`<div class=${this.rowClass}>${this.heading(['move'], where)}
      ${button(OPEN, 'open', 'mdi:arrow-up', this.text('open'), () => this.call('move', 'open', 'cover.open_cover', undefined, moving('open', 'opening')))}
      ${button(STOP, 'stop', 'mdi:stop', this.text('stop'), () => this.call('move', 'stop', 'cover.stop_cover'))}
      ${button(CLOSE, 'close', 'mdi:arrow-down', this.text('close_cover'), () => this.call('move', 'close', 'cover.close_cover', undefined, moving('closed', 'closing')))}
    </div>`;
  }
}

/** Anything without its own control: its state, and Home Assistant's dialog on click. */
export class OtherControl extends Control {
  static properties = { ...Control.properties, name: {} };
  declare name: string;

  render() {
    const value = this.state ? (this.hass.formatEntityState?.(this.state) ?? this.state.state) : this.text('unavailable');
    const name = this.name ?? this.friendlyName;
    return html`<button class=${this.rowClass} style="width:100%;text-align:left" aria-label="${name}: ${value}" @click=${() => moreInfo(this, this.entity)}>
      <span class="name"><span>${name}</span></span>
      <span class="value">${value}</span></button>`;
  }
}

customElements.define('hdc-light', LightControl);
customElements.define('hdc-switch', SwitchControl);
customElements.define('hdc-cover', CoverControl);
customElements.define('hdc-other', OtherControl);
