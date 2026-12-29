# Tree Animation Format Specification

## Overview

This format describes keyframe-based animations with geometric and full-tree tracks. Each file defines a named animation with a fixed duration, containing a list of tracks — one per animated object.

---

## Top-Level Structure

```json
{
  "name": "string",
  "duration": number,
  "tracks": [ Track, ... ]
}
```

| Field      | Type     | Required | Description |
|------------|----------|----------|-------------|
| `name`     | string   | yes      | Human-readable animation name |
| `duration` | number   | yes      | Total animation length in seconds |
| `tracks`   | array    | yes      | One track per object |

### Full-tree tracks

`ambient` covers every LED. With no parameters it displays the selected color. For a moving gradient, use white as the tint and animate any of these `params`:

| Parameter | Meaning |
|---|---|
| `rate` | Hue cycles per second |
| `stride` | Hue steps per LED (256 steps per turn) |
| `cycles` | Color cycles across the strand |
| `travel` | Strand offset speed in LEDs per second |
| `azimuth` | Color cycles around the vertical axis (requires coordinates) |
| `shade` | Base dimming amount |
| `sparkle` | Flash rate per LED per second |

An optional track-level `palette` contains 1–8 `#RRGGBB` colors. See [Wave](animations/Wave.json) for a moving palette and [Plane](animations/Plane.json) for a spatial sweep. Static tracks can provide a pose directly on `obj` with `keyframes: []`.

For legacy projects, Tree Studio and the player expand a named `background` into preset tracks on layer −1. New projects store the actual tracks instead. Use Tree Studio rather than the legacy Python editor for full-tree and motion tracks.

---

## Track

Each track pairs an object definition with its list of keyframes.

```json
{
  "obj": Object,
  "keyframes": [ Keyframe, ... ]
}
```

| Field       | Type            | Required | Description |
|-------------|-----------------|----------|-------------|
| `obj`       | Object          | yes      | The animated object and its current/default state |
| `keyframes` | array           | yes      | Ordered keyframes; `[]` uses the object state in Tree Studio |
| `motion` | object | no | Tree Studio motion, evaluated at playback |

### Motion

See [Random Plane Scan](animations/Random%20Plane%20Scan.json) for a complete track. No LED indices, coordinates or rendered frames are stored in a motion rule. Tracks without `motion` retain their original playback behavior.

- `period` (0.05–3600 seconds) is one active pass. The object then fades for `trail` (0–30 seconds) and stays hidden for `gap` (0–3600 seconds). `loop` is `repeat`, `pingpong` (reverse local time on alternating passes), or `once` (hide after the fade). Each object uses elapsed playback time independently of the project timeline wrap.
- `seed` is an integer from 0 to 2147483647. Optional `fresh: true` mixes in a playback seed on start. Random selections depend on time and property, not frame rate or LED count.
- Optional `randomDelay: true` shifts the active pass within the gap using seed stream 21 each cycle. The cycle length is unchanged; the track stays dark until it starts. Requires motion version 3.
- Optional `sweep` takes `axes` (a nonempty subset of `xyz` in that order) and `direction` (`forward`, `reverse`, `random`). Planes also accept `axes: "angle"` (motionVersion 2): choose one uniformly distributed hemisphere normal per pass, project the mapped LEDs onto it and sweep between the minimum and maximum projections. Random direction covers the full sphere. This overrides position and orientation; thickness scales with projected span. For axis-aligned sweeps, a pass chooses one enabled axis, skipping zero spans when possible. The sweep overrides position along that axis and aligns a plane’s normal to it.
- `drivers` is an array of up to 12 overrides, one per `target`. Targets include `x`, `y`, `z` (0–1 from minimum to maximum on the respective axis of the loaded map), `opacity` (0–1), `color` and numeric shape parameters. The underlying keyframes are not modified.
- Each driver specifies `mode` and `trigger`. Discrete random picks can change at `start`, `loop`, `key` or `interval`. Use `seconds` (0.05–3600) for intervals, sine periods and smooth noise steps. Use `loop` as the default trigger for continuous modes.
- Numeric `range` (random), `ramp`, `sine` and `noise` take `lo` and `hi`. `choice` takes 1–8 numeric `values`. Color uses `palette` with 1–8 `#RRGGBB` values or `hsv` with hue bounds `lo` and `hi` in degrees plus `saturation` and `value` in 0–1.

---

## Object

The `obj` field defines the object's id and shape type.

```json
{
  "obj_id": "string",
  "shape": "plane" | "sphere" | "cone"
}
```

| Field         | Type    | Required | Description |
|---------------|---------|----------|-------------|
| `obj_id`      | string  | yes      | Unique identifier for this object within the animation (e.g. `"plane_0"`, `"sphere_1"`) |
| `shape`       | string  | yes      | Shape type. One of: `"plane"`, `"sphere"`, `"cone"`, `"spiral"`, `"ambient"` |

