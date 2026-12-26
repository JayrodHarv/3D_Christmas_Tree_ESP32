"""
Christmas Tree LED Animation Editor
====================================
3D animation editor for ESP32-driven LED trees.
Animations are stored as animation object states (not LED states),
allowing the same animation to work with any LED coordinate set.

Controls:
  - Left-click + drag on 3D view: rotate
  - Right-click + drag on 3D view: pan
  - Scroll wheel: zoom
  - Timeline: click to scrub, drag keyframes
  - Space: play/pause
"""

import json
import math
import os
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, colorchooser
import numpy as np
import matplotlib
matplotlib.use("TkAgg")
import matplotlib.pyplot as plt
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
from matplotlib.figure import Figure
from mpl_toolkits.mplot3d import Axes3D
from dataclasses import dataclass, field, asdict
from typing import List, Dict, Optional, Tuple, Any
import threading
import time
import colorsys

# -------------------------------------------------------------------
# CONFIG CONSTANTS
# -------------------------------------------------------------------

PLAYBACK_FPS = 30

WIREFRAME_OPACITY = 0.5

THEME = {
    "bg":        "#1a1a2e",
    "panel":     "#16213e",
    "accent":    "#0f3460",
    "highlight": "#e94560",
    "text_dim":  "#53d8fb",
}

# -------------------------------------------------------------------
# Global registry of animation object types
# -------------------------------------------------------------------

OBJECT_TYPES = {}

# -------------------------------------------------------------------
# Helper Functions
# -------------------------------------------------------------------

def lerp(a, b, t):
    return a + (b - a) * t

def lerp_vec(a, b, t):
    return [lerp(x, y, t) for x, y in zip(a, b)]

def normalize_coords(leds: List[Dict]) -> Tuple[List[Dict], Dict]:
    xs = [l["x"] for l in leds]
    ys = [l["y"] for l in leds]
    zs = [l["z"] for l in leds]
    cx, cy, cz = (min(xs)+max(xs))/2, (min(ys)+max(ys))/2, min(zs)
    span = max(max(xs)-min(xs), max(ys)-min(ys), max(zs)-min(zs)) / 2.0
    if span == 0:
        span = 1.0
    normed = [{"id": l["id"],
               "x": (l["x"]-cx)/span,
               "y": (l["y"]-cy)/span,
               "z": (l["z"]-cz)/span} for l in leds]
    transform = {"cx": cx, "cy": cy, "cz": cz, "span": span}
    return normed, transform

def load_leds_from_path(path: str) -> Tuple[List[Dict], List[Dict], np.ndarray, Dict]:
    with open(path) as f:
        raw = json.load(f)
    leds = raw["leds"] if isinstance(raw, dict) and "leds" in raw else raw
    leds_norm, transform = normalize_coords(leds)
    positions = np.array([[l["x"], l["y"], l["z"]] for l in leds_norm])
    return leds, leds_norm, positions, transform

# -------------------------------------------------------------------
# Data Models
# -------------------------------------------------------------------

@dataclass
class AnimColor:
    mode: str = "rgb"
    rgb: List[int] = field(default_factory=lambda: [255, 0, 0])
    channel: str = "channel1"

    CHANNEL_NAMES = ["channel1", "channel2", "channel3", "channel4", "channel5", "channel6"]
    CHANNEL_COLORS = [
        [255, 0, 0],
        [0, 255, 0],
        [0, 0, 255],
        [255, 255, 255],
        [255, 153, 25],
        None,
    ]

    def to_dict(self):
        return {"mode": self.mode, "rgb": self.rgb, "channel": self.channel}

    @staticmethod
    def from_dict(d):
        c = AnimColor()
        c.mode = d.get("mode", "rgb")
        c.rgb = d.get("rgb", [255, 0, 0])
        c.channel = d.get("channel", "channel1")
        return c

    def resolve(self, t: float = 0.0) -> Tuple[float, float, float]:
        if self.mode == "rgb":
            return self.rgb[0]/255, self.rgb[1]/255, self.rgb[2]/255
        try:
            idx = AnimColor.CHANNEL_NAMES.index(self.channel)
        except ValueError:
            idx = 0
        color_def = AnimColor.CHANNEL_COLORS[idx]
        if color_def is None:
            h = (t % 1.0)
            r, g, b = colorsys.hsv_to_rgb(h, 1.0, 1.0)
            return r, g, b
        return color_def[0]/255, color_def[1]/255, color_def[2]/255

@dataclass
class AnimObject:
    SHAPE = "object"
    DEFAULT_PARAMS = {}
    PARAMS = {}

    obj_id: str = ""
    color: AnimColor = field(default_factory=AnimColor)
    visible: bool = True
    layer: int = 0
    pos: List[float] = field(default_factory=lambda: [0.0, 0.0, 0.5])
    params: Dict[str, float] = field(default_factory=dict)

    def __init_subclass__(cls):
        super().__init_subclass__()
        if hasattr(cls, "SHAPE"):
            OBJECT_TYPES[cls.SHAPE] = cls

    @property
    def shape(self):
        return self.SHAPE

    def __post_init__(self):
        for k, v in self.DEFAULT_PARAMS.items():
            self.params.setdefault(k, v)

    def get_influenced_leds(self, led_positions: np.ndarray, t: float = 0.0) -> np.ndarray:
        raise NotImplementedError

    def draw_wireframe(self, ax, color: str, alpha: float) -> None:
        pass

    def to_dict(self):
        return {
            "obj_id": self.obj_id,
            "shape": self.shape,
        }

    @staticmethod
    def from_dict(d):
        shape = d.get("shape", "sphere")
        cls = OBJECT_TYPES.get(shape, SphereObject)

        obj = cls()
        obj.obj_id = d.get("obj_id", "")
        obj.color = AnimColor.from_dict(d.get("color", {}))
        obj.visible = d.get("visible", True)
        obj.layer = d.get("layer", 0)
        obj.pos = d.get("pos", [0.0, 0.0, 0.5])
        obj.params.update(d.get("params", {}))

        return obj

@dataclass
class SphereObject(AnimObject):
    SHAPE = "sphere"

    DEFAULT_PARAMS = {
        "radius": 0.2,
        "falloff": 0.05,
    }

    PARAMS = {
        "radius": (0.01, 1.5, "Radius"),
        "falloff": (0.001, 0.5, "Falloff"),
    }

    def get_influenced_leds(self, led_positions: np.ndarray, t=0.0) -> np.ndarray:
        p = np.array(self.pos)
        dists = np.linalg.norm(led_positions - p, axis=1)
        r = self.params["radius"]
        f = max(self.params["falloff"], 0.001)

        brightness = np.clip(1.0 - (dists - r) / f, 0.0, 1.0)
        brightness[dists <= r] = 1.0

        return brightness
    
    def draw_wireframe(self, ax, color: str, alpha: float):
        r = self.params.get("radius", 0.2)
        cx, cy, cz = self.pos
        for plane in range(3):
            theta = np.linspace(0, 2*math.pi, 60)
            if plane == 0:
                xs = cx + r*np.cos(theta); ys = cy + r*np.sin(theta); zs = np.full(60, cz)
            elif plane == 1:
                xs = cx + r*np.cos(theta); ys = np.full(60, cy); zs = cz + r*np.sin(theta)
            else:
                xs = np.full(60, cx); ys = cy + r*np.cos(theta); zs = cz + r*np.sin(theta)
            ax.plot(xs, ys, zs, color=color, alpha=alpha, linewidth=0.8)

@dataclass
class PlaneObject(AnimObject):
    SHAPE = "plane"

    DEFAULT_PARAMS = {
        "thickness": 0.05,
        "yaw_deg": 0.0,
        "pitch_deg": 0.0,
    }

    PARAMS = {
        "thickness": (0.001, 1.5, "Thickness"),
        "yaw_deg": (-360, 360, "Yaw (°)"),
        "pitch_deg": (-360, 360, "Pitch (°)"),
    }

    @staticmethod
    def angles_to_normal(yaw_deg: float, pitch_deg: float):
        y = math.radians(yaw_deg)
        p = math.radians(pitch_deg)
        nx = math.sin(p) * math.cos(y)
        ny = math.sin(p) * math.sin(y)
        nz = math.cos(p)
        return nx, ny, nz

    def get_influenced_leds(self, led_positions: np.ndarray, t=0.0) -> np.ndarray:
        p = np.array(self.pos, dtype=float)
        nx, ny, nz = PlaneObject.angles_to_normal(
            self.params["yaw_deg"], self.params["pitch_deg"])
        n = np.array([nx, ny, nz], dtype=float)
        n /= np.linalg.norm(n) + 1e-9
        signed = (led_positions - p) @ n
        thick = self.params["thickness"]
        return np.where((signed <= 0) & (-signed <= thick), 1.0, 0.0)
    
    def draw_wireframe(self, ax, color: str, alpha: float):
        nx, ny, nz = PlaneObject.angles_to_normal(
            self.params.get("yaw_deg", 0.0), self.params.get("pitch_deg", 0.0))
        n = np.array([nx, ny, nz], dtype=float)
        norm_n = np.linalg.norm(n)
        if norm_n < 1e-9:
            n = np.array([0.0, 0.0, 1.0], dtype=float)
        else:
            n = n / norm_n
        ref = np.array([1.0,0.0,0.0]) if abs(n[0]) < 0.9 else np.array([0.0,1.0,0.0])
        u = np.cross(n, ref); u /= np.linalg.norm(u)+1e-9
        v = np.cross(n, u)
        cx, cy, cz = self.pos
        s = 0.5
        corners = [np.array([cx,cy,cz]) + s*( u+v),
                np.array([cx,cy,cz]) + s*(-u+v),
                np.array([cx,cy,cz]) + s*(-u-v),
                np.array([cx,cy,cz]) + s*( u-v),
                np.array([cx,cy,cz]) + s*( u+v)]
        c = np.array(corners)
        ax.plot(c[:,0], c[:,1], c[:,2], color=color, alpha=alpha, linewidth=1)
        ax.quiver(cx, cy, cz, n[0]*0.3, n[1]*0.3, n[2]*0.3,
                    color=THEME["highlight"], alpha=0.7, arrow_length_ratio=0.3)
        yaw_d = self.params.get("yaw_deg", 0.0)
        yaw_arc = np.linspace(0, math.radians(yaw_d), 20)
        arc_r = 0.18
        ax.plot(cx + arc_r*np.cos(yaw_arc), cy + arc_r*np.sin(yaw_arc),
                    np.full(20, cz), color="#ffcc44", alpha=0.6, linewidth=1.0)
        pitch_d = self.params.get("pitch_deg", 0.0)
        pitch_arc = np.linspace(0, math.radians(pitch_d), 20)
        yaw_r = math.radians(yaw_d)
        ux, uy = math.cos(yaw_r), math.sin(yaw_r)
        ax.plot(cx + arc_r*np.sin(pitch_arc)*ux,
                    cy + arc_r*np.sin(pitch_arc)*uy,
                    cz + arc_r*np.cos(pitch_arc),
                    color="#44ffcc", alpha=0.6, linewidth=1.0)

