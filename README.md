# House Dive Card

A Home Assistant dashboard card that starts outside your house and dives in: first the house with live solar, battery and grid power, then the floor plan, then a single room with its controls.

[Polska wersja](README.pl.md)

![The house from outside with live energy](docs/outside.png)

| Floor plan | Room |
|---|---|
| ![Floor plan](docs/inside.png) | ![Room controls](docs/room.png) |

<img src="docs/phone-outside.png" width="260" alt="Outside view on a phone"> <img src="docs/phone-room.png" width="260" alt="Room on a phone">

The screenshots show the invented house from the demo. You bring your own two pictures.

> **This is a beta.** It has been tested with a simulated Home Assistant. Configuration is YAML only and may still change.

## What it does

- **Outside:** solar, battery, grid and home power on your picture, with sparks that follow the energy. Click a value for its details and the last 24 hours.
- **Inside:** rooms with a light on glow, the others are dimmed. Labels show temperature and humidity and switch the lights. An optional tint shows how warm each room is.
- **Room:** lights, switches, heating, TV and speakers, blinds, cameras and sensors, taken from the room's Home Assistant area.
- Back always goes one level up, and the card reopens where you left it.
- Missing or old values are marked as such. They are never shown as zero.
- English and Polish, following your Home Assistant language.

## Installation

**HACS:** add `https://github.com/mancuss/ha-house-dive-card` as a custom repository of type *Dashboard*, then install House Dive Card. In a Home Assistant with the Marketplace panel, use *Add from link*. While there are only beta releases, you may need to allow pre-releases.

**By hand:** copy `house-dive-card.js` from the [releases](https://github.com/mancuss/ha-house-dive-card/releases) to `config/www/` and add `/local/house-dive-card.js` as a dashboard resource of type *JavaScript module*.

The card is made to fill a whole view, so give it a view of type *Panel*.

## Configuration

Only `outside.image` and `outside.house` are required. All positions are `[x, y]` in percent of the picture, from its top left corner.

```yaml
type: custom:house-dive-card
title: My home
outside:
  image: /local/house-outside.jpg
  house:
    outline: [[23, 25], [68, 25], [68, 52], [42, 70], [25, 70]]
  weather: weather.home
  energy:
    solar: { power: sensor.solar_power, position: [56, 36] }
    home: { power: sensor.home_power, position: [33, 48] }
    grid: { power: sensor.grid_power, position: [8, 60], positive: import }
    battery:
      power: sensor.battery_power
      level: sensor.battery_level
      position: [75, 30]
      positive: charge
    today:
      production: sensor.energy_produced_today
      consumption: sensor.energy_used_today
  markers:
    - { entity: camera.driveway, position: [62, 74], name: Driveway }
  panels:
    - { area: garden }                  # every camera of this area, live
    - { camera: camera.gate, name: Gate }
    - { entity: sensor.outdoor_temperature }
inside:
  image: /local/house-inside.jpg
  rooms:
    - id: living
      name: Living room
      area: living_room
      outline: [[12, 60], [38, 60], [34, 92], [8, 92]]
    - id: kitchen
      name: Kitchen
      area: kitchen
      outline: [[40, 20], [65, 20], [66, 58], [39, 58]]
transition:
  type: zoom
  anchors:
    outside: [[26, 70], [66, 52]]
    inside: [[10, 93], [90, 58]]
```

### Card

| Option | Default | Meaning |
|---|---|---|
| `title` | none | Shown on the outside view |
| `start` | `last` | `last` reopens the level you left on this device, `outside` always starts outside |
| `outside` | required | See below |
| `inside` | none | Without it the card has only the outside view |
| `transition.type` | `zoom` with anchors, else `fade` | How the two pictures change |
| `transition.anchors` | none | The same two corners of the house on both pictures, so it stays in place while zooming |

### `outside`

| Option | Default | Meaning |
|---|---|---|
| `image` | required | Picture of the house |
| `image_day` | none | Used while the sun is up. Without it, `image` is slightly brightened |
| `house.outline` | required | At least 3 points around the house: the area to click |
| `weather` | none | A weather entity |
| `energy` | none | See below |
| `markers` | none | Other entities on the picture: `entity`, `position`, optional `name` |
| `panels` | none | Tiles beside the picture (under it on a phone), in this order. Each is one of: `camera` (a live picture), `area` (a live picture of every camera in that Home Assistant area, so new cameras appear by themselves), or `entity` (name and state). `camera` and `entity` take an optional `name`. A click opens the Home Assistant window |
| `panels_side` | `right` | `left` or `right` |

### `outside.energy`

`home` is required; `solar`, `grid` and `battery` are optional. Each needs a `power` sensor (W or kW) and a `position`.

| Option | Default | Meaning |
|---|---|---|
| `grid.positive` | `import` | What a positive grid value means: `import` or `export` |
| `battery.positive` | `charge` | What a positive battery value means: `charge` or `discharge` |
| `battery.level` | none | State of charge, in % |
| `today.production`, `today.consumption` | none | Energy sensors for today's totals |
| `stale_minutes` | `15` | Values older than this are greyed out, with the time of the last reading |
| `details_path` | none | A dashboard to link from the details panel, for example `/energy` |

### `inside`

| Option | Default | Meaning |
|---|---|---|
| `image` | required | Picture of the floor plan |
| `heat_range` | `[16, 26]` | Coldest and warmest colour of the temperature tint |
| `rooms` | none | See below |
| `panels`, `panels_side` | none, `right` | Tiles beside the floor plan, as in `outside` |

### `inside.rooms`

| Option | Default | Meaning |
|---|---|---|
| `id` | required | Short unique name, used in the address. Not `outside` or `inside` |
| `name` | required | Shown on the label |
| `outline` | required | At least 3 points around the room |
| `label` | middle of the outline | Where the label goes |
| `area` | none | ID of a Home Assistant area. Its devices appear in the room |
| `add` | none | More entities to show |
| `hide` | none | Entities of the area to leave out |
| `icon` | guessed from the name | Icon on the label, for example `mdi:sofa` |

## Measuring positions

Open the picture in any image editor and read the pixel position of a point. Divide x by the picture's width and y by its height, then multiply by 100. A point at 480 × 300 in a 1600 × 1000 picture is `[30, 30]`.

## Making the pictures

Any two pictures work. The dive looks best when both show the house from the same angle. One way is to give an image generator your floor-plan picture and photos of the house, with a prompt like this:

```text
Image 1 is a floor-plan render of my house: use it as the reference for style, camera angle and the house footprint.
The other images are real photos of the same house from outside.

Create an exterior view of this house with its roof on, in exactly the same style as image 1.
Keep the same camera angle, orientation and footprint as image 1, so the two pictures can be cross-faded.
Keep the real roof shape, materials, solar panels, outbuildings and driveway from the photos. Do not invent buildings.
Show the yard around the house, fading into a dark navy background. Landscape, high resolution.
No text, icons, people, number plates or energy lines.
```

Files in `config/www` (`/local/...`) can be opened without signing in by anyone who can reach your Home Assistant. Keep that in mind for pictures of your home.

## Limits of the beta

- No visual editor yet.
- One card per view: it uses the page address to remember the level.
- A device that has not confirmed a change within 5 seconds shows "Didn't work", even if it is only slow.

## Development

```bash
npm ci
npm run dev    # demo at http://localhost:5199, no Home Assistant needed
npm test
npm run build
```

`npx playwright install chromium` and `npm run e2e` run the browser tests.

## Thanks

To the Living House card, whose look inspired this project. House Dive Card is written from scratch and shares no code with it.

## License

[MIT](LICENSE)
