#!/usr/bin/env python3
"""
triangulate_leds.py

Complete pipeline:
  1. For each of 4 sides, find the lit LED in every photo
  2. Triangulate 3D coordinates using least-squares ray intersection
  3. Auto-correct obvious outliers
  4. Normalize to -1..1 range
  5. Export coords.json for the ESP32

Coordinate convention (tree frame):
  X — horizontal width  (left/right)
  Y — horizontal depth  (front/back)
  Z — vertical height   (up)

All distances / thresholds are in MILLIMETRES.

Usage:
  python triangulate_leds.py \
      --num_leds 550 \
      --camera_distance_mm 1905 \
      --scan_dir scan_photos \
      --output coords.json \
      --display

  # With a real camera calibration file:
  python triangulate_leds.py \
      --num_leds 550 \
      --camera_distance_mm 1905 \
      --scan_dir scan_photos \
      --calib_file calib.json \
      --output coords.json

  calib.json format: {"K": [[fx,0,cx],[0,fy,cy],[0,0,1]], "distCoeffs": [k1,k2,p1,p2,k3]}

Dependencies:
  pip install opencv-python numpy scipy matplotlib
"""

import os
import sys
import json
import argparse
import math
import numpy as np
import cv2
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d import Axes3D

# ── Config ─────────────────────────────────────────────────────────────────────
IMAGE_WIDTH  = 1920
IMAGE_HEIGHT = 1080

# Horizontal crop padding (as a fraction of image width) to exclude the edges
# of the frame where the tree is unlikely to be. 600/1920 ≈ 0.3125.
CROP_PAD_FRACTION = 600 / 1920

# Gaussian blur kernel size at 1080p — scales with image height automatically
BLUR_BASE_KERNEL = 41

# Outlier correction
MAX_NEIGHBOR_DIST   = 200    # millimetres — flag & fix outliers whose strand-neighbour
                             # distance exceeds this threshold


# ── Camera intrinsics ──────────────────────────────────────────────────────────
def build_intrinsics(img_w, img_h, fov_deg=60.0):
    """
    Estimate a camera matrix K from a horizontal field-of-view angle.
    fx = (width/2) / tan(fov/2).  cy = height/2, cx = width/2.
    This is the same formula used in triangulate_from_pixels.py.
    """
    fx = (img_w / 2.0) / math.tan(math.radians(fov_deg / 2.0))
    K  = np.array([[fx,  0,  img_w / 2.0],
                   [ 0, fx,  img_h / 2.0],
                   [ 0,  0,  1.0        ]], dtype=np.float64)
    return K


# ── Rotation matrices ──────────────────────────────────────────────────────────
def R_z(angle_deg):
    """
    Rotation matrix about the Z axis.

    Z is the vertical (height) axis in our tree frame, so X and Y span the
    horizontal plane.  The camera orbits horizontally around the tree, which
    means it rotates about Z — not Y.  Using R_z ensures that after
    transforming rays into the tree frame the height component always lands
    in index 2 (Z) and the two width components land in indices 0 (X) and
    1 (Y).
    """
    th   = math.radians(angle_deg)
    c, s = math.cos(th), math.sin(th)
    return np.array([[ c, -s, 0],
                     [ s,  c, 0],
                     [ 0,  0, 1]], dtype=np.float64)

# Four views spaced 90° apart around the tree
VIEW_ANGLES = [0, 90, 180, 270]
ROTATIONS   = {a: R_z(a) for a in VIEW_ANGLES}


# ── Image loading ──────────────────────────────────────────────────────────────
def load_images_from_dir(directory, num_leds):
    """Load images sorted by filename, return list of BGR arrays."""
    extensions = ('.jpg', '.jpeg', '.png', '.bmp', '.tiff')
    files = sorted([
        f for f in os.listdir(directory)
        if os.path.splitext(f)[1].lower() in extensions
    ])

    if not files:
        print(f"ERROR: No images found in {directory}")
        sys.exit(1)

    if len(files) != num_leds:
        print(f"WARNING: Expected {num_leds} images in {directory}, "
              f"found {len(files)}")

    images = []
    for fname in files:
        path = os.path.join(directory, fname)
        img  = cv2.imread(path)
        if img is None:
            print(f"ERROR: Could not read {path}")
            sys.exit(1)
        images.append(img)

    print(f"  Loaded {len(images)} images from {directory}")
    return images