@dataclass
class ConeObject(AnimObject):
    SHAPE = "cone"

    DEFAULT_PARAMS = {
        "base_radius": 0.3,
        "height": 0.6,
        "falloff": 0.04,
        "dir_x": 0.0,
        "dir_y": 0.0,
        "dir_z": -1.0,
    }

    PARAMS = {
        "base_radius": (0.01, 1.5, "Base Radius"),
        "height": (0.01, 2.0, "Height"),
        "falloff": (0.001, 0.3, "Falloff"),
        "dir_x": (-1, 1, "Dir X"),
        "dir_y": (-1, 1, "Dir Y"),
        "dir_z": (-1, 1, "Dir Z"),
    }

    def get_influenced_leds(self, led_positions: np.ndarray, t=0.0) -> np.ndarray:
        tip = np.array(self.pos)
        axis = np.array([self.params["dir_x"], self.params["dir_y"], self.params["dir_z"]])
        al = np.linalg.norm(axis)
        if al < 1e-6:
            axis = np.array([0.0, 0.0, -1.0])
        else:
            axis /= al
        h = self.params["height"]
        br = self.params["base_radius"]
        f = max(self.params["falloff"], 0.001)
        vecs = led_positions - tip
        proj = vecs @ axis
        radial = np.sqrt(np.maximum(np.sum(vecs**2, axis=1) - proj**2, 0.0))
        expected_r = np.where((proj >= 0) & (proj <= h), (proj / h) * br, -1.0)
        dist_from_surface = np.where(expected_r >= 0, np.abs(radial - expected_r), 1e9)
        brightness = np.clip(1.0 - dist_from_surface / f, 0.0, 1.0)
        inside = (proj >= 0) & (proj <= h) & (radial <= expected_r)
        brightness[inside] = 1.0
        return brightness

    def draw_wireframe(self, ax, color: str, alpha: float):
        cx, cy, cz = self.pos
        h = self.params.get("height", 0.6)
        br = self.params.get("base_radius", 0.3)
        axis = np.array([self.params.get("dir_x",0), self.params.get("dir_y",0), self.params.get("dir_z",-1)], dtype=float)
        axis /= np.linalg.norm(axis)+1e-9
        ref = np.array([1,0,0]) if abs(axis[0]) < 0.9 else np.array([0,1,0])
        u = np.cross(axis, ref); u /= np.linalg.norm(u)+1e-9
        v = np.cross(axis, u)
        theta = np.linspace(0, 2*math.pi, 40)
        base_c = np.array([cx,cy,cz]) + h*axis
        bx = base_c[0] + br*(np.cos(theta)*u[0] + np.sin(theta)*v[0])
        by = base_c[1] + br*(np.cos(theta)*u[1] + np.sin(theta)*v[1])
        bz = base_c[2] + br*(np.cos(theta)*u[2] + np.sin(theta)*v[2])
        ax.plot(bx, by, bz, color=color, alpha=alpha, linewidth=0.8)
        for ang in np.linspace(0, 2*math.pi, 8, endpoint=False):
            ex = base_c[0] + br*(math.cos(ang)*u[0] + math.sin(ang)*v[0])
            ey = base_c[1] + br*(math.cos(ang)*u[1] + math.sin(ang)*v[1])
            ez = base_c[2] + br*(math.cos(ang)*u[2] + math.sin(ang)*v[2])
            ax.plot([cx, ex], [cy, ey], [cz, ez], color=color, alpha=alpha*0.6, linewidth=0.6)

@dataclass
class SpiralObject(AnimObject):
    SHAPE = "spiral"

    DEFAULT_PARAMS = {
        "radius": 0.3,
        "height": 0.8,
        "turns": 3.0,
        "tube_radius": 0.05,
        "falloff": 0.03,
        "phase": 0.0,
    }

    PARAMS = {
        "radius": (0.01, 1.5, "Radius"),
        "height": (0.01, 3.0, "Height"),
        "turns": (0.5, 20.0, "Turns"),
        "tube_radius": (0.001, 0.3, "Tube Radius"),
        "falloff": (0.001, 0.3, "Falloff"),
        "phase": (-360, 360, "Phase (°)"),
    }

    def get_influenced_leds(self, led_positions: np.ndarray, t=0.0) -> np.ndarray:
        p = np.array(self.pos)
        r = self.params["radius"]
        h = self.params["height"]
        turns = self.params["turns"]
        tube_r = self.params["tube_radius"]
        f = max(self.params["falloff"], 0.001)
        phase = np.radians(self.params["phase"])
        n_samples = 200
        ts = np.linspace(0, 1, n_samples)
        theta = ts * turns * 2 * math.pi + phase
        sp_x = p[0] + r * np.cos(theta)
        sp_y = p[1] + r * np.sin(theta)
        sp_z = p[2] + ts * h
        spiral_pts = np.stack([sp_x, sp_y, sp_z], axis=1)
        dists = np.min(
            np.linalg.norm(led_positions[:, None, :] - spiral_pts[None, :, :], axis=2),
            axis=1
        )
        brightness = np.clip(1.0 - (dists - tube_r) / f, 0.0, 1.0)
        brightness[dists <= tube_r] = 1.0
        return brightness

    def draw_wireframe(self, ax, color: str, alpha: float):
        cx, cy, cz = self.pos
        r = self.params.get("radius", 0.3)
        h = self.params.get("height", 0.8)
        turns = self.params.get("turns", 3.0)
        phase = np.radians(self.params.get("phase", 0.0))
        ts = np.linspace(0, 1, 200)
        theta = ts * turns * 2 * math.pi + phase
        sx = cx + r * np.cos(theta)
        sy = cy + r * np.sin(theta)
        sz = cz + ts * h
        ax.plot(sx, sy, sz, color=color, alpha=0.7, linewidth=1.2)

# -------------------------------------------------------------------
# Keyframe & Animation Track
# -------------------------------------------------------------------

@dataclass
class Keyframe:
    time: float
    state: Dict

    def to_dict(self):
        return {"time": self.time, "state": self.state}

    @staticmethod
    def from_dict(d):
        return Keyframe(time=d["time"], state=d["state"])


@dataclass
class Track:
    obj: AnimObject
    keyframes: List[Keyframe] = field(default_factory=list)

    @staticmethod
    def _clean_float(v):
        return 0.0 if isinstance(v, float) and abs(v) < 1e-10 else v

    def add_keyframe(self, t: float):
        state = {
            "pos": [Track._clean_float(v) for v in self.obj.pos],
            "params": self.obj.params,
            "color": self.obj.color.to_dict(),
            "visible": self.obj.visible,
            "layer": self.obj.layer,
        }
        self.keyframes = [k for k in self.keyframes if abs(k.time - t) > 1e-4]
        self.keyframes.append(Keyframe(time=t, state=state))
        self.keyframes.sort(key=lambda k: k.time)

    def interpolate(self, t: float):
        if not self.keyframes:
            return
        if t <= self.keyframes[0].time:
            self._apply_state(self.keyframes[0].state)
            return
        if t >= self.keyframes[-1].time:
            self._apply_state(self.keyframes[-1].state)
            return
        for i in range(len(self.keyframes)-1):
            k0, k1 = self.keyframes[i], self.keyframes[i+1]
            if k0.time <= t <= k1.time:
                alpha = (t - k0.time) / (k1.time - k0.time)
                self._interpolate_states(k0.state, k1.state, alpha)
                return

    def _interpolate_states(self, s0, s1, alpha):
        self.obj.pos = lerp_vec(s0["pos"], s1["pos"], alpha)
        params = {}
        keys = set(s0["params"]).union(s1["params"])
        for k in keys:
            v0 = s0["params"].get(k, 0.0)
            v1 = s1["params"].get(k, v0)
            params[k] = lerp(v0, v1, alpha)
        self.obj.params = params
        c0 = s0["color"]
        c1 = s1["color"]
        interp_color = {
            "mode": c0["mode"] if alpha < 0.5 else c1["mode"],
            "channel": c0["channel"] if alpha < 0.5 else c1["channel"],
            "rgb": [int(round(lerp(c0["rgb"][i], c1["rgb"][i], alpha))) for i in range(3)]
        }
        self.obj.color = AnimColor.from_dict(interp_color)
        self.obj.visible = s0["visible"] if alpha < 0.5 else s1["visible"]
        self.obj.layer = s0["layer"] if alpha < 0.5 else s1["layer"]

    def _apply_state(self, s):
        self.obj.pos = list(s["pos"])
        self.obj.params = dict(s["params"])
        self.obj.color = AnimColor.from_dict(s["color"])
        self.obj.visible = s["visible"]
        self.obj.layer = s.get("layer", 0)

    def to_dict(self):
        return {
            "obj": self.obj.to_dict(),
            "keyframes": [k.to_dict() for k in self.keyframes],
        }

    @staticmethod
    def from_dict(d):
        obj = AnimObject.from_dict(d["obj"])
        track = Track(obj=obj)
        track.keyframes = [Keyframe.from_dict(k) for k in d.get("keyframes", [])]
        return track


