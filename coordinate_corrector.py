"""
correct_leds.py
---------------
Detects and corrects outlier LED coordinates in a JSON file produced by
triangulate_leds.py.

Outlier detection: for each LED (except the first and last), checks the
distance to its previous and next neighbours in strand order. If either
distance exceeds --max_distance, the LED is flagged as an outlier.

Correction: outlier coordinates are replaced by the simple average of
their immediate previous and next neighbours in strand order. The process
runs iteratively (up to --max_passes) until no new outliers are found.

Usage:
    python correct_leds.py --input coords.json --output corrected.json

Optional flags:
    --max_distance    Max allowed distance (in same units as coords) between
                      adjacent LEDs in strand order (default: 7)
    --max_passes      Maximum correction iterations (default: 5)
    --dry_run         Report outliers but do not write corrected output
    --debug           Print per-LED distance statistics
"""

import argparse
import json
import sys
from pathlib import Path

import numpy as np


# ---------------------------------------------------------------------------
# Coordinate helpers
# ---------------------------------------------------------------------------

def coords_array(leds: list[dict]) -> np.ndarray:
    """Return an (N, 3) float array of [x, y, z] for each LED."""
    return np.array([[led["x"], led["y"], led["z"]] for led in leds], dtype=np.float64)


# ---------------------------------------------------------------------------
# Outlier detection  (sequential — mirrors coordinate_correction.py)
# ---------------------------------------------------------------------------

def detect_outliers(pts: np.ndarray, max_distance: float,
                    debug: bool = False) -> np.ndarray:
    """
    Return a boolean mask (length N) — True where the LED is an outlier.

    An LED at index i is an outlier when its distance to the previous LED
    (i-1) OR to the next LED (i+1) exceeds max_distance.
    The first and last LEDs are never flagged.
    """
    n = len(pts)
    outlier_mask = np.zeros(n, dtype=bool)

    for i in range(1, n - 1):
        d_prev = np.linalg.norm(pts[i] - pts[i - 1])
        d_next = np.linalg.norm(pts[i] - pts[i + 1])
        is_outlier = d_prev > max_distance or d_next > max_distance
        outlier_mask[i] = is_outlier

        if debug:
            flag = " ← OUTLIER" if is_outlier else ""
            print(f"    LED index {i:4d}: d_prev={d_prev:7.2f}  d_next={d_next:7.2f}{flag}")

    return outlier_mask


# ---------------------------------------------------------------------------
# Correction  (sequential average — mirrors coordinate_correction.py)
# ---------------------------------------------------------------------------

def correct_outliers(leds: list[dict], outlier_mask: np.ndarray,
                     pts: np.ndarray) -> list[dict]:
    """
    Replace each outlier's coordinates with the simple average of its
    immediate prev/next neighbours in strand order.

    Returns a new list of LED dicts (originals are not mutated).
    Note: uses the *original* pts for all replacements within a pass so
    that corrections don't cascade within a single pass.
    """
    corrected = [dict(led) for led in leds]  # shallow copies

    for i in np.where(outlier_mask)[0]:
        interp = (pts[i - 1] + pts[i + 1]) / 2.0
        corrected[i]["x"] = int(round(float(interp[0])))
        corrected[i]["y"] = int(round(float(interp[1])))
        corrected[i]["z"] = int(round(float(interp[2])))

    return corrected


# ---------------------------------------------------------------------------
# Main pipeline
# ---------------------------------------------------------------------------

def run(args: argparse.Namespace) -> None:
    input_path = Path(args.input)
    output_path = Path(args.output)

    # --- Load ---
    if not input_path.exists():
        print(f"Error: input file not found: {input_path}")
        sys.exit(1)

    with open(input_path) as f:
        data = json.load(f)

    leds: list[dict] = data.get("leds", [])
    if len(leds) < 3:
        print(f"Error: need at least 3 LEDs, found {len(leds)}.")
        sys.exit(1)

    print(f"Loaded {len(leds)} LEDs from {input_path}")
    print(f"Settings: max_distance={args.max_distance}  max_passes={args.max_passes}\n")

    total_corrected: set[int] = set()

    for pass_num in range(1, args.max_passes + 1):
        pts = coords_array(leds)
        outlier_mask = detect_outliers(pts, max_distance=args.max_distance,
                                       debug=args.debug)
        outlier_indices = np.where(outlier_mask)[0]

        if len(outlier_indices) == 0:
            print(f"Pass {pass_num}: no outliers detected — done.")
            break

        led_ids = [leds[i].get("id", i) for i in outlier_indices]
        print(f"Pass {pass_num}: {len(outlier_indices)} outlier(s) detected — "
              f"IDs: {led_ids}")

        if args.dry_run:
            print("  (dry-run: no changes made)")
            break

        leds = correct_outliers(leds, outlier_mask, pts)
        total_corrected.update(int(i) for i in outlier_indices)
    else:
        pts = coords_array(leds)
        remaining = detect_outliers(pts, max_distance=args.max_distance)
        if remaining.any():
            rem_ids = [leds[i].get("id", i) for i in np.where(remaining)[0]]
            print(f"\n[warn] {remaining.sum()} LED(s) still flagged after "
                  f"{args.max_passes} passes: {rem_ids}")
            print("  Consider raising --max_distance or raising --max_passes.")

    print(f"\nTotal LEDs corrected: {len(total_corrected)}")

    if args.dry_run:
        print("Dry-run mode — no output written.")
        return

    # Preserve any extra top-level keys (e.g. metadata) from the original file
    output_data = {**data, "leds": leds}

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w") as f:
        json.dump(output_data, f, indent=2)

    print(f"✓ Wrote corrected coordinates to {output_path}")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Detect and correct outlier LED coordinates via sequential-neighbour interpolation."
    )
    parser.add_argument(
        "--input", required=True,
        help="Input JSON file (output of triangulate_leds.py)."
    )
    parser.add_argument(
        "--output", default="corrected.json",
        help="Output JSON file path (default: corrected.json)."
    )
    parser.add_argument(
        "--max_distance", type=float, default=7.0,
        help="Maximum allowed distance between adjacent LEDs in strand order "
             "(default: 7). LEDs exceeding this gap to either neighbour are "
             "flagged as outliers."
    )
    parser.add_argument(
        "--max_passes", type=int, default=5,
        help="Maximum correction iterations (default: 5). Each pass re-evaluates "
             "distances after correcting the previous round of outliers."
    )
    parser.add_argument(
        "--dry_run", action="store_true",
        help="Detect and report outliers without writing a corrected file."
    )
    parser.add_argument(
        "--debug", action="store_true",
        help="Print per-LED sequential distance statistics."
    )
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    run(args)