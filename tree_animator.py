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
"""

import json
import math
import os
import sys
import copy
import random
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

# ──────────────────────────────────────────────────────────────────────────────
# Data Model
# ──────────────────────────────────────────────────────────────────────────────

def normalize_coords(leds: List[Dict]) -> Tuple[List[Dict], Dict]:
    """
    Normalize LED coordinates to a canonical [-1, 1] cube centred at origin.
    Returns (normalized_leds, transform_params) so animation objects stored in
    normalised space work on any physical tree.
    """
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


@dataclass
class AnimColor:
    """Color for an animation object — either a specific RGB or a named channel."""
    mode: str = "rgb"          # "rgb" or "channel"
    rgb: List[int] = field(default_factory=lambda: [255, 0, 0])
    channel: str = "channel1"  # "channel1".."channel6"

    # Class-level channel definitions (index 0 = channel1)
    CHANNEL_NAMES = ["channel1", "channel2", "channel3", "channel4", "channel5", "channel6"]
    # Default RGB values for each channel (editable at runtime via class attribute)
    # No type annotation here — keeps dataclass from treating it as a field
    CHANNEL_COLORS = [
        [255, 0, 0],      # channel1: red
        [0, 255, 0],      # channel2: green
        [0, 0, 255],      # channel3: blue
        [255, 255, 255],  # channel4: white
        [255, 153, 25],   # channel5: warm
        None,             # channel6: rainbow (animated)
    ]

    def to_dict(self):
        return {"mode": self.mode, "rgb": self.rgb, "channel": self.channel}

    @staticmethod
    def from_dict(d):
        c = AnimColor()
        c.mode = d.get("mode", "rgb")
        c.rgb = d.get("rgb", [255, 0, 0])
        raw_ch = d.get("channel", "channel1")
        # Migrate legacy channel names from old saves
        _legacy = {"red": "channel1", "green": "channel2", "blue": "channel3",
                   "white": "channel4", "warm": "channel5", "rainbow": "channel6"}
        c.channel = _legacy.get(raw_ch, raw_ch)
        return c

    def resolve(self, t: float = 0.0) -> Tuple[float, float, float]:
        """Return (r,g,b) in 0-1 range."""
        if self.mode == "rgb":
            return self.rgb[0]/255, self.rgb[1]/255, self.rgb[2]/255
        try:
            idx = AnimColor.CHANNEL_NAMES.index(self.channel)
        except ValueError:
            idx = 0
        color_def = AnimColor.CHANNEL_COLORS[idx]
        if color_def is None:
            # Animated (rainbow) channel
            h = (t % 1.0)
            r, g, b = colorsys_hsv(h, 1.0, 1.0)
            return r, g, b
        return color_def[0]/255, color_def[1]/255, color_def[2]/255


def colorsys_hsv(h, s, v):
    i = int(h*6); f = h*6-i; p=v*(1-s); q=v*(1-f*s); t=v*(1-(1-f)*s)
    i%=6
    if i==0: return v,t,p
    if i==1: return q,v,p
    if i==2: return p,v,t
    if i==3: return p,q,v
    if i==4: return t,p,v
    return v,p,q


@dataclass
class AnimObject:
    """Base class for animation objects."""
    obj_id: str = ""
    name: str = "Object"
    shape: str = "sphere"   # sphere | plane | cone | spiral
    color: AnimColor = field(default_factory=AnimColor)
    visible: bool = True
    layer: int = 0          # Blend mode: objects share additive blending within the same layer;
                            # a higher layer value completely replaces all lower layers.
    # Position / orientation (normalised space)
    pos: List[float] = field(default_factory=lambda: [0.0, 0.0, 0.5])
    # Shape-specific params stored in a flat dict for easy serialisation
    params: Dict[str, float] = field(default_factory=dict)
    # Plane-specific auto-travel
    auto_travel: bool = False

    def get_influenced_leds(self, led_positions: np.ndarray, t: float = 0.0) -> np.ndarray:
        """Return array of brightness values [0,1] for each LED."""
        raise NotImplementedError

    def to_dict(self):
        return {
            "obj_id": self.obj_id,
            "name": self.name,
            "shape": self.shape,
            "color": self.color.to_dict(),
            "visible": self.visible,
            "layer": self.layer,
            "pos": self.pos,
            "params": self.params,
            "auto_travel": self.auto_travel,
        }

    @staticmethod
    def from_dict(d):
        shape = d.get("shape", "sphere")
        cls = {"sphere": SphereObject, "plane": PlaneObject,
               "cone": ConeObject, "spiral": SpiralObject}.get(shape, SphereObject)
        obj = cls()
        obj.obj_id = d.get("obj_id", "")
        obj.name = d.get("name", shape)
        obj.shape = shape
        obj.color = AnimColor.from_dict(d.get("color", {}))
        obj.visible = d.get("visible", True)
        obj.layer = d.get("layer", 0)
        obj.pos = d.get("pos", [0.0, 0.0, 0.5])
        obj.params = d.get("params", {})
        obj.auto_travel = d.get("auto_travel", False)
        # Migrate old saves: if plane has no yaw/pitch but has raw normals, derive angles
        if shape == "plane" and "yaw_deg" not in obj.params:
            nx = obj.params.get("normal_x", 0.0)
            ny = obj.params.get("normal_y", 0.0)
            nz = obj.params.get("normal_z", 1.0)
            yaw, pitch = PlaneObject.normal_to_angles(nx, ny, nz)
            obj.params["yaw_deg"] = yaw
            obj.params["pitch_deg"] = pitch
        return obj


@dataclass
class SphereObject(AnimObject):
    shape: str = "sphere"

    def __post_init__(self):
        self.params.setdefault("radius", 0.2)
        self.params.setdefault("falloff", 0.05)

    def get_influenced_leds(self, led_positions: np.ndarray, t=0.0) -> np.ndarray:
        p = np.array(self.pos)
        dists = np.linalg.norm(led_positions - p, axis=1)
        r = self.params["radius"]
        f = max(self.params["falloff"], 0.001)
        brightness = np.clip(1.0 - (dists - r) / f, 0.0, 1.0)
        brightness[dists <= r] = 1.0
        return brightness


@dataclass
class PlaneObject(AnimObject):
    shape: str = "plane"

    def __post_init__(self):
        self.params.setdefault("thickness", 0.05)
        self.params.setdefault("falloff", 0.03)
        # Rotation angles (degrees) — the primary way to set orientation
        self.params.setdefault("yaw_deg", 0.0)    # spin around Z axis
        self.params.setdefault("pitch_deg", 0.0)  # tilt from horizontal (0=horizontal plane, 90=vertical)
        # Internal normal vector (derived from angles; kept in sync automatically)
        self.params.setdefault("normal_x", 0.0)
        self.params.setdefault("normal_y", 0.0)
        self.params.setdefault("normal_z", 1.0)

    @staticmethod
    def angles_to_normal(yaw_deg: float, pitch_deg: float):
        """Convert yaw/pitch to unit normal. yaw=0,pitch=0 => horizontal plane (normal=+Z)."""
        y = math.radians(yaw_deg)
        p = math.radians(pitch_deg)
        nx = math.sin(p) * math.cos(y)
        ny = math.sin(p) * math.sin(y)
        nz = math.cos(p)
        return nx, ny, nz

    @staticmethod
    def normal_to_angles(nx: float, ny: float, nz: float):
        """Inverse: extract yaw/pitch degrees from a normal vector."""
        length = math.sqrt(nx*nx + ny*ny + nz*nz)
        if length < 1e-9:
            return 0.0, 0.0
        nx, ny, nz = nx/length, ny/length, nz/length
        pitch_deg = math.degrees(math.acos(max(-1.0, min(1.0, nz))))
        yaw_deg = math.degrees(math.atan2(ny, nx))
        return yaw_deg, pitch_deg

    def sync_normal_from_angles(self):
        """Recompute normal_x/y/z from yaw_deg/pitch_deg."""
        nx, ny, nz = PlaneObject.angles_to_normal(
            self.params.get("yaw_deg", 0.0), self.params.get("pitch_deg", 0.0))
        self.params["normal_x"] = nx
        self.params["normal_y"] = ny
        self.params["normal_z"] = nz

    def get_influenced_leds(self, led_positions: np.ndarray, t=0.0) -> np.ndarray:
        self.sync_normal_from_angles()
        p = np.array(self.pos, dtype=float)
        n = np.array([self.params["normal_x"],
                      self.params["normal_y"],
                      self.params["normal_z"]], dtype=float)
        nl = np.linalg.norm(n)
        if nl < 1e-6:
            n = np.array([0.0, 0.0, 1.0], dtype=float)
        else:
            n = n / nl
        # Signed distance from plane (extends in one direction only)
        signed = (led_positions - p) @ n
        thick = self.params["thickness"]
        # Only light up LEDs on -normal side and within thickness
        brightness = np.where((signed <= 0) & (-signed <= thick), 1.0, 0.0)
        return brightness


@dataclass
class ConeObject(AnimObject):
    shape: str = "cone"

    def __post_init__(self):
        self.params.setdefault("base_radius", 0.3)
        self.params.setdefault("height", 0.6)
        self.params.setdefault("falloff", 0.04)
        # Tip at pos, opens downward along -Z by default
        self.params.setdefault("dir_x", 0.0)
        self.params.setdefault("dir_y", 0.0)
        self.params.setdefault("dir_z", -1.0)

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
        # Projection along axis
        proj = vecs @ axis  # signed distance along cone axis
        # Radial distance from axis
        radial = np.sqrt(np.maximum(np.sum(vecs**2, axis=1) - proj**2, 0.0))
        # Expected radius at this height
        expected_r = np.where((proj >= 0) & (proj <= h), (proj / h) * br, -1.0)
        # Distance from cone surface
        dist_from_surface = np.where(expected_r >= 0, np.abs(radial - expected_r), 1e9)
        brightness = np.clip(1.0 - dist_from_surface / f, 0.0, 1.0)
        # Inside the cone
        inside = (proj >= 0) & (proj <= h) & (radial <= expected_r)
        brightness[inside] = 1.0
        return brightness


@dataclass
class SpiralObject(AnimObject):
    shape: str = "spiral"

    def __post_init__(self):
        self.params.setdefault("radius", 0.3)
        self.params.setdefault("height", 0.8)
        self.params.setdefault("turns", 3.0)
        self.params.setdefault("tube_radius", 0.05)
        self.params.setdefault("falloff", 0.03)
        self.params.setdefault("phase", 0.0)   # rotation offset in radians

    def get_influenced_leds(self, led_positions: np.ndarray, t=0.0) -> np.ndarray:
        p = np.array(self.pos)
        r = self.params["radius"]
        h = self.params["height"]
        turns = self.params["turns"]
        tube_r = self.params["tube_radius"]
        f = max(self.params["falloff"], 0.001)
        phase = self.params["phase"]

        # Sample spiral path at many points and find closest
        n_samples = 200
        ts = np.linspace(0, 1, n_samples)
        theta = ts * turns * 2 * math.pi + phase
        sp_x = p[0] + r * np.cos(theta)
        sp_y = p[1] + r * np.sin(theta)
        sp_z = p[2] + ts * h
        spiral_pts = np.stack([sp_x, sp_y, sp_z], axis=1)  # (n_samples, 3)

        # For each LED, find distance to nearest spiral point
        led_n = led_positions.shape[0]
        dists = np.min(
            np.linalg.norm(led_positions[:, None, :] - spiral_pts[None, :, :], axis=2),
            axis=1
        )
        brightness = np.clip(1.0 - (dists - tube_r) / f, 0.0, 1.0)
        brightness[dists <= tube_r] = 1.0
        return brightness


# ──────────────────────────────────────────────────────────────────────────────
# Keyframe & Animation Track
# ──────────────────────────────────────────────────────────────────────────────

@dataclass
class Keyframe:
    time: float            # seconds
    state: Dict            # snapshot of AnimObject.to_dict() (minus obj_id/name/shape)

    def to_dict(self):
        return {"time": self.time, "state": self.state}

    @staticmethod
    def from_dict(d):
        return Keyframe(time=d["time"], state=d["state"])


@dataclass
class Track:
    obj: AnimObject
    keyframes: List[Keyframe] = field(default_factory=list)

    def add_keyframe(self, t: float):
        state = {
            "pos": list(self.obj.pos),
            "params": dict(self.obj.params),
            "color": self.obj.color.to_dict(),
            "visible": self.obj.visible,
            "layer": self.obj.layer,
            "auto_travel": self.obj.auto_travel,
        }
        # Remove existing keyframe at same time
        self.keyframes = [k for k in self.keyframes if abs(k.time - t) > 1e-4]
        self.keyframes.append(Keyframe(time=t, state=state))
        self.keyframes.sort(key=lambda k: k.time)

    def interpolate(self, t: float):
        """Apply interpolated state to self.obj at time t."""
        if not self.keyframes:
            return
        if t <= self.keyframes[0].time:
            self._apply_state(self.keyframes[0].state)
            return
        if t >= self.keyframes[-1].time:
            self._apply_state(self.keyframes[-1].state)
            return
        # Find surrounding keyframes
        for i in range(len(self.keyframes)-1):
            k0, k1 = self.keyframes[i], self.keyframes[i+1]
            if k0.time <= t <= k1.time:
                alpha = (t - k0.time) / (k1.time - k0.time)
                self._interpolate_states(k0.state, k1.state, alpha)
                return

    def _interpolate_states(self, s0, s1, alpha):
        # Lerp position
        p0, p1 = s0["pos"], s1["pos"]
        self.obj.pos = [p0[i] + alpha*(p1[i]-p0[i]) for i in range(3)]
        # Lerp params
        params = {}
        keys = set(s0["params"]).union(s1["params"])
        for k in keys:
            v0 = s0["params"].get(k, 0.0)
            v1 = s1["params"].get(k, v0)
            params[k] = v0 + alpha*(v1-v0)
        self.obj.params = params
        # Color (snap at midpoint)
        self.obj.color = AnimColor.from_dict(s0["color"] if alpha < 0.5 else s1["color"])
        self.obj.visible = s0["visible"] if alpha < 0.5 else s1["visible"]
        self.obj.layer = s0.get("layer", 0) if alpha < 0.5 else s1.get("layer", 0)
        self.obj.auto_travel = s0.get("auto_travel", False) if alpha < 0.5 else s1.get("auto_travel", False)

    def _apply_state(self, s):
        self.obj.pos = list(s["pos"])
        self.obj.params = dict(s["params"])
        self.obj.color = AnimColor.from_dict(s["color"])
        self.obj.visible = s["visible"]
        self.obj.layer = s.get("layer", 0)
        self.obj.auto_travel = s.get("auto_travel", False)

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
    duration: float = 5.0    # seconds
    fps: float = 30.0
    tracks: List[Track] = field(default_factory=list)

    def to_dict(self):
        return {
            "name": self.name,
            "duration": self.duration,
            "fps": self.fps,
            "tracks": [t.to_dict() for t in self.tracks],
        }

    @staticmethod
    def from_dict(d):
        a = Animation()
        a.name = d.get("name", "Animation")
        a.duration = d.get("duration", 5.0)
        a.fps = d.get("fps", 30.0)
        a.tracks = [Track.from_dict(t) for t in d.get("tracks", [])]
        return a

    def get_led_colors(self, t: float, led_positions: np.ndarray) -> np.ndarray:
        """Return (N,3) RGB array for all LEDs at time t.

        Objects are grouped by their `layer` value (integer).
        Within a layer, contributions are blended additively.
        Layers are composited in ascending order: each layer's result
        *replaces* all lower layers wherever the layer has any brightness,
        and is added on top of lower-layer colours elsewhere.
        A layer with no active (>0) pixels leaves lower layers unchanged.
        """
        n = len(led_positions)

        # Group tracks by layer, evaluate each layer's additive blend
        from collections import defaultdict
        layer_contributions: dict = defaultdict(lambda: np.zeros((n, 3)))
        layer_coverage: dict = defaultdict(lambda: np.zeros(n))   # max brightness across layer

        for track in self.tracks:
            track.interpolate(t)
            obj = track.obj
            if not obj.visible:
                continue
            brightness = obj.get_influenced_leds(led_positions, t / self.duration)
            rgb = np.array(obj.color.resolve(t / self.duration))
            contrib = brightness[:, None] * rgb[None, :]
            lyr = obj.layer
            layer_contributions[lyr] += contrib
            layer_coverage[lyr] = np.maximum(layer_coverage[lyr], brightness)

        if not layer_contributions:
            return np.zeros((n, 3))

        # Composite layers in ascending order
        sorted_layers = sorted(layer_contributions.keys())
        composite = np.zeros((n, 3))
        for lyr in sorted_layers:
            lyr_colors = np.clip(layer_contributions[lyr], 0.0, 1.0)
            coverage = layer_coverage[lyr][:, None]  # (n,1) mask — how much this layer covers
            # Where this layer has presence: replace lower layers proportionally,
            # blend where it fades at the edges.
            composite = composite * (1.0 - coverage) + lyr_colors

        return np.clip(composite, 0.0, 1.0)


# ──────────────────────────────────────────────────────────────────────────────
# Main Application
# ──────────────────────────────────────────────────────────────────────────────

class TreeAnimatorApp:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("🎄 Christmas Tree LED Animation Editor")
        self.root.geometry("1400x900")
        self.root.configure(bg="#1a1a2e")

        # State
        self.leds_raw: List[Dict] = []
        self.leds_norm: List[Dict] = []
        self.led_positions: Optional[np.ndarray] = None
        self.transform: Dict = {}
        self.animation = Animation()
        self.selected_track_idx: Optional[int] = None
        self.current_time: float = 0.0
        self.is_playing: bool = False
        self.play_thread: Optional[threading.Thread] = None
        self.current_file: Optional[str] = None
        self._suppress_obj_change: bool = False

        # 3D view drag state
        self._drag_start = None
        self._azim = -60.0
        self._elev = 25.0
        self._zoom = 1.0

        self._build_ui()
        self._update_3d()

    # ── UI Construction ────────────────────────────────────────────────────────

    def _build_ui(self):
        style = ttk.Style()
        style.theme_use("clam")
        style.configure(".", background="#1a1a2e", foreground="#e0e0ff",
                        fieldbackground="#16213e", selectbackground="#0f3460",
                        selectforeground="white")
        style.configure("TFrame", background="#1a1a2e")
        style.configure("TLabel", background="#1a1a2e", foreground="#e0e0ff")
        style.configure("TButton", background="#0f3460", foreground="white",
                        borderwidth=0, focuscolor="none")
        style.map("TButton", background=[("active", "#e94560")])
        style.configure("TLabelframe", background="#1a1a2e", foreground="#53d8fb",
                        bordercolor="#0f3460")
        style.configure("TLabelframe.Label", background="#1a1a2e", foreground="#53d8fb")
        style.configure("TCombobox", fieldbackground="#16213e", background="#16213e",
                        foreground="white")
        style.configure("TScale", background="#1a1a2e", troughcolor="#16213e")
        style.configure("TCheckbutton", background="#1a1a2e", foreground="#e0e0ff")
        style.configure("Treeview", background="#16213e", foreground="#e0e0ff",
                        fieldbackground="#16213e", rowheight=24)
        style.configure("Treeview.Heading", background="#0f3460", foreground="#53d8fb")

        # ── Menu bar ──
        menubar = tk.Menu(self.root, bg="#0f3460", fg="white",
                          activebackground="#e94560", activeforeground="white")
        fm = tk.Menu(menubar, tearoff=0, bg="#16213e", fg="white")
        fm.add_command(label="New Animation", command=self._new_animation)
        fm.add_command(label="Open Animation…", command=self._open_animation)
        fm.add_command(label="Save Animation", command=self._save_animation)
        fm.add_command(label="Save Animation As…", command=self._save_animation_as)
        fm.add_separator()
        fm.add_command(label="Import LED Coordinates…", command=self._import_leds)
        fm.add_separator()
        fm.add_command(label="Quit", command=self.root.quit)
        menubar.add_cascade(label="File", menu=fm)
        self.root.config(menu=menubar)

        # ── Main layout: left panel | 3D view | right panel ──
        self.paned = ttk.PanedWindow(self.root, orient=tk.HORIZONTAL)
        self.paned.pack(fill=tk.BOTH, expand=True)

        # Left panel: tracks + timeline
        left = ttk.Frame(self.paned, width=320)
        left.pack_propagate(False)
        self.paned.add(left, weight=0)

        # Centre: 3D view
        centre = ttk.Frame(self.paned)
        self.paned.add(centre, weight=3)

        # Right panel: object properties
        right = ttk.Frame(self.paned, width=300)
        right.pack_propagate(False)
        self.paned.add(right, weight=0)

        self._build_left_panel(left)
        self._build_3d_view(centre)
        self._build_right_panel(right)

    # ── Left Panel ─────────────────────────────────────────────────────────────

    def _build_left_panel(self, parent):
        # Animation settings
        anim_frame = ttk.LabelFrame(parent, text="Animation", padding=6)
        anim_frame.pack(fill=tk.X, padx=6, pady=4)

        r = 0
        ttk.Label(anim_frame, text="Name:").grid(row=r, column=0, sticky="w")
        self.anim_name_var = tk.StringVar(value=self.animation.name)
        e = ttk.Entry(anim_frame, textvariable=self.anim_name_var, width=18)
        e.grid(row=r, column=1, padx=4)
        self.anim_name_var.trace_add("write", lambda *_: setattr(self.animation, "name", self.anim_name_var.get()))
        r += 1

        ttk.Label(anim_frame, text="Duration (s):").grid(row=r, column=0, sticky="w")
        self.duration_var = tk.DoubleVar(value=self.animation.duration)
        ttk.Spinbox(anim_frame, from_=0.5, to=120, increment=0.5,
                    textvariable=self.duration_var, width=8,
                    command=self._on_duration_change).grid(row=r, column=1, padx=4)
        self.duration_var.trace_add("write", lambda *_: self._on_duration_change())
        r += 1

        ttk.Label(anim_frame, text="FPS:").grid(row=r, column=0, sticky="w")
        self.fps_var = tk.DoubleVar(value=self.animation.fps)
        ttk.Combobox(anim_frame, textvariable=self.fps_var,
                     values=[10, 15, 24, 30, 60], width=6,
                     state="readonly").grid(row=r, column=1, padx=4)
        self.fps_var.trace_add("write", lambda *_: setattr(self.animation, "fps", self.fps_var.get()))

        # Track list
        tracks_frame = ttk.LabelFrame(parent, text="Animation Objects", padding=6)
        tracks_frame.pack(fill=tk.BOTH, expand=True, padx=6, pady=4)

        btn_row = ttk.Frame(tracks_frame)
        btn_row.pack(fill=tk.X, pady=(0,4))
        ttk.Button(btn_row, text="+ Sphere",  command=lambda: self._add_object("sphere")).pack(side=tk.LEFT, padx=2)
        ttk.Button(btn_row, text="+ Plane",   command=lambda: self._add_object("plane")).pack(side=tk.LEFT, padx=2)
        ttk.Button(btn_row, text="+ Cone",    command=lambda: self._add_object("cone")).pack(side=tk.LEFT, padx=2)
        ttk.Button(btn_row, text="+ Spiral",  command=lambda: self._add_object("spiral")).pack(side=tk.LEFT, padx=2)

        self.track_listbox = tk.Listbox(tracks_frame, bg="#16213e", fg="#e0e0ff",
                                         selectbackground="#0f3460", selectforeground="#ffffff",
                                         activestyle="none", exportselection=False,
                                         height=8)
        self.track_listbox.pack(fill=tk.BOTH, expand=True)
        self.track_listbox.bind("<<ListboxSelect>>", self._on_track_select)

        btn_row2 = ttk.Frame(tracks_frame)
        btn_row2.pack(fill=tk.X, pady=(4,0))
        ttk.Button(btn_row2, text="Delete Selected", command=self._delete_selected_track).pack(side=tk.LEFT, padx=2)
        ttk.Button(btn_row2, text="Duplicate", command=self._duplicate_track).pack(side=tk.LEFT, padx=2)

        # Timeline + playback
        timeline_frame = ttk.LabelFrame(parent, text="Timeline", padding=6)
        timeline_frame.pack(fill=tk.X, padx=6, pady=4)

        # Playback controls
        ctrl = ttk.Frame(timeline_frame)
        ctrl.pack(fill=tk.X)
        self.play_btn = ttk.Button(ctrl, text="▶ Play", command=self._toggle_play, width=9)
        self.play_btn.pack(side=tk.LEFT, padx=2)
        ttk.Button(ctrl, text="⏮ Reset", command=self._reset_playback, width=8).pack(side=tk.LEFT, padx=2)
        ttk.Button(ctrl, text="⌨ Add KF", command=self._add_keyframe, width=8).pack(side=tk.LEFT, padx=2)

        # Time slider
        self.time_var = tk.DoubleVar(value=0.0)
        self.time_slider = ttk.Scale(timeline_frame, from_=0, to=self.animation.duration,
                                      variable=self.time_var, orient=tk.HORIZONTAL,
                                      command=self._on_time_slider)
        self.time_slider.pack(fill=tk.X, pady=4)

        self.time_label = ttk.Label(timeline_frame, text="0.00 s")
        self.time_label.pack()

        # Keyframe list for selected track
        kf_frame = ttk.LabelFrame(parent, text="Keyframes (selected object)", padding=4)
        kf_frame.pack(fill=tk.BOTH, expand=True, padx=6, pady=4)

        self.kf_listbox = tk.Listbox(kf_frame, bg="#16213e", fg="#e0e0ff",
                                      selectbackground="#0f3460", activestyle="none", height=6)
        self.kf_listbox.pack(fill=tk.BOTH, expand=True)
        self.kf_listbox.bind("<<ListboxSelect>>", self._on_kf_select)
        ttk.Button(kf_frame, text="Delete Keyframe", command=self._delete_keyframe).pack(pady=2)

    # ── 3D View ────────────────────────────────────────────────────────────────

    def _build_3d_view(self, parent):
        top_bar = ttk.Frame(parent)
        top_bar.pack(fill=tk.X)
        ttk.Label(top_bar, text="3D Preview", foreground="#53d8fb",
                  font=("Helvetica", 11, "bold")).pack(side=tk.LEFT, padx=8, pady=4)
        ttk.Button(top_bar, text="Import LEDs…", command=self._import_leds).pack(side=tk.LEFT, padx=4)
        ttk.Button(top_bar, text="Reset View", command=self._reset_view).pack(side=tk.LEFT, padx=4)

        self.fig = Figure(figsize=(6, 5), facecolor="#404050")
        self.ax = self.fig.add_subplot(111, projection="3d")
        self.ax.set_facecolor("#404050")
        self.ax.tick_params(colors="#d0d0e0")
        for pane in [self.ax.xaxis.pane, self.ax.yaxis.pane, self.ax.zaxis.pane]:
            pane.fill = False
            pane.set_edgecolor("#222244")

        self.canvas = FigureCanvasTkAgg(self.fig, master=parent)
        self.canvas.get_tk_widget().pack(fill=tk.BOTH, expand=True)

        # Mouse bindings for rotation / pan / zoom
        self.canvas.mpl_connect("button_press_event", self._on_3d_press)
        self.canvas.mpl_connect("button_release_event", self._on_3d_release)
        self.canvas.mpl_connect("motion_notify_event", self._on_3d_drag)
        self.canvas.mpl_connect("scroll_event", self._on_3d_scroll)

    def _reset_view(self):
        self._azim = -60.0
        self._elev = 25.0
        self._zoom = 1.0
        self.ax.view_init(elev=self._elev, azim=self._azim)
        self._update_3d()

    def _on_3d_press(self, event):
        if event.inaxes == self.ax:
            self._drag_start = (event.x, event.y, event.button)

    def _on_3d_release(self, event):
        self._drag_start = None

    def _on_3d_drag(self, event):
        if self._drag_start is None or event.inaxes != self.ax:
            return
        sx, sy, btn = self._drag_start
        dx, dy = event.x - sx, event.y - sy
        if btn == 1:  # left: rotate
            self._azim -= dx * 0.4
            self._elev = max(-90, min(90, self._elev + dy * 0.4))
            self.ax.view_init(elev=self._elev, azim=self._azim)
            self._drag_start = (event.x, event.y, btn)
            self.canvas.draw_idle()
        elif btn == 3:  # right: pan (limited in mpl 3d)
            self._drag_start = (event.x, event.y, btn)

    def _on_3d_scroll(self, event):
        factor = 0.9 if event.button == "up" else 1.1
        self._zoom *= factor
        self.ax.set_box_aspect(None)
        lim = 1.5 * self._zoom
        self.ax.set_xlim(-lim, lim)
        self.ax.set_ylim(-lim, lim)
        self.ax.set_zlim(0, lim * 2)
        self.canvas.draw_idle()

    def _update_3d(self, t: Optional[float] = None):
        if t is None:
            t = self.current_time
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

        if self.led_positions is None or len(self.led_positions) == 0:
            # Draw placeholder text
            self.ax.text(0, 0, 1, "Import LED coordinates\nto see your tree",
                         color="#555577", ha="center", va="center", fontsize=9)
            self.canvas.draw_idle()
            return

        lp = self.led_positions
        colors = self.animation.get_led_colors(t, lp)
        # Off LEDs: dim grey
        off = np.all(colors < 0.02, axis=1)
        on = ~off

        if np.any(off):
            self.ax.scatter(lp[off, 0], lp[off, 1], lp[off, 2],
                            c=[[0.06, 0.06, 0.1]], s=4, alpha=0.4, depthshade=False)
        if np.any(on):
            self.ax.scatter(lp[on, 0], lp[on, 1], lp[on, 2],
                            c=colors[on], s=18, alpha=0.95, depthshade=False)

        # Draw selected object wireframe
        if self.selected_track_idx is not None and self.selected_track_idx < len(self.animation.tracks):
            track = self.animation.tracks[self.selected_track_idx]
            track.interpolate(t)
            self._draw_object_wireframe(track.obj)

        self.canvas.draw_idle()

    def _draw_object_wireframe(self, obj: AnimObject):
        """Draw a visual helper for the selected animation object."""
        color = "#53d8fb"
        alpha = 0.5
        if obj.shape == "sphere":
            r = obj.params.get("radius", 0.2)
            cx, cy, cz = obj.pos
            u = np.linspace(0, 2*math.pi, 30)
            v = np.linspace(0, math.pi, 15)
            # Just draw 3 circles
            for plane in range(3):
                theta = np.linspace(0, 2*math.pi, 60)
                if plane == 0:
                    xs = cx + r*np.cos(theta); ys = cy + r*np.sin(theta); zs = np.full(60, cz)
                elif plane == 1:
                    xs = cx + r*np.cos(theta); ys = np.full(60, cy); zs = cz + r*np.sin(theta)
                else:
                    xs = np.full(60, cx); ys = cy + r*np.cos(theta); zs = cz + r*np.sin(theta)
                self.ax.plot(xs, ys, zs, color=color, alpha=alpha, linewidth=0.8)

        elif obj.shape == "plane":
            # Draw a rectangle representing the plane
            obj.sync_normal_from_angles()
            n = np.array([obj.params.get("normal_x",0), obj.params.get("normal_y",0), obj.params.get("normal_z",1)], dtype=float)
            norm_n = np.linalg.norm(n)
            if norm_n < 1e-9:
                n = np.array([0.0, 0.0, 1.0], dtype=float)
            else:
                n = n / norm_n
            # Find two perpendicular vectors
            ref = np.array([1.0,0.0,0.0]) if abs(n[0]) < 0.9 else np.array([0.0,1.0,0.0])
            u = np.cross(n, ref); u /= np.linalg.norm(u)+1e-9
            v = np.cross(n, u)
            cx, cy, cz = obj.pos
            s = 0.5
            corners = [np.array([cx,cy,cz]) + s*( u+v),
                       np.array([cx,cy,cz]) + s*(-u+v),
                       np.array([cx,cy,cz]) + s*(-u-v),
                       np.array([cx,cy,cz]) + s*( u-v),
                       np.array([cx,cy,cz]) + s*( u+v)]
            c = np.array(corners)
            self.ax.plot(c[:,0], c[:,1], c[:,2], color=color, alpha=alpha, linewidth=1)
            # Draw normal arrow
            self.ax.quiver(cx, cy, cz, n[0]*0.3, n[1]*0.3, n[2]*0.3,
                           color="#e94560", alpha=0.7, arrow_length_ratio=0.3)
            # Draw yaw arc (in XY plane at plane centre)
            yaw_d = obj.params.get("yaw_deg", 0.0)
            yaw_arc = np.linspace(0, math.radians(yaw_d), 20)
            arc_r = 0.18
            self.ax.plot(cx + arc_r*np.cos(yaw_arc), cy + arc_r*np.sin(yaw_arc),
                         np.full(20, cz), color="#ffcc44", alpha=0.6, linewidth=1.0)
            # Draw pitch arc (in the plane defined by yaw direction and Z)
            pitch_d = obj.params.get("pitch_deg", 0.0)
            pitch_arc = np.linspace(0, math.radians(pitch_d), 20)
            yaw_r = math.radians(yaw_d)
            ux, uy = math.cos(yaw_r), math.sin(yaw_r)
            self.ax.plot(cx + arc_r*np.sin(pitch_arc)*ux,
                         cy + arc_r*np.sin(pitch_arc)*uy,
                         cz + arc_r*np.cos(pitch_arc),
                         color="#44ffcc", alpha=0.6, linewidth=1.0)

        elif obj.shape == "cone":
            cx, cy, cz = obj.pos
            h = obj.params.get("height", 0.6)
            br = obj.params.get("base_radius", 0.3)
            axis = np.array([obj.params.get("dir_x",0), obj.params.get("dir_y",0), obj.params.get("dir_z",-1)], dtype=float)
            axis /= np.linalg.norm(axis)+1e-9
            # Base circle
            ref = np.array([1,0,0]) if abs(axis[0]) < 0.9 else np.array([0,1,0])
            u = np.cross(axis, ref); u /= np.linalg.norm(u)+1e-9
            v = np.cross(axis, u)
            theta = np.linspace(0, 2*math.pi, 40)
            base_c = np.array([cx,cy,cz]) + h*axis
            bx = base_c[0] + br*(np.cos(theta)*u[0] + np.sin(theta)*v[0])
            by = base_c[1] + br*(np.cos(theta)*u[1] + np.sin(theta)*v[1])
            bz = base_c[2] + br*(np.cos(theta)*u[2] + np.sin(theta)*v[2])
            self.ax.plot(bx, by, bz, color=color, alpha=alpha, linewidth=0.8)
            # Lines from tip to base
            for ang in np.linspace(0, 2*math.pi, 8, endpoint=False):
                ex = base_c[0] + br*(math.cos(ang)*u[0] + math.sin(ang)*v[0])
                ey = base_c[1] + br*(math.cos(ang)*u[1] + math.sin(ang)*v[1])
                ez = base_c[2] + br*(math.cos(ang)*u[2] + math.sin(ang)*v[2])
                self.ax.plot([cx, ex], [cy, ey], [cz, ez], color=color, alpha=alpha*0.6, linewidth=0.6)

        elif obj.shape == "spiral":
            cx, cy, cz = obj.pos
            r = obj.params.get("radius", 0.3)
            h = obj.params.get("height", 0.8)
            turns = obj.params.get("turns", 3.0)
            phase = obj.params.get("phase", 0.0)
            ts = np.linspace(0, 1, 200)
            theta = ts * turns * 2 * math.pi + phase
            sx = cx + r * np.cos(theta)
            sy = cy + r * np.sin(theta)
            sz = cz + ts * h
            self.ax.plot(sx, sy, sz, color=color, alpha=0.7, linewidth=1.2)

    # ── Right Panel: Properties ────────────────────────────────────────────────

    def _build_right_panel(self, parent):
        ttk.Label(parent, text="Object Properties", foreground="#53d8fb",
                  font=("Helvetica", 11, "bold")).pack(pady=6)

        self.props_notebook = ttk.Notebook(parent)
        self.props_notebook.pack(fill=tk.BOTH, expand=True, padx=4)

        # ── General tab ──
        gen_tab = ttk.Frame(self.props_notebook)
        self.props_notebook.add(gen_tab, text="General")
        self._build_general_props(gen_tab)

        # ── Shape tab ──
        shape_tab = ttk.Frame(self.props_notebook)
        self.props_notebook.add(shape_tab, text="Shape")
        self._build_shape_props(shape_tab)

        # ── Color tab ──
        color_tab = ttk.Frame(self.props_notebook)
        self.props_notebook.add(color_tab, text="Color")
        self._build_color_props(color_tab)

        # ── Plane Travel tab ──
        travel_tab = ttk.Frame(self.props_notebook)
        self.props_notebook.add(travel_tab, text="Plane Travel")
        self._build_travel_props(travel_tab)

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

        # Display readouts
        self.pos_label = ttk.Label(f, text="(0.00, 0.00, 0.50)", foreground="#53d8fb")
        self.pos_label.grid(row=5, column=0, columnspan=2, pady=4)

        ttk.Button(f, text="Set Keyframe Here", command=self._add_keyframe).grid(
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
        self._rebuild_shape_widgets()

    def _rebuild_shape_widgets(self):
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
                  foreground="#53d8fb", font=("Helvetica", 10, "bold")).pack(pady=4)

        param_defs = {
            "sphere": [("radius", 0.01, 1.5, "Radius"),
                       ("falloff", 0.001, 0.5, "Falloff")],
            "plane":  [("thickness", 0.001, 1.5, "Thickness"),
                       ("falloff", 0.001, 0.3, "Falloff"),
                       ("yaw_deg", -360, 360, "Yaw (°)"),
                       ("pitch_deg", -360, 360, "Pitch (°)")],
            "cone":   [("base_radius", 0.01, 1.5, "Base Radius"),
                       ("height", 0.01, 2.0, "Height"),
                       ("falloff", 0.001, 0.3, "Falloff"),
                       ("dir_x", -1, 1, "Dir X"),
                       ("dir_y", -1, 1, "Dir Y"),
                       ("dir_z", -1, 1, "Dir Z")],
            "spiral": [("radius", 0.01, 1.5, "Radius"),
                       ("height", 0.01, 3.0, "Height"),
                       ("turns", 0.5, 20.0, "Turns"),
                       ("tube_radius", 0.001, 0.3, "Tube Radius"),
                       ("falloff", 0.001, 0.3, "Falloff"),
                       ("phase", 0, 6.28, "Phase (rad)")],
        }
        pf = ttk.Frame(self.shape_frame)
        pf.pack(fill=tk.X)
        for key, lo, hi, label in param_defs.get(shape, []):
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
        self._current_rgb = [255, 0, 0]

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

    def _build_travel_props(self, parent):
        f = ttk.Frame(parent, padding=8)
        f.pack(fill=tk.BOTH, expand=True)

        ttk.Label(f, text="Plane Sweep (via Keyframes)", foreground="#53d8fb",
                  font=("Helvetica", 10, "bold")).pack(pady=4)
        ttk.Label(f, text="Selects a Plane object and adds two\n"
                           "keyframes to drive it across the tree.\n"
                           "Uses the currently selected Plane track.",
                  foreground="#aaaacc", justify=tk.LEFT).pack()

        ttk.Label(f, text="Start time (s):").pack(anchor="w", pady=(8,0))
        self.travel_start_var = tk.DoubleVar(value=0.0)
        ttk.Spinbox(f, from_=0, to=120, increment=0.1, textvariable=self.travel_start_var,
                    width=8).pack(anchor="w")

        ttk.Label(f, text="Travel duration (s):").pack(anchor="w", pady=(6,0))
        self.travel_dur_var = tk.DoubleVar(value=2.0)
        ttk.Spinbox(f, from_=0.1, to=60, increment=0.1, textvariable=self.travel_dur_var,
                    width=8).pack(anchor="w")

        ttk.Label(f, text="Direction:").pack(anchor="w", pady=(6,0))
        self.travel_dir_var = tk.StringVar(value="bottom_to_top")
        ttk.Combobox(f, textvariable=self.travel_dir_var, width=18, state="readonly",
                     values=["bottom_to_top","top_to_bottom","random_xy",
                             "left_to_right","right_to_left",
                             "front_to_back","back_to_front"]).pack(anchor="w")

        ttk.Label(f, text="Thickness:").pack(anchor="w", pady=(6,0))
        self.travel_thick_var = tk.DoubleVar(value=0.08)
        ttk.Scale(f, from_=0.01, to=0.5, variable=self.travel_thick_var,
                  orient=tk.HORIZONTAL, length=140).pack(anchor="w")

        ttk.Button(f, text="Apply Sweep to Selected Plane",
                   command=self._add_plane_travel,
                   style="TButton").pack(pady=10)

        ttk.Label(f, text="ⓘ Adds/replaces two keyframes on the\n"
                           "selected Plane object track.",
                  foreground="#666688", font=("Helvetica", 8)).pack()

    # ── Event Handlers ─────────────────────────────────────────────────────────

    def _on_duration_change(self, *_):
        try:
            v = float(self.duration_var.get())
            self.animation.duration = v
            self.time_slider.configure(to=v)
        except (ValueError, tk.TclError):
            pass

    def _on_track_select(self, event):
        sel = self.track_listbox.curselection()
        if sel:
            self.selected_track_idx = sel[0]
            self._refresh_props()
            self._refresh_kf_list()
            self._update_3d()

    def _on_kf_select(self, event):
        sel = self.kf_listbox.curselection()
        if sel and self.selected_track_idx is not None:
            track = self.animation.tracks[self.selected_track_idx]
            kf = track.keyframes[sel[0]]
            self.current_time = kf.time
            self.time_var.set(kf.time)
            self._update_time_label()
            self._update_3d()

    def _on_time_slider(self, val):
        self.current_time = float(val)
        self._update_time_label()
        if not self.is_playing:
            self._update_3d()

    def _update_time_label(self):
        self.time_label.config(text=f"{self.current_time:.2f} s")

    def _on_obj_name_change(self, *_):
        obj = self._get_selected_obj()
        if obj:
            obj.name = self.obj_name_var.get()
            self._refresh_track_list()

    def _on_obj_layer_change(self, *_):
        if self._suppress_obj_change:
            return
        obj = self._get_selected_obj()
        if obj is None:
            return
        try:
            obj.layer = int(self.obj_layer_var.get())
        except (ValueError, tk.TclError):
            pass
        self._commit_current_keyframe_state()
        self._refresh_track_list()
        if not self.is_playing:
            self._update_3d()

    def _on_obj_change(self, *_):
        if self._suppress_obj_change:
            return
        obj = self._get_selected_obj()
        if obj is None:
            return
        obj.pos = [self.pos_x_var.get(), self.pos_y_var.get(), self.pos_z_var.get()]
        obj.visible = self.obj_visible_var.get()
        self.pos_label.config(text=f"({obj.pos[0]:.2f}, {obj.pos[1]:.2f}, {obj.pos[2]:.2f})")
        self._commit_current_keyframe_state()
        if not self.is_playing:
            self._update_3d()

    def _commit_current_keyframe_state(self):
        if self.selected_track_idx is None:
            return
        if self.selected_track_idx >= len(self.animation.tracks):
            return
        track = self.animation.tracks[self.selected_track_idx]
        for kf in track.keyframes:
            if abs(kf.time - self.current_time) < 1e-4:
                obj = track.obj
                kf.state = {
                    "pos": list(obj.pos),
                    "params": dict(obj.params),
                    "color": obj.color.to_dict(),
                    "visible": obj.visible,
                    "layer": obj.layer,
                    "auto_travel": obj.auto_travel,
                }
                return

    def _on_shape_param_change(self, key):
        if self._suppress_obj_change:
            return
        obj = self._get_selected_obj()
        if obj and key in self._shape_widgets:
            val = self._shape_widgets[key].get()
            obj.params[key] = val
            lbl = self._shape_widgets.get(f"{key}_label")
            if lbl:
                lbl.config(text=f"{val:.3f}")
            self._commit_current_keyframe_state()
        if not self.is_playing:
            self._update_3d()

    def _on_color_mode_change(self):
        if self._suppress_obj_change:
            return
        self._apply_color()

    def _pick_color(self):
        color = colorchooser.askcolor(
            color=f"#{self._current_rgb[0]:02x}{self._current_rgb[1]:02x}{self._current_rgb[2]:02x}",
            parent=self.root, title="Pick LED Color")
        if color and color[0]:
            r, g, b = [int(c) for c in color[0]]
            self._current_rgb = [r, g, b]
            hex_c = f"#{r:02x}{g:02x}{b:02x}"
            self.color_preview.config(bg=hex_c)
            self._apply_color()

    def _apply_color(self):
        if self._suppress_obj_change:
            return
        obj = self._get_selected_obj()
        if obj:
            obj.color.mode = self.color_mode_var.get()
            obj.color.rgb = list(self._current_rgb)
            obj.color.channel = self.channel_var.get()
            self._commit_current_keyframe_state()
        if not self.is_playing:
            self._update_3d()

    # ── Track Management ───────────────────────────────────────────────────────

    def _add_object(self, shape: str):
        cls = {"sphere": SphereObject, "plane": PlaneObject,
               "cone": ConeObject, "spiral": SpiralObject}[shape]
        obj = cls()
        obj.obj_id = f"{shape}_{len(self.animation.tracks)}"
        obj.name = f"{shape.title()} {len(self.animation.tracks)+1}"
        # Spawn at (0, 0, 1)
        obj.pos = [0.0, 0.0, 1.0]
        track = Track(obj=obj)
        # Add default keyframe at time 0
        track.add_keyframe(0.0)
        self.animation.tracks.append(track)
        self._refresh_track_list()
        self.selected_track_idx = len(self.animation.tracks) - 1
        self.track_listbox.selection_clear(0, tk.END)
        self.track_listbox.selection_set(self.selected_track_idx)
        self._refresh_props()
        self._rebuild_shape_widgets()
        self._refresh_kf_list()
        # Select the first keyframe automatically
        self.kf_listbox.selection_clear(0, tk.END)
        self.kf_listbox.selection_set(0)
        self._on_kf_select(None)
        self._update_3d()

    def _delete_selected_track(self):
        if self.selected_track_idx is None:
            return
        if messagebox.askyesno("Delete", "Delete this animation object?"):
            del self.animation.tracks[self.selected_track_idx]
            self.selected_track_idx = None
            self._refresh_track_list()
            self._refresh_kf_list()
            self._update_3d()

    def _duplicate_track(self):
        if self.selected_track_idx is None:
            return
        orig = self.animation.tracks[self.selected_track_idx]
        d = orig.to_dict()
        d["obj"]["obj_id"] += "_copy"
        d["obj"]["name"] += " (copy)"
        new_track = Track.from_dict(d)
        self.animation.tracks.append(new_track)
        self._refresh_track_list()

    def _refresh_track_list(self):
        current_sel = self.selected_track_idx
        self.track_listbox.delete(0, tk.END)
        icons = {"sphere": "◯", "plane": "▬", "cone": "△", "spiral": "〜"}
        for track in self.animation.tracks:
            icon = icons.get(track.obj.shape, "?")
            vis = " 👁" if track.obj.visible else " 🚫"
            lyr = f" [L{track.obj.layer}]"
            self.track_listbox.insert(tk.END, f"{icon} {track.obj.name}{lyr}{vis}")
        if current_sel is not None and 0 <= current_sel < len(self.animation.tracks):
            self.track_listbox.selection_set(current_sel)
            self.track_listbox.see(current_sel)

    # ── Keyframes ──────────────────────────────────────────────────────────────

    def _add_keyframe(self):
        if self.selected_track_idx is None:
            messagebox.showinfo("Add Keyframe", "Select an object first.")
            return
        # Push current UI state into object
        self._on_obj_change()
        track = self.animation.tracks[self.selected_track_idx]
        track.add_keyframe(self.current_time)
        self._refresh_kf_list()

    def _delete_keyframe(self):
        sel = self.kf_listbox.curselection()
        if not sel or self.selected_track_idx is None:
            return
        track = self.animation.tracks[self.selected_track_idx]
        del track.keyframes[sel[0]]
        self._refresh_kf_list()

    def _refresh_kf_list(self):
        self.kf_listbox.delete(0, tk.END)
        if self.selected_track_idx is None or self.selected_track_idx >= len(self.animation.tracks):
            return
        track = self.animation.tracks[self.selected_track_idx]
        for kf in track.keyframes:
            self.kf_listbox.insert(tk.END, f"  t={kf.time:.2f}s")

    # ── Properties refresh ─────────────────────────────────────────────────────

    def _refresh_props(self):
        obj = self._get_selected_obj()
        if obj is None:
            return
        self._suppress_obj_change = True
        try:
            self.obj_name_var.set(obj.name)
            self.obj_visible_var.set(obj.visible)
            self.pos_x_var.set(obj.pos[0])
            self.pos_y_var.set(obj.pos[1])
            self.pos_z_var.set(obj.pos[2])
            self.pos_label.config(text=f"({obj.pos[0]:.2f}, {obj.pos[1]:.2f}, {obj.pos[2]:.2f})")
            self.obj_layer_var.set(obj.layer)
            # Color
            self.color_mode_var.set(obj.color.mode)
            self._current_rgb = [int(c) for c in obj.color.rgb]
            r, g, b = self._current_rgb
            hex_c = f"#{r:02x}{g:02x}{b:02x}"
            self.color_preview.config(bg=hex_c)
            self.channel_var.set(obj.color.channel)
            self._rebuild_shape_widgets()
        finally:
            self._suppress_obj_change = False

    def _get_selected_obj(self) -> Optional[AnimObject]:
        if self.selected_track_idx is None:
            return None
        if self.selected_track_idx >= len(self.animation.tracks):
            return None
        return self.animation.tracks[self.selected_track_idx].obj

    # ── Plane Travel ───────────────────────────────────────────────────────────

    def _add_plane_travel(self):
        """Apply a sweep motion to the currently selected Plane object by setting two keyframes."""
        obj = self._get_selected_obj()
        if obj is None or obj.shape != "plane":
            messagebox.showwarning(
                "No Plane Selected",
                "Please select a Plane object track first.\n"
                "Add one with '+ Plane', then come back here.")
            return

        direction = self.travel_dir_var.get()
        margin = 1.6
        if direction == "bottom_to_top":
            start_pos = [0.0, 0.0, -0.1]; end_pos = [0.0, 0.0, 2.5]
            normal = [0.0, 0.0, 1.0]
        elif direction == "top_to_bottom":
            start_pos = [0.0, 0.0, 2.5]; end_pos = [0.0, 0.0, -0.1]
            normal = [0.0, 0.0, 1.0]
        elif direction == "left_to_right":
            start_pos = [-margin, 0.0, 1.0]; end_pos = [margin, 0.0, 1.0]
            normal = [1.0, 0.0, 0.0]
        elif direction == "right_to_left":
            start_pos = [margin, 0.0, 1.0]; end_pos = [-margin, 0.0, 1.0]
            normal = [1.0, 0.0, 0.0]
        elif direction == "front_to_back":
            start_pos = [0.0, -margin, 1.0]; end_pos = [0.0, margin, 1.0]
            normal = [0.0, 1.0, 0.0]
        elif direction == "back_to_front":
            start_pos = [0.0, margin, 1.0]; end_pos = [0.0, -margin, 1.0]
            normal = [0.0, 1.0, 0.0]
        else:  # random_xy
            angle = random.uniform(0, math.pi)
            nx, ny = math.cos(angle), math.sin(angle)
            start_pos = [-nx*margin, -ny*margin, 1.0]
            end_pos = [nx*margin, ny*margin, 1.0]
            normal = [nx, ny, 0.0]

        thickness = float(self.travel_thick_var.get())
        t_start = float(self.travel_start_var.get())
        t_end = t_start + float(self.travel_dur_var.get())

        track = self.animation.tracks[self.selected_track_idx]

        # Configure the plane's orientation (via angles) and thickness
        yaw, pitch = PlaneObject.normal_to_angles(*normal)
        obj.params["yaw_deg"] = yaw
        obj.params["pitch_deg"] = pitch
        obj.params["normal_x"] = normal[0]
        obj.params["normal_y"] = normal[1]
        obj.params["normal_z"] = normal[2]
        obj.params["thickness"] = thickness

        # Keyframe at start: plane at start_pos
        obj.pos = list(start_pos)
        track.add_keyframe(t_start)

        # Keyframe at end: plane at end_pos
        obj.pos = list(end_pos)
        track.add_keyframe(t_end)

        # Leave object at end_pos so UI reflects final state
        self._refresh_props()
        self._refresh_kf_list()
        self._update_3d()
        messagebox.showinfo(
            "Sweep Applied",
            f"Added keyframes at t={t_start:.2f}s and t={t_end:.2f}s\n"
            f"on '{obj.name}' for a {direction.replace('_', ' ')} sweep.")

    # ── Playback ───────────────────────────────────────────────────────────────

    def _toggle_play(self):
        if self.is_playing:
            self.is_playing = False
            self.play_btn.config(text="▶ Play")
        else:
            self.is_playing = True
            self.play_btn.config(text="⏸ Pause")
            self.play_thread = threading.Thread(target=self._play_loop, daemon=True)
            self.play_thread.start()

    def _play_loop(self):
        dt = 1.0 / max(self.animation.fps, 1)
        while self.is_playing:
            self.current_time += dt
            if self.current_time > self.animation.duration:
                self.current_time = 0.0
            self.time_var.set(self.current_time)
            self.root.after(0, self._update_time_label)
            self.root.after(0, lambda t=self.current_time: self._update_3d(t))
            time.sleep(dt)
        self.is_playing = False

    def _reset_playback(self):
        self.is_playing = False
        self.play_btn.config(text="▶ Play")
        self.current_time = 0.0
        self.time_var.set(0.0)
        self._update_time_label()
        self._update_3d()

    # ── File Operations ────────────────────────────────────────────────────────

    def _import_leds(self):
        path = filedialog.askopenfilename(
            title="Import LED Coordinates",
            filetypes=[("JSON files", "*.json"), ("All files", "*.*")])
        if not path:
            return
        try:
            with open(path) as f:
                raw = json.load(f)
            if isinstance(raw, dict) and "leds" in raw:
                leds = raw["leds"]
            elif isinstance(raw, list):
                leds = raw
            else:
                raise ValueError("Unexpected JSON format. Expected {leds: [...]} or [...]")
            self.leds_raw = leds
            self.leds_norm, self.transform = normalize_coords(leds)
            self.led_positions = np.array([[l["x"], l["y"], l["z"]] for l in self.leds_norm])
            messagebox.showinfo("LEDs Imported",
                                f"Imported {len(leds)} LEDs.\nCoordinates normalised to [-1,1] space.")
            self._update_3d()
        except Exception as e:
            messagebox.showerror("Import Error", str(e))

    def _new_animation(self):
        if messagebox.askyesno("New Animation", "Discard current animation and start fresh?"):
            self.animation = Animation()
            self.selected_track_idx = None
            self.current_time = 0.0
            self.current_file = None
            self.anim_name_var.set(self.animation.name)
            self.duration_var.set(self.animation.duration)
            self._refresh_track_list()
            self._refresh_kf_list()
            self._update_3d()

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
            self.current_file = path
            self.selected_track_idx = None
            self.current_time = 0.0
            self.anim_name_var.set(self.animation.name)
            self.duration_var.set(self.animation.duration)
            self.fps_var.set(self.animation.fps)
            self._refresh_track_list()
            self._refresh_kf_list()
            self._update_3d()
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
    # Auto-load the example file if it exists next to this script
    example_path = os.path.join(os.path.dirname(__file__), "corrected.json")
    if os.path.exists(example_path):
        try:
            with open(example_path) as f:
                raw = json.load(f)
            leds = raw["leds"] if isinstance(raw, dict) and "leds" in raw else raw
            app.leds_raw = leds
            app.leds_norm, app.transform = normalize_coords(leds)
            app.led_positions = np.array([[l["x"], l["y"], l["z"]] for l in app.leds_norm])
            app._update_3d()
        except Exception:
            pass
    root.mainloop()

if __name__ == "__main__":
    main()