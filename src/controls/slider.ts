import { css, html, LitElement } from 'lit';
import { shared } from '../styles';

/** A slider that reports only the final value and ignores outside changes while held. */
export class Slider extends LitElement {
  static properties = { value: { type: Number }, min: { type: Number }, max: { type: Number }, label: {} };
  declare value: number;
  declare min: number;
  declare max: number;
  declare label: string;
  private held = false;

  static styles = [shared, css`
    :host { display: block; }
    input { width: 100%; height: 36px; margin: 0; accent-color: var(--slider-color, #ffb84d); cursor: pointer; }
  `];

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.label = '';
  }

  render() {
    return html`<input type="range" min=${this.min} max=${this.max} aria-label=${this.label}
      @input=${() => { this.held = true; }} @change=${this.released} @pointerup=${this.letGo} @pointercancel=${this.letGo} @blur=${this.letGo}>`;
  }

  protected updated(): void {
    if (this.held) return;
    this.renderRoot.querySelector('input')!.value = String(Math.round(this.value));
  }

  private released(e: Event): void {
    this.held = false;
    this.dispatchEvent(new CustomEvent('hdc-slide', { detail: Number((e.target as HTMLInputElement).value) }));
  }

  /** A drag back to the start ends without a change event. */
  private readonly letGo = () => {
    setTimeout(() => {
      this.held = false;
      this.requestUpdate();
    });
  };
}

customElements.define('hdc-slider', Slider);