# ── LED detection ──────────────────────────────────────────────────────────────
def find_led_centroid(image, debug_name=None):
    """
    Find the brightest point in an image using a Gaussian blur + minMaxLoc
    strategy from christmas_lights_image_processing.py.

    Steps:
      1. Crop out the left/right margins (tree is in the centre column)
      2. Grayscale
      3. Gaussian blur to smooth out pixel noise (kernel scales with resolution)
      4. minMaxLoc to find the global brightness peak
      5. Convert crop-relative location back to full-image pixel coordinates

    Returns (u, v) in full-image pixel coordinates.
    """
    height, width = image.shape[:2]

    # Horizontal crop — mirrors christmas_lights_image_processing.py
    pad_x   = int(round(width * CROP_PAD_FRACTION))
    x_start = max(0, pad_x)
    x_end   = max(x_start + 1, width - pad_x)
    cropped = image[0:height, x_start:x_end]

    # Grayscale
    gray = cv2.cvtColor(cropped, cv2.COLOR_BGR2GRAY)

    # Gaussian blur — kernel size scales with image height
    scale = max(1.0, height / 1080)
    k     = int(round(BLUR_BASE_KERNEL * scale))
    if k % 2 == 0:
        k += 1
    blurred = cv2.GaussianBlur(gray, (k, k), 0)

    # Find brightest pixel in blurred image
    _, _, _, max_loc = cv2.minMaxLoc(blurred)

    # Convert from crop-relative to full-image coordinates
    u = float(max_loc[0] + x_start)
    v = float(max_loc[1])

    return u, v


def detect_all_leds(images, side_label, display=False):
    """
    Run find_led_centroid on every image for one camera side.
    Returns list of (u, v) pairs.
    """
    print(f"  Detecting LEDs — {side_label} ({len(images)} images)...")
    coords = []

    for i, img in enumerate(images):
        uv = find_led_centroid(img, debug_name=f"{side_label}/led_{i:04d}")
        coords.append(uv)

        pct = (i + 1) / len(images) * 100
        bar = '#' * int(pct / 2) + '-' * (50 - int(pct / 2))
        sys.stdout.write(f'\r    [{bar}] {pct:.0f}%')
        sys.stdout.flush()

    print()

    if display:
        _show_detections(images, coords, side_label)

    return coords


# ── Triangulation ──────────────────────────────────────────────────────────────
def undistort_and_normalize(pts_px, K, dist_coeffs):
    """
    Use cv2.undistortPoints to map raw pixel coords to normalised camera-frame
    rays, correcting for lens distortion in the process.
    This is the approach from triangulate_from_pixels.py and is more accurate
    than the manual (u-cx)/f formula used in the original triangulate_leds.py.
    """
    pts  = np.array(pts_px, dtype=np.float32).reshape(-1, 1, 2)
    norm = cv2.undistortPoints(pts, K, dist_coeffs, P=None)  # → normalised (x,y)
    return norm.reshape(-1, 2)


def camera_origin_in_tree_frame(R_view, camera_distance_mm):
    """
    The camera sits directly in front of the tree along the Y axis at
    (0, -camera_distance_mm, 0) in the tree frame for the 0° view.  For other
    views R_z rotates that position around the Z (height) axis.

    camera_distance_mm is in millimetres.
    """
    # In tree frame the 0° camera is at (0, -d, 0); R_z.T un-rotates for other views.
    camera_pos_0 = np.array([0.0, -camera_distance_mm, 0.0], dtype=np.float64)
    return R_view.T @ camera_pos_0


