// Draws the invented demo house twice from one camera: with the roof on and off.
// Run: node demo/draw.mjs
import { writeFileSync } from 'node:fs';

const W = 1600, H = 1000;
const eye = [9, -20, 25], look = [9, 4.6, 0], focal = 1290;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const fwd = unit(sub(look, eye)), right = unit(cross(fwd, [0, 0, 1])), up = cross(right, fwd);
const px = (p) => { const d = sub(p, eye), z = dot(d, fwd); return [W / 2 + (dot(d, right) / z) * focal, H / 2 - (dot(d, up) / z) * focal]; };
// The inside picture is cropped closer, so the card has something to zoom.
const FULL = [0, 0, W, H], CLOSE = [340, 215, 800, 520];
const pct = (p, [x0, y0, w, h] = FULL) => { const [x, y] = px(p); return [+((x - x0) / w * 100).toFixed(2), +((y - y0) / h * 100).toFixed(2)]; };
const close = (p) => pct(p, CLOSE);
const pts = (ps) => ps.map((p) => px(p).map((v) => v.toFixed(1)).join(',')).join(' ');
const poly = (ps, fill, extra = '') => `<polygon points="${pts(ps)}" fill="${fill}" ${extra}/>`;
const line = (ps, extra) => `<polyline points="${pts(ps)}" fill="none" ${extra}/>`;
const floor = (x0, y0, x1, y1, z = 0) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const EDGE = 'stroke="#5aa8ff" stroke-width="2.4" stroke-linejoin="round" filter="url(#glow)"';

// A box seen from the front and above: front, visible side, top.
function box(x0, y0, x1, y1, z0, z1, [top, front, side], edge = '') {
  const cx = (x0 + x1) / 2;
  const s = cx < eye[0] ? x1 : x0;
  return poly([[s, y0, z0], [s, y1, z0], [s, y1, z1], [s, y0, z1]], side)
    + poly([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], front)
    + poly(floor(x0, y0, x1, y1, z1), top, edge);
}
const lamp = (x, y, z, r = 60, o = 0.8) => { const [a, b] = px([x, y, z]); return `<circle cx="${a}" cy="${b}" r="${r}" fill="url(#lamp)" opacity="${o}"/>`; };
const plant = (x, y, s = 1) => { const [a, b] = px([x, y, 0.5 * s]); const r = 15 * s; return `<g><ellipse cx="${a}" cy="${b + r * 0.9}" rx="${r * 0.6}" ry="${r * 0.4}" fill="#c9b79c"/>${[0, 60, 120, 180, 240, 300].map((d) => `<ellipse cx="${a}" cy="${b - r * 0.6}" rx="${r * 0.3}" ry="${r * 0.95}" fill="${d % 120 ? '#3f6b46' : '#2f5438'}" transform="rotate(${d} ${a} ${b})"/>`).join('')}</g>`; };
const tree = (x, y, s) => { const [a, b] = px([x, y, 1.6 * s]); const r = 44 * s; return `<g><ellipse cx="${a + r * 0.2}" cy="${b + r * 1.1}" rx="${r * 1.2}" ry="${r * 0.5}" fill="#020712" opacity=".6"/><circle cx="${a}" cy="${b}" r="${r}" fill="#15332d"/><circle cx="${a - r * 0.35}" cy="${b - r * 0.3}" r="${r * 0.62}" fill="#1d463b"/><circle cx="${a + r * 0.3}" cy="${b - r * 0.42}" r="${r * 0.46}" fill="#27594a"/></g>`; };

const defs = `<defs>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>
  <radialGradient id="lamp"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".85"/><stop offset=".35" stop-color="#ffb866" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient>
  <radialGradient id="yard" cx=".5" cy=".52" r=".55"><stop offset="0" stop-color="#15302f"/><stop offset=".7" stop-color="#0c1c28"/><stop offset="1" stop-color="#040913" stop-opacity="0"/></radialGradient>
  <linearGradient id="roof" x2="0" y2="1"><stop offset="0" stop-color="#46536b"/><stop offset="1" stop-color="#2b364c"/></linearGradient>
  <linearGradient id="panel" x2="1" y2="1"><stop offset="0" stop-color="#2d5aa8"/><stop offset=".5" stop-color="#122c5e"/><stop offset="1" stop-color="#0c1f47"/></linearGradient>
  <linearGradient id="wood" x2="1" y2=".25"><stop offset="0" stop-color="#a77b52"/><stop offset="1" stop-color="#8a623f"/></linearGradient>
</defs>`;
const svg = (body, view = FULL) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')}" width="${view[2] * 2}" height="${view[3] * 2}">${defs}<rect width="${W}" height="${H}" fill="#040913"/>${body}</svg>\n`;

