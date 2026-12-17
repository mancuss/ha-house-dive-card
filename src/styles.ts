import { css } from 'lit';

export const COLORS = { solar: '#ffc94a', battery: '#4ade80', grid: '#60a5fa', home: '#f4f7ff' };

export const shared = css`
  * { box-sizing: border-box; }
  :host { color: #eaf1ff; font-family: var(--primary-font-family, system-ui, sans-serif); }
  button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .glass {
    background: rgba(9, 18, 40, 0.66); border: 1px solid rgba(124, 170, 255, 0.24); border-radius: 14px;
    backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
  }
  button.glass:hover { border-color: rgba(124, 170, 255, 0.6); }
  :focus-visible { outline: 2px solid #8fc0ff; outline-offset: 2px; }
  ha-icon { --mdc-icon-size: 20px; display: inline-flex; }
`;