def triangulate_point(pixel_sets, camera_distance_mm, K, dist_coeffs):
    """
    Least-squares ray intersection across all four views.

    pixel_sets: [(u0,v0), (u90,v90), (u180,v180), (u270,v270)]

    For each view:
      - undistort + normalise the pixel → unit ray in camera frame
      - rotate ray into tree frame using R_z(angle).T
      - add to the least-squares system: minimise sum of squared distances
        from the 3D point to each ray

    This combines the correct rotation model from triangulate_from_pixels.py
    with the full least-squares solver used in both reference scripts.
    """
    norm_pts = undistort_and_normalize(pixel_sets, K, dist_coeffs)  # (4, 2)

    A = np.zeros((3, 3), dtype=np.float64)
    b = np.zeros(3,      dtype=np.float64)

    for i, angle in enumerate(VIEW_ANGLES):
        R = ROTATIONS[angle]

        # Normalised image coords: nx is horizontal (→X), ny is vertical (↓ in image).
        # Camera looks along +Y in tree frame for the 0° view, so the camera-frame
        # ray is (nx, 1, -ny): horizontal→X, forward→Y, up=−image_down→Z.
        nx, ny = norm_pts[i]
        ray_cam = np.array([nx, 1.0, -ny], dtype=np.float64)
        ray_cam /= np.linalg.norm(ray_cam)

        # Rotate ray into tree frame:  R_view.T rotates camera→tree
        ray_tree  = R.T @ ray_cam
        ray_tree /= np.linalg.norm(ray_tree)

        # Camera origin in tree frame
        C = camera_origin_in_tree_frame(R, camera_distance_mm)

        # Accumulate least-squares system
        d  = ray_tree.reshape(3, 1)
        P  = np.eye(3) - (d @ d.T)
        A += P
        b += P @ C

    try:
        X = np.linalg.solve(A, b)
    except np.linalg.LinAlgError:
        X = np.linalg.lstsq(A + 1e-8 * np.eye(3), b, rcond=None)[0]

    return X.tolist()


def compute_reprojection_error(X_tree, pixel_sets, camera_distance_mm, K, dist_coeffs):
    """
    For each view, project X_tree back to pixel space and measure the
    distance from the detected pixel.  Returns list of per-view errors and
    the mean.  Useful for diagnosing bad detections.
    """
    X     = np.array(X_tree, dtype=np.float64)
    errors = []

    for i, angle in enumerate(VIEW_ANGLES):
        R = ROTATIONS[angle]
        # Camera origin in tree frame for this view (mm)
        C = camera_origin_in_tree_frame(R, camera_distance_mm)

        # X in camera frame: translate then rotate into camera frame
        # Camera frame: x→right, y→down, z→forward (optical axis along +z)
        # Tree frame→camera frame is the inverse of camera→tree.
        # With Z-up tree frame and Y-forward camera for 0°:
        #   cam_x =  tree_x rotated
        #   cam_y = -tree_z  (image y is down, tree Z is up)
        #   cam_z =  tree_y  (optical axis is +Y in tree frame for 0°)
        X_rel = X - C                          # tree-frame offset from camera
        X_cam_tree = R @ X_rel                 # un-rotate to 0°-camera orientation
        # Re-map axes: (X_tree, Y_tree, Z_tree) → (cam_x, cam_z, -cam_y) convention
        X_cam = np.array([ X_cam_tree[0],
                          -X_cam_tree[2],
                           X_cam_tree[1]], dtype=np.float64)

        if abs(X_cam[2]) < 1e-9:
            errors.append(float('nan'))
            continue

        # Project with K
        uv_proj  = (K @ (X_cam / X_cam[2]))[:2]
        measured = np.array(pixel_sets[i], dtype=np.float64)
        errors.append(float(np.linalg.norm(uv_proj - measured)))

    mean_err = float(np.nanmean(errors)) if errors else float('nan')
    return errors, mean_err