// --- outside -----------------------------------------------------------------------------------------------
const wall = ['#33405a', '#cfc4b2', '#a99f90'];
const window = (x0, x1, y, z0 = 0.9, z1 = 2.1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], '#ffcf87', 'stroke="#2a3246" stroke-width="3"') + line([[(x0 + x1) / 2, y, z0], [(x0 + x1) / 2, y, z1]], 'stroke="#2a3246" stroke-width="2"');
let out = `<rect width="${W}" height="${H}" fill="url(#yard)"/>`;
out += poly([[11, -9, 0], [16.6, -9, 0], [16, 4, 0], [9.6, 4, 0]], '#2b3342') + poly([[7.6, -2, 0], [8.8, -2, 0], [8.8, 4, 0], [7.6, 4, 0]], '#3a4252');
out += tree(-3.5, 10, 1.1) + tree(0.5, 15.5, 1.2) + tree(8, 16.5, 1) + tree(-4.5, 3, 0.9);
out += poly(floor(17.8, 8.6, 22.8, 12.6), '#050b16', 'filter="url(#soft)"');
out += box(18, 9, 22, 12, 0, 2.3, ['#3a475f', '#7a6a58', '#5d5144'], EDGE) + poly([[18.5, 9, 0], [19.6, 9, 0], [19.6, 9, 1.9], [18.5, 9, 1.9]], '#4a3b2d');
out += poly([[20.3, 9, 0.5], [21.4, 9, 0.5], [21.4, 9, 1.9], [20.3, 9, 1.9]], '#e8eef8', 'stroke="#9fb2d0"') + poly([[20.5, 9, 1.55], [21.2, 9, 1.55], [21.2, 9, 1.68], [20.5, 9, 1.68]], '#4ade80', 'filter="url(#glow)"');
out += poly(floor(-0.6, -2.8, 16.8, 12.6), '#030711', 'filter="url(#soft)" opacity=".8"');
out += poly([[16, 4, 0], [16, 12, 0], [16, 12, 2.7], [16, 8, 5], [16, 4, 2.7]], wall[2]);
out += poly([[0, 4, 0], [16, 4, 0], [16, 4, 2.7], [0, 4, 2.7]], wall[1]);
out += window(9.8, 11.8, 4) + window(13.2, 15, 4) + poly([[7.6, 4, 0], [8.8, 4, 0], [8.8, 4, 2.1], [7.6, 4, 2.1]], '#7b4a2a', 'stroke="#2a3246" stroke-width="3"') + lamp(8.2, 3.8, 2.2, 70);
const S = (u, v) => [-0.4 + u * 16.8, 3.6 + v * 4.4, 2.7 + v * 2.3];
out += poly([[-0.4, 12.4, 2.7], [16.4, 12.4, 2.7], [16.4, 8, 5], [-0.4, 8, 5]], '#222c40', EDGE);
out += poly([S(0, 0), S(1, 0), S(1, 1), S(0, 1)], 'url(#roof)', EDGE);
for (let v = 0.12; v < 1; v += 0.12) out += line([S(0, v), S(1, v)], 'stroke="#1d2739" stroke-width="1.2" opacity=".7"');
for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) {
  const u = 0.46 + c * 0.073, v = 0.14 + r * 0.38;
  out += poly([S(u, v), S(u + 0.068, v), S(u + 0.068, v + 0.35), S(u, v + 0.35)], 'url(#panel)', 'stroke="#9cc4ff" stroke-width="1.3"')
    + line([S(u + 0.034, v), S(u + 0.034, v + 0.35)], 'stroke="#5f8fd8" stroke-width=".7"') + line([S(u, v + 0.175), S(u + 0.068, v + 0.175)], 'stroke="#5f8fd8" stroke-width=".7"');
}
out += box(12.9, 8.6, 13.7, 9.3, 4.2, 6, ['#5c6880', '#8d7c6c', '#6c5f53']);
out += poly([[6, -2, 0], [6, 4, 0], [6, 4, 2.7], [6, -2, 2.7]], wall[2]);
out += poly([[6, -0.2, 0.9], [6, 1.8, 0.9], [6, 1.8, 2.1], [6, -0.2, 2.1]], '#ffcf87', 'stroke="#2a3246" stroke-width="3"');
out += poly([[-0.4, -2.4, 2.7], [3, -2.4, 4.6], [3, 7.23, 4.6], [-0.4, 3.6, 2.7]], '#2c374d', EDGE) + poly([[6.4, -2.4, 2.7], [3, -2.4, 4.6], [3, 7.23, 4.6], [6.4, 3.6, 2.7]], 'url(#roof)', EDGE);
out += poly([[0, -2, 0], [6, -2, 0], [6, -2, 2.7], [3, -2, 4.4], [0, -2, 2.7]], wall[1]) + window(1.2, 4.8, -2, 0.5, 2.2) + lamp(3, -2.4, 0.8, 120, 0.5);
const car = ['#8fa3c4', '#6c80a3', '#54678a'];
out += poly(floor(11.8, -6.6, 15, -1.6), '#050b16', 'filter="url(#soft)"') + box(12.2, -6, 14.2, -2, 0.25, 0.85, car) + box(12.35, -4.9, 14.05, -2.6, 0.85, 1.45, ['#b5c6e2', '#1b2740', '#22304d']);
const pole = (z) => [-4, -4, z];
out += line([pole(0), pole(6.5)], 'stroke="#8d7a66" stroke-width="7"') + line([[-5, -4, 5.9], [-3, -4, 5.9]], 'stroke="#8d7a66" stroke-width="5"');
for (const dx of [-0.9, 0.9]) out += `<path d="M${px([-4 + dx, -4, 5.9]).join(' ')}Q${px([-2, 1, 3.4]).join(' ')} ${px([0, 4.6, 3.2]).join(' ')}" fill="none" stroke="#5f6f8c" stroke-width="1.6"/><path d="M${px([-4 + dx, -4, 5.9]).join(' ')}L${px([-10, -7 + dx, 6.6]).join(' ')}" stroke="#5f6f8c" stroke-width="1.6"/>`;
out += tree(19.5, -4.5, 0.85) + tree(21, 3.5, 0.75) + tree(-1.5, -7.5, 0.8) + tree(7.5, -7, 0.7);
writeFileSync(new URL('./public/outside.svg', import.meta.url), svg(out));