@dataclass
class Animation:
    name: str = "New Animation"
    duration: float = 5.0
    tracks: List[Track] = field(default_factory=list)

    def to_dict(self):
        return {
            "name": self.name,
            "duration": self.duration,
            "tracks": [t.to_dict() for t in self.tracks],
        }

    @staticmethod
    def from_dict(d):
        a = Animation()
        a.name = d.get("name", "Animation")
        a.duration = d.get("duration", 5.0)
        a.tracks = [Track.from_dict(t) for t in d.get("tracks", [])]
        return a

    def get_led_colors(self, t: float, led_positions: np.ndarray) -> np.ndarray:
        n = len(led_positions)
        from collections import defaultdict
        layers = defaultdict(list)
        for track in self.tracks:
            track.interpolate(t)
            obj = track.obj
            if obj.visible:
                layers[obj.layer].append(obj)
        composite = np.zeros((n, 3))
        for layer in sorted(layers.keys()):
            layer_colors = np.zeros((n, 3))
            coverage = np.zeros(n)
            for obj in layers[layer]:
                brightness = obj.get_influenced_leds(led_positions, t / self.duration)
                rgb = np.array(obj.color.resolve(t / self.duration))
                layer_colors += brightness[:, None] * rgb[None, :]
                coverage = np.maximum(coverage, brightness)
            layer_colors = np.clip(layer_colors, 0.0, 1.0)
            composite = composite * (1.0 - coverage[:, None]) + layer_colors
        return np.clip(composite, 0.0, 1.0)

# -------------------------------------------------------------------
# Undo Manager
# -------------------------------------------------------------------

class UndoManager:
    """Manages undo/redo history for the editor state."""

    def __init__(self, app, max_history: int = 100):
        self.app = app
        self.max_history = max_history
        self.undo_stack: List[Dict] = []
        self.redo_stack: List[Dict] = []
        self._toast_after_id = None  # for cancelling pending toast dismissals

    def capture_state(self, label: str = "") -> Dict:
        """Return a full snapshot of editor state."""
        return {
            "animation": self.app.animation.to_dict(),
            "selected_track_idx": self.app.selected_track_idx,
            "current_time": self.app.current_time,
            "label": label,
        }

    def restore_state(self, state: Dict):
        """Restore editor state from snapshot."""
        self.app.animation = Animation.from_dict(state["animation"])
        self.app.selected_track_idx = state["selected_track_idx"]
        self.app.current_time = state["current_time"]

        self.app.anim_name_var.set(self.app.animation.name)
        self.app.duration_var.set(self.app.animation.duration)

        self.app.props_panel.refresh()
        self.app.timeline.refresh_track_list()
        self.app.timeline.refresh_kf_list()
        self.app.timeline.update_time_label()
        self.app.viewport.update()

    def push(self, label: str = ""):
        """Save current state for undo."""
        self.undo_stack.append(self.capture_state(label))
        if len(self.undo_stack) > self.max_history:
            self.undo_stack.pop(0)
        self.redo_stack.clear()

    def undo(self, event=None):
        if not self.undo_stack:
            self._show_toast("Nothing to undo", error=True)
            return
        current = self.capture_state()
        # Carry the label forward so redo toast can say what it redoes
        current["label"] = self.undo_stack[-1].get("label", "")
        self.redo_stack.append(current)
        state = self.undo_stack.pop()
        self.restore_state(state)
        label = state.get("label", "")
        msg = f"Undo: {label}" if label else "Undo"
        self._show_toast(msg)

    def redo(self, event=None):
        if not self.redo_stack:
            self._show_toast("Nothing to redo", error=True)
            return
        current = self.capture_state()
        current["label"] = self.redo_stack[-1].get("label", "")
        self.undo_stack.append(current)
        state = self.redo_stack.pop()
        self.restore_state(state)
        label = state.get("label", "")
        msg = f"Redo: {label}" if label else "Redo"
        self._show_toast(msg)

    def _show_toast(self, message: str, duration_ms: int = 1800, error: bool = False):
        """Display a brief overlay notification in the viewport area."""
        # Cancel any pending hide
        if self._toast_after_id is not None:
            try:
                self.app.root.after_cancel(self._toast_after_id)
            except Exception:
                pass
            self._toast_after_id = None

        # Re-use or create the toast label
        if not hasattr(self, "_toast_label") or not self.app.root.winfo_exists():
            self._toast_label = tk.Label(
                self.app.root,
                text="",
                font=("Helvetica", 10, "bold"),
                padx=14, pady=6,
                relief=tk.FLAT,
                bd=0,
            )

        bg = THEME["highlight"] if error else "#1ecc8a"
        self._toast_label.config(text=message, bg=bg, fg="white")
        self._toast_label.lift()
        self._toast_label.place(relx=0.5, rely=0.04, anchor="n")

        def _hide():
            try:
                self._toast_label.place_forget()
            except Exception:
                pass
            self._toast_after_id = None

        self._toast_after_id = self.app.root.after(duration_ms, _hide)

# -------------------------------------------------------------------
# Playback Controller
# -------------------------------------------------------------------

class PlaybackController:
    """Manages animation playback state and the play loop thread."""

    def __init__(self, app):
        self.app = app
        self.is_playing: bool = False
        self.play_thread: Optional[threading.Thread] = None

    def toggle(self):
        if self.is_playing:
            self.is_playing = False
            self.app.timeline.play_btn.config(text="▶")
        else:
            self.is_playing = True
            self.app.timeline.play_btn.config(text="⏸")
            self.play_thread = threading.Thread(target=self._play_loop, daemon=True)
            self.play_thread.start()

    def reset(self):
        self.is_playing = False
        self.app.timeline.play_btn.config(text="▶")
        self.app.current_time = 0.0
        self.app.timeline.update_time_label()
        self.app.viewport.update()

    def _play_loop(self):
        dt = 1.0 / PLAYBACK_FPS
        while self.is_playing:
            self.app.current_time += dt
            if self.app.current_time > self.app.animation.duration:
                self.app.current_time = 0.0
            self.app.root.after(0, self.app.timeline.update_time_label)
            self.app.root.after(0, lambda t=self.app.current_time: self.app.viewport.update(t))
            time.sleep(dt)
        self.is_playing = False

# -------------------------------------------------------------------
# 3D Viewport
# -------------------------------------------------------------------

class Viewport3D:
    def __init__(self, parent, app):
        self.app = app
        self.parent = parent
        self._drag_start = None
        self._azim = -60.0
        self._elev = 25.0
        self._zoom = 1.0
        self._build()

    def _build(self):
        top_bar = ttk.Frame(self.parent)
        top_bar.pack(fill=tk.X)
        ttk.Label(top_bar, text="3D Preview", foreground=THEME["text_dim"],
                font=("Helvetica", 11, "bold")).pack(side=tk.LEFT, padx=8, pady=4)

        # Animation name & duration live here (set up by TreeAnimatorApp after viewport is built)
        self._info_frame = ttk.Frame(top_bar)
        self._info_frame.pack(side=tk.LEFT, padx=8)

        self.fig = Figure(figsize=(6, 5), facecolor="#404050")
        self.ax = self.fig.add_subplot(111, projection="3d")
        self.ax.set_facecolor("#404050")
        self.ax.tick_params(colors="#d0d0e0")
        for pane in [self.ax.xaxis.pane, self.ax.yaxis.pane, self.ax.zaxis.pane]:
            pane.fill = False
            pane.set_edgecolor("#222244")

        self.canvas = FigureCanvasTkAgg(self.fig, master=self.parent)
        self.canvas.get_tk_widget().pack(fill=tk.BOTH, expand=True)

        self.canvas.mpl_connect("button_press_event", self._on_press)
        self.canvas.mpl_connect("button_release_event", self._on_release)
        self.canvas.mpl_connect("motion_notify_event", self._on_drag)
        self.canvas.mpl_connect("scroll_event", self._on_scroll)

    def reset(self):
        self._azim = -60.0
        self._elev = 25.0
        self._zoom = 1.0
        self.ax.view_init(elev=self._elev, azim=self._azim)
        self.update()

    def _on_press(self, event):
        if event.inaxes == self.ax:
            self._drag_start = (event.x, event.y, event.button)

    def _on_release(self, event):
        self._drag_start = None

    def _on_drag(self, event):
        if self._drag_start is None or event.inaxes != self.ax:
            return
        sx, sy, btn = self._drag_start
        dx, dy = event.x - sx, event.y - sy
        if btn == 1:
            self._azim -= dx * 0.4
            self._elev = max(-90, min(90, self._elev + dy * 0.4))
            self.ax.view_init(elev=self._elev, azim=self._azim)
            self._drag_start = (event.x, event.y, btn)
            self.canvas.draw_idle()
        elif btn == 3:
            self._drag_start = (event.x, event.y, btn)

    def _on_scroll(self, event):
        factor = 0.9 if event.button == "up" else 1.1
        self._zoom *= factor
        self.ax.set_box_aspect(None)
        lim = 1.5 * self._zoom
        self.ax.set_xlim(-lim, lim)
        self.ax.set_ylim(-lim, lim)
        self.ax.set_zlim(0, lim * 2)
        self.canvas.draw_idle()

    def update(self, t: Optional[float] = None):
        if t is None:
            t = self.app.current_time
        self.ax.cla()
        self.ax.set_facecolor("#404050")
        self.ax.set_xlabel("X", color="#d0d0e0", fontsize=7)
        self.ax.set_ylabel("Y", color="#d0d0e0", fontsize=7)
        self.ax.set_zlabel("Z", color="#d0d0e0", fontsize=7)
        self.ax.tick_params(colors="#d0d0e0", labelsize=6)
        self.ax.view_init(elev=self._elev, azim=self._azim)
        lim = 1.5 * self._zoom
        self.ax.set_xlim(-lim, lim)
        self.ax.set_ylim(-lim, lim)
        self.ax.set_zlim(0, lim * 2)

        if self.app.led_positions is None or len(self.app.led_positions) == 0:
            self.ax.text(0, 0, 1, "Import LED coordinates\nto see your tree",
                        color="#555577", ha="center", va="center", fontsize=9)
            self.canvas.draw_idle()
            return

        lp = self.app.led_positions
        colors = self.app.animation.get_led_colors(t, lp)
        off = np.all(colors < 0.02, axis=1)
        on = ~off

        if np.any(off):
            self.ax.scatter(lp[off, 0], lp[off, 1], lp[off, 2],
                            c=[[0.06, 0.06, 0.1]], s=4, alpha=0.4, depthshade=False)
        if np.any(on):
            self.ax.scatter(lp[on, 0], lp[on, 1], lp[on, 2],
                            c=colors[on], s=18, alpha=0.95, depthshade=False)

        for i, track in enumerate(self.app.animation.tracks):
            if i == self.app.selected_track_idx:
                track.interpolate(t)
                self._draw_object_wireframe(track.obj)

        self.canvas.draw_idle()

    def _draw_object_wireframe(self, obj: AnimObject):
        obj.draw_wireframe(self.ax, THEME["text_dim"], WIREFRAME_OPACITY)