def triangulate_all(c0, c90, c180, c270, camera_distance_mm, K, dist_coeffs,
                    report_reproj=True):
    """
    Triangulate all LEDs and optionally print reprojection error statistics.
    """
    assert len(c0) == len(c90) == len(c180) == len(c270), \
        "All four sides must have the same number of detections"

    n      = len(c0)
    points = []
    reproj = []

    print(f"\nTriangulating {n} points...")
    for i in range(n):
        pixels = [c0[i], c90[i], c180[i], c270[i]]
        pt     = triangulate_point(pixels, camera_distance_mm, K, dist_coeffs)
        points.append(pt)

        if report_reproj:
            _, mean_err = compute_reprojection_error(
                pt, pixels, camera_distance_mm, K, dist_coeffs)
            reproj.append(mean_err)

        pct = (i + 1) / n * 100
        bar = '#' * int(pct / 2) + '-' * (50 - int(pct / 2))
        sys.stdout.write(f'\r  [{bar}] {pct:.0f}%')
        sys.stdout.flush()

    print(' Done!')

    if report_reproj and reproj:
        valid = [e for e in reproj if not math.isnan(e)]
        if valid:
            print(f"  Reprojection error — mean: {np.mean(valid):.1f} px  "
                  f"max: {np.max(valid):.1f} px  "
                  f"p95: {np.percentile(valid, 95):.1f} px")

    return points


# ── Outlier correction ─────────────────────────────────────────────────────────
def correct_outliers(coords, max_dist=MAX_NEIGHBOR_DIST):
    """
    Iteratively flag points that are too far from both strand neighbours and
    replace them with the average of those neighbours.
    Mirrors the approach in coordinate_correction.py.
    """
    pts   = [np.array(p) for p in coords]
    n     = len(pts)
    total = 0

    for iteration in range(1, 11):   # cap at 10 passes
        bad = set()
        for i in range(1, n - 1):
            d_prev = np.linalg.norm(pts[i] - pts[i - 1])
            d_next = np.linalg.norm(pts[i] - pts[i + 1])
            if d_prev > max_dist or d_next > max_dist:
                bad.add(i)

        if not bad:
            break

        for i in sorted(bad):
            pts[i] = (pts[i - 1] + pts[i + 1]) / 2.0

        total += len(bad)
        print(f"  Outlier pass {iteration}: corrected {len(bad)} point(s)")

    if total == 0:
        print("  No outliers detected")
    else:
        print(f"  Total corrected: {total} point(s)")

    return [p.tolist() for p in pts]


# ── Normalization ──────────────────────────────────────────────────────────────
def normalize_coords(coords):
    """
    Normalize to -1..1 range, preserving aspect ratio.
    Centers X/Y on the tree axis; maps Z so bottom = -1, top = +1.
    """
def normalize_coords(coords):
    """
    Normalize to -1..1 range, preserving aspect ratio.
    Centers X and Y (horizontal widths) on the tree axis.
    Maps Z (height) so bottom = -1, top = +1.
    """
    pts = np.array(coords)

    # Centre the horizontal axes (X=left/right, Y=front/back)
    pts[:, 0] -= np.mean(pts[:, 0])
    pts[:, 1] -= np.mean(pts[:, 1])

    # Map Z (height) from [min, max] → [-1, +1]
    pts[:, 2] -= pts[:, 2].min()
    pts[:, 2]  = pts[:, 2] / pts[:, 2].max() * 2.0 - 1.0

    # Scale X and Y uniformly so the widest span fits in [-1, +1]
    max_xy = np.max(np.abs(pts[:, :2]))
    if max_xy > 0:
        pts[:, 0] /= max_xy
        pts[:, 1] /= max_xy

    return pts.tolist()


# ── Export ─────────────────────────────────────────────────────────────────────
def save_coords_json(coords, filename):
    """Save in the format expected by the ESP32 firmware."""
    data = {
        'leds': [
            {'id': i, 'x': round(p[0], 4),
                       'y': round(p[1], 4),
                       'z': round(p[2], 4)}
            for i, p in enumerate(coords)
        ]
    }
    if not filename.endswith('.json'):
        filename += '.json'
    with open(filename, 'w') as f:
        json.dump(data, f, indent=2)
    print(f"\nSaved {len(coords)} coordinates to {filename}")