---

## Keyframe

A keyframe specifies the full state of an object at a given point in time. Values between keyframes are interpolated linearly.

```json
{
  "time": number,
  "state": State
}
```

| Field   | Type   | Required | Description |
|---------|--------|----------|-------------|
| `time`  | number | yes      | Time in seconds at which this state applies. Must be within `[0, duration]` |
| `state` | State  | yes      | Complete object state at this time (see State) |

Keyframes must be listed in ascending time order. An object does not need a keyframe at time `0.0` — it will only exist/animate from its first keyframe onward.

---

## State

The state object describes the full animatable properties of an object at a single point in time.

```json
{
  "pos": [x, y, z],
  "params": PlaneParams | SphereParams | ConeParams,
  "color": Color,
  "visible": boolean,
  "layer": integer
}
```

All fields match those in the Object definition above. Typically, `layer` and `visibility` remain constant across keyframes, while `pos`, `params`, and `color` animate.

---

## Color

```json
{
  "mode": "rgb" | "channel",
  "rgb": [r, g, b],
  "channel": "string"
}
```

| Field     | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `mode`    | string | yes      | Color mode. Currently always `"rgb"` |
| `rgb`     | array  | yes      | Three integers in `[0, 255]`: `[red, green, blue]` |
| `channel` | string | yes      | Named output channel this color is assigned to (e.g. `"channel1"`, `"channel2"`) |

> **Note:** The `channel` value is used as a placeholder color that is later assigned at runtime of the animation. There are different channels, `"channel1"`, `"channel2"`, etc, so that distinct colors can be assigned to different parts of the tree.

---

## Shape Params

### Plane (`"shape": "plane"`)

A plane is an infinite flat surface defined by a normal vector (represented using spherical coordinates, pitch and yaw), rendered with a configurable thickness and edge softness.

```json
{
  "thickness": number,
  "falloff": number,
  "yaw_deg": number,
  "pitch_deg": number
}
```

| Field       | Type   | Description |
|-------------|--------|-------------|
| `thickness` | float  | Half-width of the rendered plane band |
| `falloff`   | float  | Soft edge width (feathering distance) |
| `yaw_deg`   | float  | Yaw rotation in degrees (rotation around Z axis) |
| `pitch_deg` | float  | Pitch rotation in degrees (rotation around X axis). Animating from `0` to `360` produces a full spin |

### Sphere (`"shape": "sphere"`)

A sphere defined by a center position (from `pos`) and radius.

```json
{
  "radius": number,
  "falloff": number
}
```

| Field    | Type  | Description |
|----------|-------|-------------|
| `radius` | float | Radius of the sphere. Can animate from near-zero (e.g. `0.01`) to create a grow-in effect |
| `falloff`| float | Soft edge width (feathering distance) |

---

## Interpolation

Properties are interpolated linearly between keyframes. This applies to:
- `pos` (all three components)
- All numeric `params` fields (radius, thickness, rotation angles, etc.)

`color.rgb` components are interpolated as integers. `visible` and `layer` are not interpolated — they snap to the nearest keyframe value.

An object with only one keyframe holds a static state at that time and does not animate.

---

## Conventions and Notes

- **`obj_id` naming:** IDs follow the pattern `{shape}_{index}` (e.g. `"sphere_0"`, `"plane_0"`). They must be unique within a file.
- **`layer` ordering:** Objects on higher layers render on top of lower-layer objects. Layer values do not need to be contiguous.
- **Keyframe time range:** The first keyframe does not have to be at `t=0`; objects only become active from their first keyframe. Similarly, keyframes need not reach `duration` — the object holds its last keyframe state until the animation ends.
- **Floating-point precision:** Near-zero values resulting from trigonometric computation (e.g. `6.123233995736766e-17`) should be treated as `0.0`.

---

## Minimal Valid Example

```json
{
  "name": "example",
  "duration": 2.0,
  "fps": 30.0,
  "tracks": [
    {
      "obj": {
        "obj_id": "sphere_0",
        "shape": "sphere"
      },
      "keyframes": [
        {
          "time": 0.0,
          "state": {
            "pos": [0.0, 0.0, 1.0],
            "params": { "radius": 0.1, "falloff": 0.05 },
            "color": { "mode": "rgb", "rgb": [255, 0, 0], "channel": "channel1" },
            "visible": true,
            "layer": 0
          }
        },
        {
          "time": 2.0,
          "state": {
            "pos": [0.0, 0.0, 1.0],
            "params": { "radius": 1.0, "falloff": 0.05 },
            "color": { "mode": "rgb", "rgb": [255, 0, 0], "channel": "channel1" },
            "visible": true,
            "layer": 0
          }
        }
      ]
    }
  ]
}
```