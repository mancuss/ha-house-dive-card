import { html } from 'lit';
import '../chart';
import { Control } from './base';

export class SensorControl extends Control {
  static properties = { ...Control.properties, name: {}, color: {} };
  declare name: string;
  declare color: string;

  render() {
    const n = this.state && this.state.state !== '' ? Number(this.state.state) : NaN;
    const unit = this.state?.attributes.unit_of_measurement ?? '';
    const value = Number.isFinite(n) ? `${this.number(n)}${unit === '%' || unit.startsWith('°') ? '' : ' '}${unit}` : this.text('no_data');
    return html`<div class="row"><div class="name"><span>${this.name}</span></div><span class="value">${value}</span></div>
      <hdc-chart style="--chart-color:${this.color}" .hass=${this.hass} .entity=${this.entity}></hdc-chart>`;
  }
}

customElements.define('hdc-sensor', SensorControl);