# ── Visualization ──────────────────────────────────────────────────────────────
def plot_3d(coords, title='3D Coordinates'):
    pts = np.array(coords)

    fig = plt.figure(figsize=(10, 8))
    ax  = fig.add_subplot(111, projection='3d')
    ax.scatter(pts[:, 0], pts[:, 1], pts[:, 2],
               s=8, c='limegreen', marker='o', depthshade=True)

    for i in range(0, len(coords), max(1, len(coords) // 20)):
        ax.text(pts[i, 0], pts[i, 1], pts[i, 2], str(i), fontsize=6, color='white')

    ax.set_xlabel('X (width)'); ax.set_ylabel('Y (depth)'); ax.set_zlabel('Z (height)')
    ax.set_facecolor('#0a0a0a')
    fig.patch.set_facecolor('#1a1a1a')
    ax.set_title(title, color='white')
    ax.tick_params(colors='white')

    max_range = np.ptp(pts, axis=0).max() / 2
    mid       = pts.mean(axis=0)
    ax.set_xlim(mid[0] - max_range, mid[0] + max_range)
    ax.set_ylim(mid[1] - max_range, mid[1] + max_range)
    ax.set_zlim(mid[2] - max_range, mid[2] + max_range)
    ax.view_init(elev=20, azim=45)
    plt.tight_layout()
    plt.show()


def plot_detection_quality(all_coords, side_labels, img_w, img_h):
    fig, axes = plt.subplots(1, 4, figsize=(16, 4))
    for ax, coords, label in zip(axes, all_coords, side_labels):
        us = [p[0] for p in coords]
        vs = [p[1] for p in coords]
        ax.scatter(us, vs, s=4, c=range(len(us)), cmap='viridis')
        ax.set_xlim(0, img_w)
        ax.set_ylim(img_h, 0)
        ax.set_title(label)
        ax.set_aspect('equal')
        ax.set_xlabel('u (px)')
        ax.set_ylabel('v (px)')
    fig.suptitle('2D detections per side (color = LED index)')
    plt.tight_layout()
    plt.show()


def _show_detections(images, coords, label):
    n_show = min(16, len(images))
    step   = max(1, len(images) // n_show)
    fig, axes = plt.subplots(4, 4, figsize=(14, 10))
    fig.suptitle(f'LED detections — {label}', fontsize=12)
    for idx, ax in enumerate(axes.flat):
        i = idx * step
        if i >= len(images):
            ax.axis('off')
            continue
        rgb = cv2.cvtColor(images[i], cv2.COLOR_BGR2RGB)
        ax.imshow(rgb)
        ax.axis('off')
        ax.set_title(f'LED {i}', fontsize=8)
        if coords[i] is not None:
            u, v = coords[i]
            ax.plot(u, v, 'r+', markersize=10, markeredgewidth=2)
    plt.tight_layout()
    plt.show()


# ── CLI ────────────────────────────────────────────────────────────────────────
def parse_args():
    p = argparse.ArgumentParser(
        description='Christmas tree LED coordinate triangulation')
    p.add_argument('--num_leds',         type=int,   required=True,
                   help='Total number of LEDs on the tree')
    p.add_argument('--camera_distance_mm',  type=float, required=True,
                   help='Distance from camera to tree centre in millimetres')
    p.add_argument('--scan_dir',         required=True,
                   help='Root folder containing front/ right/ back/ left/ sub-folders')
    p.add_argument('--output',           default='coords.json')
    p.add_argument('--calib_file',       default=None,
                   help='Optional JSON camera calibration: '
                        '{"K": [[fx,0,cx],[0,fy,cy],[0,0,1]], '
                        '"distCoeffs": [k1,k2,p1,p2,k3]}')
    p.add_argument('--fov_deg',          type=float, default=60.0,
                   help='Approximate horizontal FOV in degrees — used only if '
                        '--calib_file is not provided (default: 60)')
    p.add_argument('--max_outlier_dist', type=float, default=MAX_NEIGHBOR_DIST,
                   help=f'Max distance (mm) between strand neighbours before a point '
                        f'is corrected (default: {MAX_NEIGHBOR_DIST} mm)')
    p.add_argument('--display',          action='store_true',
                   help='Show detection and 3D result plots')
    return p.parse_args()


def resolve_side_dirs(scan_dir):
    sides   = {name: os.path.join(scan_dir, name)
               for name in ('front', 'right', 'back', 'left')}
    missing = [name for name, path in sides.items() if not os.path.isdir(path)]
    if missing:
        print(f"ERROR: Could not find side folders in {scan_dir}:")
        for name in missing:
            print(f"  {sides[name]}")
        print(f"\nExpected: {scan_dir}/front/  right/  back/  left/")
        sys.exit(1)
    return sides['front'], sides['right'], sides['back'], sides['left']


# ── Main ───────────────────────────────────────────────────────────────────────
def main():
    args = parse_args()

    front_dir, right_dir, back_dir, left_dir = resolve_side_dirs(args.scan_dir)

    print("=" * 60)
    print("  Christmas Tree LED Coordinate Triangulation")
    print("=" * 60)
    print(f"  LEDs:             {args.num_leds}")
    print(f"  Camera distance:  {args.camera_distance_mm} mm")
    print(f"  Output:           {args.output}")

    # ── Load or estimate camera intrinsics ─────────────────────────────────────
    if args.calib_file:
        with open(args.calib_file) as f:
            calib = json.load(f)
        K            = np.array(calib['K'],                       dtype=np.float64)
        dist_coeffs  = np.array(calib.get('distCoeffs', [0]*5),   dtype=np.float64)
        img_w        = int(K[0, 2] * 2)
        img_h        = int(K[1, 2] * 2)
        print(f"  Calibration:      loaded from {args.calib_file}")
    else:
        img_w, img_h = IMAGE_WIDTH, IMAGE_HEIGHT
        K            = build_intrinsics(img_w, img_h, args.fov_deg)
        dist_coeffs  = np.zeros(5, dtype=np.float64)
        print(f"  Calibration:      estimated (FOV={args.fov_deg}°) — "
              f"provide --calib_file for best accuracy")

    print(f"  Image size:       {img_w}×{img_h}")
    print()

    # ── Step 1: Load images ────────────────────────────────────────────────────
    print("Loading images...")
    imgs_front = load_images_from_dir(front_dir, args.num_leds)
    imgs_right = load_images_from_dir(right_dir, args.num_leds)
    imgs_back  = load_images_from_dir(back_dir,  args.num_leds)
    imgs_left  = load_images_from_dir(left_dir,  args.num_leds)

    # ── Step 2: Detect LED pixel coordinates ──────────────────────────────────
    print("\nDetecting LEDs...")
    uv_front = detect_all_leds(imgs_front, 'front', display=args.display)
    uv_right = detect_all_leds(imgs_right, 'right', display=args.display)
    uv_back  = detect_all_leds(imgs_back,  'back',  display=args.display)
    uv_left  = detect_all_leds(imgs_left,  'left',  display=args.display)

    if args.display:
        plot_detection_quality(
            [uv_front, uv_right, uv_back, uv_left],
            ['Front', 'Right', 'Back', 'Left'],
            img_w, img_h)

    # ── Step 3: Triangulate ────────────────────────────────────────────────────
    coords = triangulate_all(
        uv_front, uv_right, uv_back, uv_left,
        args.camera_distance_mm, K, dist_coeffs)

    if args.display:
        plot_3d(coords, 'Raw triangulated coordinates')

    # ── Step 4: Correct outliers ───────────────────────────────────────────────
    print("\nCorrecting outliers...")
    coords = correct_outliers(coords, max_dist=args.max_outlier_dist)

    if args.display:
        plot_3d(coords, 'After outlier correction')

    # ── Step 5: Normalize ──────────────────────────────────────────────────────
    print("\nNormalizing to -1..1 range...")
    coords = normalize_coords(coords)

    if args.display:
        plot_3d(coords, 'Final normalized coordinates')

    # ── Step 6: Save ───────────────────────────────────────────────────────────
    save_coords_json(coords, args.output)

    print("\nDone! Upload coords.json via http://192.168.4.1")
    print("=" * 60)


if __name__ == '__main__':
    main()