// --- inside ------------------------------------------------------------------------------------------------
const rooms = {
  living: [0.2, -1.8, 5.8, 4, 'Living room'], hall: [0.2, 4.2, 5.8, 6.6, 'Hall'], bedroom: [0.2, 6.8, 5.8, 11.8, 'Bedroom'],
  kitchen: [6, 4.2, 11.4, 11.8, 'Kitchen'], bathroom: [11.6, 8.2, 15.8, 11.8, 'Bathroom'], office: [11.6, 4.2, 15.8, 8, 'Office'],
};
const WALL = ['#1d3358', '#d8cbb6', '#b7aa96'];
let inn = `<rect width="${W}" height="${H}" fill="url(#yard)" opacity=".35"/>` + poly(floor(0, -2, 6, 4), 'url(#wood)') + poly(floor(0, 4, 16, 12), 'url(#wood)') + poly(floor(11.6, 8.2, 15.8, 11.8), '#8f9aa8');
for (let y = -1.6; y < 12; y += 0.45) inn += line([[0, y, 0], [y < 4 ? 6 : 11.5, y, 0]], 'stroke="#6f4c2f" stroke-width="1" opacity=".5"');
for (let x = 12; x < 16; x += 0.6) inn += line([[x, 8.2, 0], [x, 11.8, 0]], 'stroke="#76808e" stroke-width="1"');
const rug = (x0, y0, x1, y1, c) => poly(floor(x0, y0, x1, y1, 0.02), c, 'stroke="#e6d8bd" stroke-width="2" opacity=".85"');
inn += rug(1.4, -0.9, 5, 2.4, '#7d8ba0') + rug(1.4, 7.4, 5, 10, '#8c7a92') + rug(12.4, 5, 15, 7, '#6c8574') + rug(0.8, 5, 5, 5.8, '#9a8264');
const TOP = 1.3, t = 0.2, wood = ['#9b6f47', '#7a5535', '#68472c'], cloth = ['#d9d1c3', '#b9b0a1', '#a29a8c'];
const things = [];
const add = (y, s) => things.push([y, s]);
const b = (x0, y0, x1, y1, z1, c, z0 = 0, e = '') => add(y0, box(x0, y0, x1, y1, z0, z1, c, e));
const h = (x0, x1, y) => b(x0, y, x1, y + t, TOP, WALL, 0, EDGE);
const v = (x, y0, y1) => { const n = Math.ceil(y1 - y0); for (let i = 0; i < n; i++) b(x, y0 + i, x + t, Math.min(y0 + i + 1, y1), TOP, WALL); add(y0 + 0.01, line([[x, y0, TOP], [x, y1, TOP]], EDGE) + line([[x + t, y0, TOP], [x + t, y1, TOP]], EDGE)); };
h(0, 16, 11.8); h(11.4, 14.2, 8); h(15.2, 16, 8); h(0, 3.4, 6.6); h(4.6, 6, 6.6); h(0, 2, 4); h(4, 7.4, 4); h(9, 16, 4);
add(-2, box(0, -2, 6, -1.8, 0, 0.9, WALL, EDGE));
v(0, -2, 12); v(5.8, -2, 4); v(5.8, 6.6, 11.8); v(11.4, 5.6, 11.8); v(15.8, 4, 12);
b(1, 1.2, 5, 2.2, 0.9, cloth); b(1, -0.4, 1.9, 1.2, 0.7, cloth); b(2.6, -0.5, 4, 0.5, 0.4, wood);
b(1.7, 8.4, 4.4, 11.2, 0.6, ['#eae4d8', '#b8b0a2', '#a39b8d']); add(8.39, poly(floor(1.7, 8.4, 4.4, 10, 0.62), '#7f6f9c')); b(1.7, 11.2, 4.4, 11.5, 1.2, wood); b(4.7, 10.7, 5.4, 11.5, 0.6, wood); b(0.6, 10.7, 1.3, 11.5, 0.6, wood);
b(6.3, 11, 11, 11.7, 0.95, ['#e9ecef', '#5d6f66', '#4c5b54']); b(6.3, 8.6, 6.5, 8.8, 0.1, wood); b(7.4, 8.8, 10, 9.8, 0.95, ['#eef0f2', '#66786f', '#55655d']); b(7.4, 5.4, 9.8, 6.8, 0.75, wood);
for (const x of [7.7, 8.7]) { b(x, 4.8, x + 0.6, 5.3, 0.5, cloth); b(x, 6.9, x + 0.6, 7.4, 0.5, cloth); }
b(12, 9.6, 12.9, 11.5, 0.6, ['#f6f8fa', '#c5cdd6', '#aeb7c1']); b(13.6, 11, 15.6, 11.7, 0.85, ['#f2f4f6', '#8b6b4c', '#785b40']);
b(12.5, 6.4, 14.9, 7.4, 0.75, wood); b(13.3, 7.1, 14.2, 7.2, 1.35, ['#0e1624', '#1d2c49', '#15203a'], 0.78); b(13.4, 5.5, 14.1, 6.1, 0.55, ['#3c475c', '#2c3547', '#232b3a']);
add(-1.5, plant(0.7, -1.3) + plant(5.2, 3.3)); add(4.4, plant(10.8, 4.8, 1.1)); add(6.9, plant(0.8, 7.4)); add(4.5, plant(15.2, 4.8, 0.9));
inn += things.sort((p, q) => q[0] - p[0]).map((p) => p[1]).join('');
inn += lamp(3, 0.6, 1.4, 190, 0.55) + lamp(3, 9.4, 1.2, 170, 0.5) + lamp(8.8, 7.6, 1.6, 200, 0.5) + lamp(13.7, 6.3, 1.2, 130, 0.5) + lamp(13.7, 10.4, 1.2, 130, 0.45) + lamp(3, 5.4, 1.2, 110, 0.4);
writeFileSync(new URL('./public/inside.svg', import.meta.url), svg(inn, CLOSE));

// --- where things are, in percent of the picture -------------------------------------------------------------
const corners = [[0, -2, 0], [16, 4, 0]];
const geometry = {
  house: [[0, -2, 0], [6, -2, 0], [6, 4, 0], [16, 4, 0], [16.4, 3.6, 2.7], [16.4, 8, 5], [-0.4, 8, 5], [-0.4, -2.4, 2.7]].map((p) => pct(p)),
  anchors: { outside: corners.map((p) => pct(p)), inside: corners.map(close) },
  solar: pct(S(0.72, 0.5)), home: pct([3, 1.4, 4]), battery: pct([20.6, 9, 3.4]), grid: pct([-4, -4, 6]), parking: pct([13.2, -4, 2]),
  rooms: Object.entries(rooms).map(([id, [x0, y0, x1, y1, name]]) => ({ id, name, outline: floor(x0, y0, x1, y1).map(close), label: close([(x0 + x1) / 2, y0 + (y1 - y0) * 0.35, 0]) })),
};
writeFileSync(new URL('./geometry.json', import.meta.url), JSON.stringify(geometry, null, 1) + '\n');
