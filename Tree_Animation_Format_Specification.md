# Tree Animation Format Specification

## Overview

This format describes keyframe-based animations with geometric objects (tracks) and an optional procedural background. Each file defines a named animation with a fixed duration, containing a list of tracks — one per animated object.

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
| `tracks`   | array    | yes      | Array of Track objects; may be empty with a background |
| `background` | string | no | Tree Studio native generator below the lowest layer |

### Tree Studio backgrounds

```json
{"name":"Plane","duration":5,"background":"Plane","tracks":[]}
```

Omit `background` for black. Allowed values: `Spiral`, `Rainbow`, `Spectrum`, `Twinkle`, `Wave`, `Plane`, `Solid` (white), `Random Color` (chosen at playback start). The renderer runs continuously as keyframes loop. Plane chooses an axis, direction and color each sweep; unlike the keyframed `plane` shape it has no fixed path. The file name does not select the generator. Older Python editors do not implement this optional field.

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
| `keyframes` | array           | yes      | One or more Keyframe entries; must contain at least one |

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
| `shape`       | string  | yes      | Shape type. One of: `"plane"`, `"sphere"`, `"cone"` |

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