# -------------------------------------------------------------------
# Properties Panel
# -------------------------------------------------------------------

class PropertiesPanel(ttk.Frame):
    """Right-side panel for editing properties of the selected animation object."""

    def __init__(self, parent, app):
        super().__init__(parent)
        self.app = app
        self._shape_widgets: Dict = {}
        self._current_rgb: List[int] = [255, 0, 0]
        self._name_debounce_id = None   # debounce timer for obj name changes
        self._build()

    def _build(self):
        ttk.Label(self, text="Object Properties", foreground=THEME["text_dim"],
                  font=("Helvetica", 10, "bold")).pack(pady=(6, 2))

        self.props_notebook = ttk.Notebook(self)
        self.props_notebook.pack(fill=tk.BOTH, expand=True, padx=4)

        gen_tab = ttk.Frame(self.props_notebook)
        self.props_notebook.add(gen_tab, text="General")
        self._build_general_props(gen_tab)

        shape_tab = ttk.Frame(self.props_notebook)
        self.props_notebook.add(shape_tab, text="Shape")
        self._build_shape_props(shape_tab)

        color_tab = ttk.Frame(self.props_notebook)
        self.props_notebook.add(color_tab, text="Color")
        self._build_color_props(color_tab)

    def _build_general_props(self, parent):
        f = ttk.Frame(parent, padding=8)
        f.pack(fill=tk.BOTH, expand=True)

        ttk.Label(f, text="Name:").grid(row=0, column=0, sticky="w", pady=3)
        self.obj_name_var = tk.StringVar()
        ttk.Entry(f, textvariable=self.obj_name_var, width=18).grid(row=0, column=1)
        self.obj_name_var.trace_add("write", self._on_obj_name_change)

        ttk.Label(f, text="Visible:").grid(row=1, column=0, sticky="w", pady=3)
        self.obj_visible_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(f, variable=self.obj_visible_var,
                        command=self._on_obj_change).grid(row=1, column=1, sticky="w")

        ttk.Label(f, text="Position X:").grid(row=2, column=0, sticky="w", pady=3)
        self.pos_x_var = tk.DoubleVar()
        ttk.Scale(f, from_=-2, to=2, variable=self.pos_x_var,
                  orient=tk.HORIZONTAL, command=self._on_obj_change, length=140).grid(row=2, column=1)

        ttk.Label(f, text="Position Y:").grid(row=3, column=0, sticky="w")
        self.pos_y_var = tk.DoubleVar()
        ttk.Scale(f, from_=-2, to=2, variable=self.pos_y_var,
                  orient=tk.HORIZONTAL, command=self._on_obj_change, length=140).grid(row=3, column=1)

        ttk.Label(f, text="Position Z:").grid(row=4, column=0, sticky="w", pady=3)
        self.pos_z_var = tk.DoubleVar(value=0.5)
        ttk.Scale(f, from_=0, to=3, variable=self.pos_z_var,
                  orient=tk.HORIZONTAL, command=self._on_obj_change, length=140).grid(row=4, column=1)

        self.pos_label = ttk.Label(f, text="(0.00, 0.00, 0.50)", foreground=THEME["text_dim"])
        self.pos_label.grid(row=5, column=0, columnspan=2, pady=4)

        ttk.Button(f, text="Set Keyframe Here", command=self.app.timeline.add_keyframe).grid(
            row=6, column=0, columnspan=2, pady=8)

        ttk.Label(f, text="Layer:").grid(row=7, column=0, sticky="w", pady=3)
        self.obj_layer_var = tk.IntVar(value=0)
        layer_spin = ttk.Spinbox(f, from_=0, to=99, increment=1,
                                 textvariable=self.obj_layer_var, width=6,
                                 command=self._on_obj_layer_change)
        layer_spin.grid(row=7, column=1, sticky="w")
        self.obj_layer_var.trace_add("write", lambda *_: self._on_obj_layer_change())
        ttk.Label(f, text="(same layer = blend, higher = replace)",
                  foreground="#666688", font=("Helvetica", 7)).grid(
            row=8, column=0, columnspan=2, sticky="w")

    def _build_shape_props(self, parent):
        self.shape_frame = ttk.Frame(parent, padding=8)
        self.shape_frame.pack(fill=tk.BOTH, expand=True)
        self._shape_widgets = {}
        self.rebuild_shape_widgets()

    def rebuild_shape_widgets(self):
        for w in self.shape_frame.winfo_children():
            w.destroy()
        self._shape_widgets = {}
        obj = self._get_selected_obj()
        if obj is None:
            ttk.Label(self.shape_frame, text="No object selected.",
                      foreground="#666688").pack(pady=20)
            return

        shape = obj.shape
        ttk.Label(self.shape_frame, text=f"Shape: {shape.title()}",
                  foreground=THEME["text_dim"], font=("Helvetica", 10, "bold")).pack(pady=4)

        pf = ttk.Frame(self.shape_frame)
        pf.pack(fill=tk.X)
        for key, (lo, hi, label) in obj.PARAMS.items():
            row = ttk.Frame(pf)
            row.pack(fill=tk.X, pady=2)
            ttk.Label(row, text=label+":", width=14, anchor="w").pack(side=tk.LEFT)
            var = tk.DoubleVar(value=obj.params.get(key, (lo+hi)/2))
            self._shape_widgets[key] = var
            s = ttk.Scale(row, from_=lo, to=hi, variable=var, orient=tk.HORIZONTAL,
                          command=lambda v, k=key: self._on_shape_param_change(k),
                          length=100)
            s.pack(side=tk.LEFT, padx=4)
            lbl = ttk.Label(row, text=f"{var.get():.3f}", width=7)
            lbl.pack(side=tk.LEFT)
            self._shape_widgets[f"{key}_label"] = lbl

    def _build_color_props(self, parent):
        f = ttk.Frame(parent, padding=8)
        f.pack(fill=tk.BOTH, expand=True)

        ttk.Label(f, text="Color Mode:").pack(anchor="w")
        self.color_mode_var = tk.StringVar(value="rgb")
        fm = ttk.Frame(f)
        fm.pack(anchor="w", pady=2)
        ttk.Radiobutton(fm, text="Specific RGB", variable=self.color_mode_var,
                        value="rgb", command=self._on_color_mode_change).pack(side=tk.LEFT)
        ttk.Radiobutton(fm, text="Channel", variable=self.color_mode_var,
                        value="channel", command=self._on_color_mode_change).pack(side=tk.LEFT)

        self.rgb_frame = ttk.Frame(f)
        self.rgb_frame.pack(fill=tk.X, pady=4)
        ttk.Label(self.rgb_frame, text="RGB Color:").pack(side=tk.LEFT)
        self.color_preview = tk.Label(self.rgb_frame, bg="#ff0000", width=4, height=1)
        self.color_preview.pack(side=tk.LEFT, padx=6)
        ttk.Button(self.rgb_frame, text="Pick…", command=self._pick_color).pack(side=tk.LEFT)

        self.channel_frame = ttk.Frame(f)
        self.channel_frame.pack(fill=tk.X, pady=4)
        ttk.Label(self.channel_frame, text="Channel:").pack(side=tk.LEFT)
        self.channel_var = tk.StringVar(value="channel1")
        ttk.Combobox(self.channel_frame, textvariable=self.channel_var, width=12,
                     values=["channel1", "channel2", "channel3",
                             "channel4", "channel5", "channel6"],
                     state="readonly").pack(side=tk.LEFT, padx=4)
        self.channel_var.trace_add("write", lambda *_: self._apply_color())

        ttk.Button(f, text="Apply Color", command=self._apply_color).pack(pady=8)

    # ── Refresh ────────────────────────────────────────────────────────────────

    def refresh(self):
        """Sync all property widgets from the currently selected object."""
        obj = self._get_selected_obj()
        if obj is None:
            return
        self.obj_name_var.set(obj.obj_id)
        self.obj_visible_var.set(obj.visible)
        self.pos_x_var.set(obj.pos[0])
        self.pos_y_var.set(obj.pos[1])
        self.pos_z_var.set(obj.pos[2])
        self.pos_label.config(text=f"({obj.pos[0]:.2f}, {obj.pos[1]:.2f}, {obj.pos[2]:.2f})")
        self.obj_layer_var.set(obj.layer)
        self.color_mode_var.set(obj.color.mode)
        self._current_rgb = [int(c) for c in obj.color.rgb]
        r, g, b = self._current_rgb
        hex_c = f"#{r:02x}{g:02x}{b:02x}"
        self.color_preview.config(bg=hex_c)
        self.channel_var.set(obj.color.channel)
        self.rebuild_shape_widgets()

    # ── Event Handlers ─────────────────────────────────────────────────────────

    def _on_obj_name_change(self, *_):
        obj = self._get_selected_obj()
        if obj:
            obj.obj_id = self.obj_name_var.get()
            self.app.timeline.refresh_track_list()
        # Debounce: only push undo 600 ms after the user stops typing
        if self._name_debounce_id is not None:
            self.app.root.after_cancel(self._name_debounce_id)
        self._name_debounce_id = self.app.root.after(
            600, lambda: self.app.undo_manager.push("Rename object"))

    def _on_obj_layer_change(self, *_):
        obj = self._get_selected_obj()
        if obj is None:
            return
        try:
            obj.layer = int(self.obj_layer_var.get())
        except (ValueError, tk.TclError):
            pass
        self.app.undo_manager.push("Change layer")
        self._commit_current_keyframe_state()
        self.app.timeline.refresh_track_list()
        if not self.app.playback.is_playing:
            self.app.viewport.update()

    def _on_obj_change(self, *_):
        obj = self._get_selected_obj()
        if obj is None:
            return
        self.app.undo_manager.push("Move/toggle object")
        obj.pos = [self.pos_x_var.get(), self.pos_y_var.get(), self.pos_z_var.get()]
        obj.visible = self.obj_visible_var.get()
        self.pos_label.config(text=f"({obj.pos[0]:.2f}, {obj.pos[1]:.2f}, {obj.pos[2]:.2f})")
        self._commit_current_keyframe_state()
        if not self.app.playback.is_playing:
            self.app.viewport.update()

    def _on_shape_param_change(self, key):
        obj = self._get_selected_obj()
        if obj and key in self._shape_widgets:
            self.app.undo_manager.push(f"Edit {key}")
            val = self._shape_widgets[key].get()
            obj.params[key] = val
            lbl = self._shape_widgets.get(f"{key}_label")
            if lbl:
                lbl.config(text=f"{val:.3f}")
            self._commit_current_keyframe_state()
        if not self.app.playback.is_playing:
            self.app.viewport.update()

    def _on_color_mode_change(self):
        self.app.undo_manager.push("Change color mode")
        self._apply_color()

    def _pick_color(self):
        color = colorchooser.askcolor(
            color=f"#{self._current_rgb[0]:02x}{self._current_rgb[1]:02x}{self._current_rgb[2]:02x}",
            parent=self.app.root, title="Pick LED Color")
        if color and color[0]:
            self.app.undo_manager.push("Pick color")
            r, g, b = [int(c) for c in color[0]]
            self._current_rgb = [r, g, b]
            hex_c = f"#{r:02x}{g:02x}{b:02x}"
            self.color_preview.config(bg=hex_c)
            self._apply_color()

    def _apply_color(self):
        obj = self._get_selected_obj()
        if obj:
            obj.color.mode = self.color_mode_var.get()
            obj.color.rgb = list(self._current_rgb)
            obj.color.channel = self.channel_var.get()
            self._commit_current_keyframe_state()
        if not self.app.playback.is_playing:
            self.app.viewport.update()

    def _commit_current_keyframe_state(self):
        if self.app.selected_track_idx is None:
            return
        if self.app.selected_track_idx >= len(self.app.animation.tracks):
            return
        track = self.app.animation.tracks[self.app.selected_track_idx]
        for kf in track.keyframes:
            if abs(kf.time - self.app.current_time) < 1e-4:
                obj = track.obj
                kf.state = {
                    "pos": list(obj.pos),
                    "params": dict(obj.params),
                    "color": obj.color.to_dict(),
                    "visible": obj.visible,
                    "layer": obj.layer,
                }
                return

    def _get_selected_obj(self) -> Optional[AnimObject]:
        if self.app.selected_track_idx is None:
            return None
        if self.app.selected_track_idx >= len(self.app.animation.tracks):
            return None
        return self.app.animation.tracks[self.app.selected_track_idx].obj

# -------------------------------------------------------------------
# Timeline Panel
# -------------------------------------------------------------------

class TimelinePanel(ttk.Frame):
    """Full-width bottom timeline: ruler, track lanes, keyframe diamonds, playback controls."""

    def __init__(self, parent, app):
        super().__init__(parent)
        self.app = app
        self._duration_debounce_id = None  # debounce for duration changes

        # Keyframe drag/selection state
        self._kf_drag_idx: Optional[int] = None
        self._kf_selected_idx: Optional[int] = None
        self._kf_drag_track_idx: Optional[int] = None

        # Timeline view state
        self._tl_view_start: float = 0.0
        self._tl_view_span: Optional[float] = None
        self._tl_resize_drag_y = None
        self._tl_resize_drag_h = None

        # Layout constants
        self._tl_track_height       = 28
        self._tl_ruler_height       = 22
        self._tl_label_width        = 120
        self._tl_handle_height      = 6
        self._tl_default_track_rows = 4
        self._tl_min_height         = self._tl_track_height
        self._tl_max_height         = self._tl_track_height * 16

        self._build()

    def _build(self):
        self._tl_outer = ttk.Frame(self, relief=tk.FLAT)
        self._tl_outer.pack(fill=tk.X, side=tk.BOTTOM)

        # ── Resize handle ──
        handle = tk.Frame(self._tl_outer, bg="#2a2a4a",
                          height=self._tl_handle_height, cursor="sb_v_double_arrow")
        handle.pack(fill=tk.X)
        handle.pack_propagate(False)
        handle.bind("<ButtonPress-1>",  self._tl_handle_press)
        handle.bind("<B1-Motion>",       self._tl_handle_drag)
        handle.bind("<ButtonRelease-1>", self._tl_handle_release)
        self._tl_handle_frame = handle

        # ── Header bar with playback controls ──
        hdr = tk.Frame(self._tl_outer, bg=THEME["accent"], height=36)
        hdr.pack(fill=tk.X)
        hdr.pack_propagate(False)

        tk.Label(hdr, text="TIMELINE", bg=THEME["accent"], fg=THEME["text_dim"],
                 font=("Helvetica", 9, "bold")).pack(side=tk.LEFT, padx=8)

        self.play_btn = tk.Button(hdr, text="▶", bg=THEME["accent"], fg="white",
                                   activebackground=THEME["highlight"], activeforeground="white",
                                   bd=0, padx=6, pady=2, font=("Helvetica", 11),
                                   command=self.app.playback.toggle, cursor="hand2")
        self.play_btn.pack(side=tk.LEFT, padx=2)

        tk.Button(hdr, text="⏮", bg=THEME["accent"], fg="white",
                  activebackground=THEME["highlight"], activeforeground="white",
                  bd=0, padx=6, pady=2, font=("Helvetica", 11),
                  command=self.app.playback.reset, cursor="hand2").pack(side=tk.LEFT, padx=2)

        tk.Button(hdr, text="⌨ KF", bg=THEME["accent"], fg="white",
                  activebackground=THEME["highlight"], activeforeground="white",
                  bd=0, padx=6, pady=2, font=("Helvetica", 9),
                  command=self.add_keyframe, cursor="hand2").pack(side=tk.LEFT, padx=4)

        self._add_object_btn = tk.Button(hdr, text="＋ Object ▾", bg=THEME["accent"], fg="white",
                                          activebackground=THEME["highlight"], activeforeground="white",
                                          bd=0, padx=6, pady=2, font=("Helvetica", 9),
                                          command=self._show_add_object_menu, cursor="hand2")
        self._add_object_btn.pack(side=tk.LEFT, padx=4)

        tk.Label(hdr, text="│", bg=THEME["accent"], fg="#445566").pack(side=tk.LEFT, padx=4)

        self._kf_time_label = tk.Label(hdr, text="", bg=THEME["accent"],
                                       fg=THEME["highlight"], font=("Helvetica", 9))
        self._kf_time_label.pack(side=tk.LEFT, padx=6)

        self.time_label = tk.Label(hdr, text="0.00 s", bg=THEME["accent"],
                                   fg=THEME["text_dim"], font=("Helvetica", 9))
        self.time_label.pack(side=tk.LEFT, padx=2)

        tk.Label(hdr, text="Space: play/pause  |  Shift+scroll: zoom", bg=THEME["accent"],
                 fg="#445566", font=("Helvetica", 7)).pack(side=tk.LEFT, padx=8)

        ttk.Button(hdr, text="Fit", command=self._tl_zoom_fit).pack(side=tk.RIGHT, padx=2, pady=4)
        ttk.Button(hdr, text="Del KF", command=self._delete_keyframe).pack(side=tk.RIGHT, padx=4, pady=4)

        # ── Ruler ──
        self.kf_ruler_canvas = tk.Canvas(self._tl_outer, bg=THEME["accent"],
                                         height=self._tl_ruler_height,
                                         highlightthickness=0)
        self.kf_ruler_canvas.pack(fill=tk.X, expand=False)
        self.kf_ruler_canvas.bind("<Configure>",     lambda e: self.refresh_kf_list())
        self.kf_ruler_canvas.bind("<ButtonPress-1>", self._kf_ruler_press)
        self.kf_ruler_canvas.bind("<B1-Motion>",     self._kf_ruler_press)
        self.kf_ruler_canvas.bind("<MouseWheel>",    self._tl_on_scroll)
        self.kf_ruler_canvas.bind("<Button-4>",      self._tl_on_scroll)
        self.kf_ruler_canvas.bind("<Button-5>",      self._tl_on_scroll)

        # ── Scrollable track area ──
        track_area = tk.Frame(self._tl_outer, bg=THEME["bg"])
        track_area.pack(fill=tk.X, expand=False)

        self._tl_scrollbar = tk.Scrollbar(track_area, orient=tk.VERTICAL,
                                           bg=THEME["panel"], troughcolor=THEME["bg"],
                                           activebackground=THEME["highlight"])
        self._tl_scrollbar.pack(side=tk.RIGHT, fill=tk.Y)

        init_h = self._tl_track_height * self._tl_default_track_rows
        self.kf_canvas = tk.Canvas(track_area, bg=THEME["bg"],
                                   height=init_h,
                                   highlightthickness=0,
                                   yscrollcommand=self._tl_scrollbar.set)
        self.kf_canvas.pack(side=tk.LEFT, fill=tk.X, expand=True)
        self._tl_scrollbar.config(command=self.kf_canvas.yview)

        self.kf_canvas.bind("<ButtonPress-1>",   self._kf_canvas_press)
        self.kf_canvas.bind("<B1-Motion>",        self._kf_canvas_drag)
        self.kf_canvas.bind("<ButtonRelease-1>",  self._kf_canvas_release)
        self.kf_canvas.bind("<Configure>",        lambda e: self.refresh_kf_list())
        self.kf_canvas.bind("<MouseWheel>",       self._tl_on_scroll)
        self.kf_canvas.bind("<Button-4>",         self._tl_on_scroll)
        self.kf_canvas.bind("<Button-5>",         self._tl_on_scroll)
        self.kf_canvas.bind("<Button-3>",         self._kf_canvas_rightclick)

    # ── Public helpers called by other classes ────────────────────────────────

    def refresh_track_list(self):
        """Track list is rendered on the timeline canvas; just refresh that."""
        self.refresh_kf_list()

    def update_time_label(self):
        self.time_label.config(text=f"{self.app.current_time:.2f} s")
        try:
            lw  = self._tl_label_width
            dur = max(self.app.animation.duration, 0.001)
            rw  = max(self.kf_ruler_canvas.winfo_width() - lw, 1)
            cx  = lw + int(self.app.current_time / dur * (rw - 1))
            rh  = self._tl_ruler_height

            self.kf_ruler_canvas.coords("rcursor", cx, 0, cx, rh)
            self.kf_ruler_canvas.coords("rcursor_head", cx - 5, 0, cx + 5, 0, cx, 8)

            n = len(self.app.animation.tracks)
            full_h = max(n, 1) * self._tl_track_height
            self.kf_canvas.coords("cursor", cx, 0, cx, full_h)

            self._kf_time_label.config(text=f"{self.app.current_time:.2f}s")
        except Exception:
            pass

    # ── Context menus ─────────────────────────────────────────────────────────

    def _show_add_object_menu(self, event=None):
        """Show dropdown menu for adding object types."""
        menu = tk.Menu(self.app.root, tearoff=0, bg=THEME["panel"], fg="white",
                       activebackground=THEME["highlight"], activeforeground="white")
        menu.add_command(label="◯  Sphere",  command=lambda: self.add_object("sphere"))
        menu.add_command(label="▬  Plane",   command=lambda: self.add_object("plane"))
        menu.add_command(label="△  Cone",    command=lambda: self.add_object("cone"))
        menu.add_command(label="〜  Spiral", command=lambda: self.add_object("spiral"))
        if event is not None:
            menu.tk_popup(event.x_root, event.y_root)
        elif hasattr(self, "_add_object_btn") and self._add_object_btn.winfo_exists():
            btn = self._add_object_btn
            menu.tk_popup(btn.winfo_rootx(), btn.winfo_rooty() + btn.winfo_height())
        else:
            menu.tk_popup(self.app.root.winfo_pointerx(), self.app.root.winfo_pointery())

    def _show_add_object_menu_at(self, x, y):
        """Show add-object menu at specific screen coordinates."""
        menu = tk.Menu(self.app.root, tearoff=0, bg=THEME["panel"], fg="white",
                       activebackground=THEME["highlight"], activeforeground="white")
        menu.add_command(label="Add Object…", state="disabled")
        menu.add_separator()
        menu.add_command(label="◯  Sphere",  command=lambda: self.add_object("sphere"))
        menu.add_command(label="▬  Plane",   command=lambda: self.add_object("plane"))
        menu.add_command(label="△  Cone",    command=lambda: self.add_object("cone"))
        menu.add_command(label="〜  Spiral", command=lambda: self.add_object("spiral"))
        menu.tk_popup(x, y)

    def _show_track_context_menu(self, x, y, track_idx):
        """Show track operations context menu."""
        menu = tk.Menu(self.app.root, tearoff=0, bg=THEME["panel"], fg="white",
                       activebackground=THEME["highlight"], activeforeground="white")
        track = self.app.animation.tracks[track_idx]
        menu.add_command(label=f"Track: {track.obj.obj_id}", state="disabled")
        menu.add_separator()
        menu.add_command(label="✎  Rename…",        command=lambda: self._rename_track(track_idx))
        menu.add_command(label="⧉  Duplicate",       command=lambda: self._duplicate_track_idx(track_idx))
        menu.add_separator()
        vis_label = "🚫  Hide" if track.obj.visible else "👁  Show"
        menu.add_command(label=vis_label, command=lambda: self._toggle_track_visibility(track_idx))
        menu.add_separator()
        menu.add_command(label="⌨  Add Keyframe Here", command=self.add_keyframe)
        menu.add_separator()
        menu.add_command(label="🗑  Delete",            command=lambda: self._delete_track_idx(track_idx),
                         foreground=THEME["highlight"])
        menu.tk_popup(x, y)

    # ── Track management ──────────────────────────────────────────────────────

    def add_object(self, shape: str):
        self.app.undo_manager.push(f"Add {shape}")
        cls = OBJECT_TYPES[shape]
        obj = cls()
        obj.obj_id = f"{shape}_{len(self.app.animation.tracks)}"
        obj.pos = [0.0, 0.0, 1.0]
        track = Track(obj=obj)
        track.add_keyframe(0.0)
        self.app.animation.tracks.append(track)
        self.app.selected_track_idx = len(self.app.animation.tracks) - 1
        self.app.props_panel.refresh()
        self.app.props_panel.rebuild_shape_widgets()
        self._kf_selected_idx = 0 if track.keyframes else None
        self.refresh_kf_list()
        if track.keyframes:
            self.app.current_time = track.keyframes[0].time
            self.update_time_label()
        self.app.viewport.update()

    def _delete_selected_track(self):
        if self.app.selected_track_idx is None:
            return
        self._delete_track_idx(self.app.selected_track_idx)

    def _delete_track_idx(self, idx):
        if messagebox.askyesno("Delete", "Delete this animation object?"):
            self.app.undo_manager.push("Delete object")
            del self.app.animation.tracks[idx]
            if self.app.selected_track_idx == idx:
                self.app.selected_track_idx = None
            elif self.app.selected_track_idx is not None and self.app.selected_track_idx > idx:
                self.app.selected_track_idx -= 1
            self.refresh_track_list()
            self.refresh_kf_list()
            self.app.viewport.update()

    def _duplicate_track_idx(self, idx):
        self.app.undo_manager.push("Duplicate object")
        orig = self.app.animation.tracks[idx]
        d = orig.to_dict()
        d["obj"]["obj_id"] += "_copy"
        new_track = Track.from_dict(d)
        self.app.animation.tracks.append(new_track)
        self.refresh_track_list()
        self.refresh_kf_list()

    def _rename_track(self, track_idx):
        track: Track = self.app.animation.tracks[track_idx]
        win = tk.Toplevel(self.app.root)
        win.title("Rename Track")
        win.configure(bg=THEME["bg"])
        win.resizable(False, False)
        win.grab_set()
        ttk.Label(win, text="New name:").pack(padx=12, pady=(12, 4))
        var = tk.StringVar(value=track.obj.obj_id)
        entry = ttk.Entry(win, textvariable=var, width=22)
        entry.pack(padx=12, pady=4)
        entry.select_range(0, tk.END)
        entry.focus()
        def apply():
            self.app.undo_manager.push("Rename track")
            track.obj.obj_id = var.get()
            self.refresh_track_list()
            self.refresh_kf_list()
            win.destroy()
        ttk.Button(win, text="OK", command=apply).pack(pady=(4, 12))
        win.bind("<Return>", lambda e: apply())

    def _toggle_track_visibility(self, track_idx):
        self.app.undo_manager.push("Toggle visibility")
        track: Track = self.app.animation.tracks[track_idx]
        track.obj.visible = not track.obj.visible
        self.refresh_track_list()
        if not self.app.playback.is_playing:
            self.app.viewport.update()

    # ── Keyframe management ───────────────────────────────────────────────────

    def add_keyframe(self):
        if self.app.selected_track_idx is None:
            messagebox.showinfo("Add Keyframe", "Select an object first.")
            return
        self.app.undo_manager.push("Add keyframe")
        self.app.props_panel._on_obj_change()
        track = self.app.animation.tracks[self.app.selected_track_idx]
        track.add_keyframe(self.app.current_time)
        self.refresh_kf_list()

    def _delete_keyframe(self):
        if self._kf_selected_idx is None or self.app.selected_track_idx is None:
            return
        self.app.undo_manager.push("Delete keyframe")
        track = self.app.animation.tracks[self.app.selected_track_idx]
        if 0 <= self._kf_selected_idx < len(track.keyframes):
            del track.keyframes[self._kf_selected_idx]
            self._kf_selected_idx = None
            self.refresh_kf_list()

    # ── Timeline resize handle ────────────────────────────────────────────────

    def _tl_handle_press(self, event):
        self._tl_resize_drag_y = event.y_root
        self._tl_resize_drag_h = self.kf_canvas.winfo_height()

    def _tl_handle_drag(self, event):
        if self._tl_resize_drag_y is None:
            return
        dy = self._tl_resize_drag_y - event.y_root
        new_h = max(self._tl_min_height,
                    min(self._tl_max_height, self._tl_resize_drag_h + dy))
        self.kf_canvas.configure(height=int(new_h))

    def _tl_handle_release(self, event):
        self._tl_resize_drag_y = None
        self._tl_resize_drag_h = None

    # ── Timeline zoom ─────────────────────────────────────────────────────────

    def _tl_zoom_fit(self):
        self._tl_view_start = 0.0
        self._tl_view_span  = None
        self.refresh_kf_list()

    def _tl_get_span(self):
        if self._tl_view_span is None:
            return max(self.app.animation.duration, 0.001)
        return self._tl_view_span

    def _tl_on_scroll(self, event):
        shift = bool(event.state & 0x0001)
        if event.num == 4:
            delta = 1
        elif event.num == 5:
            delta = -1
        else:
            delta = int(event.delta / 120) if event.delta else 0

        if shift:
            lw  = self._tl_label_width
            rw  = max(self.kf_canvas.winfo_width() - lw, 1)
            cur_span = self._tl_get_span()
            factor = 0.8 if delta > 0 else 1.25
            new_span = max(0.1, min(self.app.animation.duration * 4, cur_span * factor))
            try:
                cx = event.x
            except AttributeError:
                cx = rw // 2 + lw
            frac = max(0.0, min(1.0, (cx - lw) / rw))
            t_at_cursor = self._tl_view_start + frac * cur_span
            self._tl_view_start = t_at_cursor - frac * new_span
            self._tl_view_span  = new_span
            dur = max(self.app.animation.duration, 0.001)
            if self._tl_view_start < 0:
                self._tl_view_start = 0.0
            if self._tl_view_start + new_span > dur * 1.05:
                self._tl_view_start = max(0.0, dur * 1.05 - new_span)
            self.refresh_kf_list()
        else:
            self.kf_canvas.yview_scroll(-delta, "units")

    # ── Event handlers ────────────────────────────────────────────────────────

    def _on_duration_change(self, *_):
        try:
            v = float(self.app.duration_var.get())
            self.app.animation.duration = v
            self.refresh_kf_list()
        except (ValueError, tk.TclError):
            return
        # Debounce: only push undo 600 ms after the user stops changing
        if self._duration_debounce_id is not None:
            self.app.root.after_cancel(self._duration_debounce_id)
        self._duration_debounce_id = self.app.root.after(
            600, lambda: self.app.undo_manager.push("Change duration"))

    def _kf_canvas_rightclick(self, event):
        lw = self._tl_label_width
        ti = self._kf_canvas_y_to_track(event.y)

        if event.x < lw:
            return

        if ti is not None:
            if ti != self.app.selected_track_idx:
                self.app.selected_track_idx = ti
                self.app.props_panel.refresh()
            self._show_track_context_menu(event.x_root, event.y_root, ti)
        else:
            self._show_add_object_menu_at(event.x_root, event.y_root)

    def _kf_ruler_press(self, event):
        lw = self._tl_label_width
        if event.x < lw:
            return
        t = self._kf_canvas_x_to_time(event.x)
        self.app.current_time = t
        self.update_time_label()
        if not self.app.playback.is_playing:
            self.app.viewport.update()

    def _kf_canvas_press(self, event):
        ti, ki = self._kf_canvas_hit(event.x, event.y)

        if event.x < self._tl_label_width:
            return

        if ti is not None and ti != self.app.selected_track_idx:
            self.app.selected_track_idx = ti
            self.app.props_panel.refresh()
            self.app.props_panel.rebuild_shape_widgets()

        if ki is not None:
            self.app.undo_manager.push("Move keyframe")
            self._kf_selected_idx = ki
            self._kf_drag_idx = ki
            self._kf_drag_track_idx = ti
            track = self.app.animation.tracks[ti]
            kf = track.keyframes[ki]
            self.app.current_time = kf.time
            self.update_time_label()
            self.app.viewport.update()
            self.app.props_panel.refresh()
        else:
            self._kf_drag_idx = None
            self._kf_drag_track_idx = None
            self._kf_selected_idx = None
            t = self._kf_canvas_x_to_time(event.x)
            self.app.current_time = t
            self.update_time_label()
            if not self.app.playback.is_playing:
                self.app.viewport.update()
        self.refresh_kf_list()

    def _kf_canvas_drag(self, event):
        if event.x < self._tl_label_width:
            return
        if self._kf_drag_idx is not None and self._kf_drag_track_idx is not None:
            track = self.app.animation.tracks[self._kf_drag_track_idx]
            new_t = self._kf_canvas_x_to_time(event.x)
            track.keyframes[self._kf_drag_idx].time = new_t
            track.keyframes.sort(key=lambda k: k.time)
            self._kf_drag_idx = next(
                (i for i, k in enumerate(track.keyframes) if abs(k.time - new_t) < 1e-6),
                self._kf_drag_idx)
            self._kf_selected_idx = self._kf_drag_idx
            self.app.current_time = new_t
            self.update_time_label()
            self.refresh_kf_list()
            if not self.app.playback.is_playing:
                self.app.viewport.update()
        else:
            t = self._kf_canvas_x_to_time(event.x)
            self.app.current_time = t
            self.update_time_label()
            self.refresh_kf_list()
            if not self.app.playback.is_playing:
                self.app.viewport.update()

    def _kf_canvas_release(self, event):
        self._kf_drag_idx = None
        self._kf_drag_track_idx = None

    # ── Canvas geometry helpers ───────────────────────────────────────────────

    def _kf_canvas_x_to_time(self, x):
        lw = self._tl_label_width
        v_start = self._tl_view_start
        v_span  = self._tl_get_span()
        rw = max(self.kf_canvas.winfo_width() - lw, 1)
        t = v_start + (x - lw) / rw * v_span
        return max(0.0, min(self.app.animation.duration, t))

    def _kf_canvas_view_y_to_virtual(self, y):
        th = self._tl_track_height
        n  = max(len(self.app.animation.tracks), 1)
        full_h = n * th
        top_frac = self.kf_canvas.yview()[0]
        return y + top_frac * full_h

    def _kf_canvas_y_to_track(self, view_y):
        th = self._tl_track_height
        virtual_y = self._kf_canvas_view_y_to_virtual(view_y)
        ti = int(virtual_y // th)
        if 0 <= ti < len(self.app.animation.tracks):
            return ti
        return None

    def _kf_canvas_hit(self, x, view_y):
        ti = self._kf_canvas_y_to_track(view_y)
        if ti is None:
            return None, None
        track = self.app.animation.tracks[ti]
        lw = self._tl_label_width
        v_start = self._tl_view_start
        v_span  = self._tl_get_span()
        rw = max(self.kf_canvas.winfo_width() - lw, 1)
        DIAMOND = 6
        for ki, kf in enumerate(track.keyframes):
            kx = lw + int((kf.time - v_start) / v_span * (rw - 1))
            if abs(x - kx) <= DIAMOND + 2:
                return ti, ki
        return ti, None

    # ── Drawing ───────────────────────────────────────────────────────────────

    def refresh_kf_list(self):
        lw      = self._tl_label_width
        th      = self._tl_track_height
        rh      = self._tl_ruler_height
        n_tracks = len(self.app.animation.tracks)
        dur     = max(self.app.animation.duration, 0.001)
        v_start = self._tl_view_start
        v_span  = self._tl_get_span()

        def t_to_x(t, total_w):
            rw = total_w - lw
            frac = (t - v_start) / v_span
            return lw + int(frac * (rw - 1))

        # ── Ruler canvas ──
        rc = self.kf_ruler_canvas
        rc.delete("all")
        rw_total = rc.winfo_width()
        if rw_total < 10:
            rw_total = 800

        rc.create_rectangle(0, 0, lw, rh, fill=THEME["panel"], outline="")
        rc.create_line(lw, 0, lw, rh, fill=THEME["accent"], width=1)
        rc.create_text(lw // 2, rh // 2, text="Track", fill="#8899cc",
                       font=("Helvetica", 7, "bold"), anchor="center")
        rc.create_rectangle(lw, 0, rw_total, rh, fill=THEME["accent"], outline="")

        raw_step = v_span / max((rw_total - lw) / 80, 1)
        nice_steps = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120]
        tick_every = next((s for s in nice_steps if s >= raw_step), nice_steps[-1])

        t_tick = math.floor(v_start / tick_every) * tick_every
        while t_tick <= v_start + v_span + tick_every:
            if 0 <= t_tick <= dur:
                x = t_to_x(t_tick, rw_total)
                if lw <= x <= rw_total:
                    rc.create_line(x, rh - 6, x, rh, fill="#8899cc", width=1)
                    label = f"{t_tick:.2f}s" if tick_every < 1 else f"{t_tick:.0f}s"
                    rc.create_text(x, rh // 2, text=label,
                                   fill="#ccd4ff", font=("Helvetica", 7), anchor="center")
            t_tick += tick_every

        cx_r = t_to_x(self.app.current_time, rw_total)
        rc.create_line(cx_r, 0, cx_r, rh, fill=THEME["highlight"], width=2, tags="rcursor")
        rc.create_polygon([cx_r - 5, 0, cx_r + 5, 0, cx_r, 8],
                          fill=THEME["highlight"], outline="", tags="rcursor_head")

        # ── Track canvas ──
        c = self.kf_canvas
        c.delete("all")
        total_w = c.winfo_width()
        if total_w < 10:
            total_w = 800

        full_h = max(n_tracks, 1) * th
        c.configure(scrollregion=(0, 0, total_w, full_h))

        vis_h = c.winfo_height()
        if full_h > vis_h:
            self._tl_scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        else:
            self._tl_scrollbar.pack_forget()

        icons = {"sphere": "◯", "plane": "▬", "cone": "△", "spiral": "〜"}
        DIAMOND = 6

        for ti, track in enumerate(self.app.animation.tracks):
            row_y = ti * th
            row_bg = "#1e2245" if ti % 2 == 0 else "#181830"
            c.create_rectangle(0, row_y, total_w, row_y + th, fill=row_bg, outline="")
            c.create_rectangle(0, row_y, lw, row_y + th, fill=THEME["panel"], outline="")
            if ti == self.app.selected_track_idx:
                c.create_rectangle(0, row_y, total_w, row_y + th,
                                   fill="", outline=THEME["highlight"], width=1)
            c.create_line(lw, 0, lw, full_h, fill=THEME["accent"], width=1)

            icon = icons.get(track.obj.shape, "?")
            label = f"{icon} {track.obj.obj_id}"
            c.create_text(lw // 2, row_y + th // 2,
                          text=label, fill="#c0c8ff",
                          font=("Helvetica", 8), anchor="center")
            c.create_line(0, row_y + th, total_w, row_y + th, fill=THEME["accent"], width=1)

            mid_y = row_y + th // 2
            for ki, kf in enumerate(track.keyframes):
                x = t_to_x(kf.time, total_w)
                if x < lw - DIAMOND or x > total_w + DIAMOND:
                    continue
                selected = (ti == self.app.selected_track_idx and ki == self._kf_selected_idx)
                fill_col = THEME["highlight"] if selected else THEME["text_dim"]
                out_col  = "#ffffff" if selected else "#445566"
                pts = [x, mid_y - DIAMOND,
                       x + DIAMOND, mid_y,
                       x, mid_y + DIAMOND,
                       x - DIAMOND, mid_y]
                c.create_polygon(pts, fill=fill_col, outline=out_col, width=1,
                                 tags=f"kf_{ti}_{ki}")

        cx_pos = t_to_x(self.app.current_time, total_w)
        c.create_line(cx_pos, 0, cx_pos, full_h, fill=THEME["highlight"], width=2, tags="cursor")

        if (self._kf_selected_idx is not None and self.app.selected_track_idx is not None
                and self.app.selected_track_idx < len(self.app.animation.tracks)):
            track = self.app.animation.tracks[self.app.selected_track_idx]
            if self._kf_selected_idx < len(track.keyframes):
                t = track.keyframes[self._kf_selected_idx].time
                self._kf_time_label.config(text=f"t = {t:.2f}s")
            else:
                self._kf_time_label.config(text="")
        else:
            self._kf_time_label.config(text=f"{self.app.current_time:.2f}s")

# -------------------------------------------------------------------
# Main Application
# -------------------------------------------------------------------

class TreeAnimatorApp:
    """
    Top-level orchestrator. Owns shared state and wires together:
      - Viewport3D        (3D preview)
      - PropertiesPanel   (right panel)
      - TimelinePanel     (bottom timeline)
      - PlaybackController
      - UndoManager
    """

    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("Christmas Tree LED Animation Editor")
        self.root.geometry("1400x900")
        self.root.configure(bg=THEME["bg"])

        # Shared data
        self.leds_raw: List[Dict] = []
        self.leds_norm: List[Dict] = []
        self.led_positions: Optional[np.ndarray] = None
        self.transform: Dict = {}
        self.animation = Animation()
        self.selected_track_idx: Optional[int] = None
        self.current_time: float = 0.0
        self.current_file: Optional[str] = None

        # Sub-systems (playback and undo are created before the UI so the UI
        # can wire buttons to them)
        self.playback = PlaybackController(self)
        self.undo_manager = UndoManager(self)

        self._build_ui()
        self.viewport.update()

        # Keybinds
        self.root.bind("<space>", lambda e: self.playback.toggle())
        self.root.bind("<Control-z>", self.undo_manager.undo)
        self.root.bind("<Control-y>", self.undo_manager.redo)

    # ── UI Construction ────────────────────────────────────────────────────────

    def _build_ui(self):
        style = ttk.Style()
        style.theme_use("clam")
        style.configure(".", background=THEME["bg"], foreground="#e0e0ff",
                        fieldbackground=THEME["panel"], selectbackground=THEME["accent"],
                        selectforeground="white")
        style.configure("TFrame", background=THEME["bg"])
        style.configure("TLabel", background=THEME["bg"], foreground="#e0e0ff")
        style.configure("TButton", background=THEME["accent"], foreground="white",
                        borderwidth=0, focuscolor="none")
        style.map("TButton", background=[("active", THEME["highlight"])])
        style.configure("TLabelframe", background=THEME["bg"], foreground=THEME["text_dim"],
                        bordercolor=THEME["accent"])
        style.configure("TLabelframe.Label", background=THEME["bg"], foreground=THEME["text_dim"])
        style.configure("TCombobox", fieldbackground=THEME["panel"], background=THEME["panel"],
                        foreground="white")
        style.configure("TScale", background=THEME["bg"], troughcolor=THEME["panel"])
        style.configure("TCheckbutton", background=THEME["bg"], foreground="#e0e0ff")
        style.configure("Treeview", background=THEME["panel"], foreground="#e0e0ff",
                        fieldbackground=THEME["panel"], rowheight=24)
        style.configure("Treeview.Heading", background=THEME["accent"], foreground=THEME["text_dim"])

        # ── Menu bar ──
        menubar = tk.Menu(self.root, bg=THEME["accent"], fg="white",
                          activebackground=THEME["highlight"], activeforeground="white")
        fm = tk.Menu(menubar, tearoff=0, bg=THEME["panel"], fg="white")
        fm.add_command(label="New Animation", command=self._new_animation)
        fm.add_command(label="Open Animation…", command=self._open_animation)
        fm.add_command(label="Save Animation", command=self._save_animation)
        fm.add_command(label="Save Animation As…", command=self._save_animation_as)
        fm.add_separator()
        fm.add_command(label="Import LED Coordinates…", command=self._import_leds)
        fm.add_separator()
        fm.add_command(label="Quit", command=self.root.quit)
        menubar.add_cascade(label="File", menu=fm)

        vm = tk.Menu(menubar, tearoff=0, bg=THEME["panel"], fg="white")
        vm.add_command(label="Import LED Coordinates…", command=self._import_leds)
        vm.add_command(label="Reset View", command=lambda: self.viewport.reset())
        menubar.add_cascade(label="View", menu=vm)

        self.root.config(menu=menubar)

        # ── Main layout ──
        top_area = ttk.Frame(self.root)
        top_area.pack(fill=tk.BOTH, expand=True)

        self.paned = ttk.PanedWindow(top_area, orient=tk.HORIZONTAL)
        self.paned.pack(fill=tk.BOTH, expand=True)

        centre = ttk.Frame(self.paned)
        self.paned.add(centre, weight=3)

        right = ttk.Frame(self.paned, width=320)
        right.pack_propagate(False)
        self.paned.add(right, weight=0)

        # Build timeline first so playback buttons can reference it
        self.timeline = TimelinePanel(self.root, self)
        self.timeline.pack(fill=tk.X, side=tk.BOTTOM)

        self.viewport = Viewport3D(centre, self)
        self._build_viewport_info_bar()

        self.props_panel = PropertiesPanel(right, self)
        self.props_panel.pack(fill=tk.BOTH, expand=True)

        # Wire duration change through timeline
        self.duration_var.trace_add("write", lambda *_: self.timeline._on_duration_change())

    def _build_viewport_info_bar(self):
        """Populate the info frame in the 3D viewport top bar with Name + Duration."""
        f = self.viewport._info_frame
        ttk.Label(f, text="│", foreground="#445566").pack(side=tk.LEFT, padx=4)
        ttk.Label(f, text="Name:", foreground="#8899cc",
                  font=("Helvetica", 8)).pack(side=tk.LEFT)
        self.anim_name_var = tk.StringVar(value=self.animation.name)
        tk.Entry(f, textvariable=self.anim_name_var, width=14,
                 bg=THEME["panel"], fg="white", insertbackground="white",
                 relief=tk.FLAT, font=("Helvetica", 9)).pack(side=tk.LEFT, padx=(2, 6))
        self.anim_name_var.trace_add("write", lambda *_: setattr(self.animation, "name", self.anim_name_var.get()))

        ttk.Label(f, text="Duration:", foreground="#8899cc",
                  font=("Helvetica", 8)).pack(side=tk.LEFT)
        self.duration_var = tk.DoubleVar(value=self.animation.duration)
        tk.Spinbox(f, from_=0.5, to=120, increment=0.5,
                   textvariable=self.duration_var, width=5,
                   bg=THEME["panel"], fg="white", insertbackground="white",
                   buttonbackground=THEME["accent"], relief=tk.FLAT,
                   font=("Helvetica", 9),
                   command=self.timeline._on_duration_change).pack(side=tk.LEFT, padx=(2, 2))
        ttk.Label(f, text="s", foreground="#8899cc",
                  font=("Helvetica", 8)).pack(side=tk.LEFT)

    # ── File Operations ────────────────────────────────────────────────────────

    def _import_leds(self):
        path = filedialog.askopenfilename(
            title="Import LED Coordinates",
            filetypes=[("JSON files", "*.json"), ("All files", "*.*")])
        if not path:
            return
        try:
            self.leds, self.leds_norm, self.led_positions, self.transform = load_leds_from_path(path)
            messagebox.showinfo("LEDs Imported",
                                f"Imported {len(self.leds)} LEDs.\nCoordinates normalised to [-1,1] space.")
            self.viewport.update()
        except Exception as e:
            messagebox.showerror("Import Error", str(e))

    def _new_animation(self):
        if messagebox.askyesno("New Animation", "Discard current animation and start fresh?"):
            self.animation = Animation()
            self.undo_manager.undo_stack.clear()
            self.undo_manager.redo_stack.clear()
            self.selected_track_idx = None
            self.current_time = 0.0
            self.current_file = None
            self.anim_name_var.set(self.animation.name)
            self.duration_var.set(self.animation.duration)
            self.timeline.refresh_kf_list()
            self.viewport.update()

    def _open_animation(self):
        path = filedialog.askopenfilename(
            title="Open Animation",
            filetypes=[("JSON Animation", "*.json"), ("All files", "*.*")])
        if not path:
            return
        try:
            with open(path) as f:
                d = json.load(f)
            self.animation = Animation.from_dict(d)
            self.undo_manager.undo_stack.clear()
            self.undo_manager.redo_stack.clear()
            self.current_file = path
            self.selected_track_idx = None
            self.current_time = 0.0
            self.anim_name_var.set(self.animation.name)
            self.duration_var.set(self.animation.duration)
            self.timeline.refresh_kf_list()
            self.viewport.update()
            messagebox.showinfo("Opened", f"Loaded animation: {self.animation.name}\n"
                                f"{len(self.animation.tracks)} tracks.")
        except Exception as e:
            messagebox.showerror("Open Error", str(e))

    def _save_animation(self):
        if self.current_file:
            self._write_animation(self.current_file)
        else:
            self._save_animation_as()

    def _save_animation_as(self):
        path = filedialog.asksaveasfilename(
            title="Save Animation",
            defaultextension=".json",
            filetypes=[("JSON Animation", "*.json"), ("All files", "*.*")])
        if path:
            self.current_file = path
            self._write_animation(path)

    def _write_animation(self, path: str):
        try:
            with open(path, "w") as f:
                json.dump(self.animation.to_dict(), f, indent=2)
            messagebox.showinfo("Saved", f"Animation saved to:\n{os.path.basename(path)}")
        except Exception as e:
            messagebox.showerror("Save Error", str(e))


# ──────────────────────────────────────────────────────────────────────────────
# Entry point
# ──────────────────────────────────────────────────────────────────────────────

def main():
    root = tk.Tk()
    app = TreeAnimatorApp(root)
    example_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "corrected.json")
    if os.path.exists(example_path):
        try:
            app.leds, app.leds_norm, app.led_positions, app.transform = load_leds_from_path(example_path)
            app.viewport.update()
        except Exception:
            pass
    root.mainloop()

if __name__ == "__main__":
    main()