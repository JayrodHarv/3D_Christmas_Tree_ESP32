#!/usr/bin/env python3
"""
tree_scanner.py

Workflow:
  1. Run script, camera in fixed position (front side)
  2. Script scans all LEDs automatically, camera shoots each one
  3. Script tells you to rotate tree 90 degrees clockwise
  4. Repeat for right, back, left sides
  5. Photos saved to organized folders for coordinate extraction

CRITICAL: Must scan in this specific order for proper triangulation:
  1. FRONT (facing tree)
  2. RIGHT (rotate tree 90° clockwise)
  3. BACK (rotate tree 180°)
  4. LEFT (rotate tree 270°)
"""

import requests
import time
import os
import sys
import argparse

# ── Camera backends ───────────────────────────────────────────────────────────
def setup_camera(backend, camera_index=0):
    """Initialize camera based on backend type."""
    if backend == "gphoto2":
        import subprocess
        result = subprocess.run(["gphoto2", "--auto-detect"],
                                capture_output=True, text=True)
        print(result.stdout)
        if "usb:" not in result.stdout:
            print("ERROR: No camera detected. Check USB connection.")
            sys.exit(1)
        print("Camera detected via gPhoto2")

    elif backend == "opencv":
        import cv2
        cap = cv2.VideoCapture(camera_index)
        if not cap.isOpened():
            print(f"ERROR: Could not open camera at index {camera_index}")
            sys.exit(1)
        # Warm up the camera — first few frames are often dark
        for _ in range(10):
            cap.read()
        print(f"Webcam ready (index {camera_index})")
        return cap

    elif backend == "manual":
        print("Manual mode — you will be prompted for each photo")

    return None

def capture_photo(filepath, backend, camera=None):
    """Take a photo and save it to filepath."""

    if backend == "gphoto2":
        import subprocess
        subprocess.run([
            "gphoto2",
            "--capture-image-and-download",
            f"--filename={filepath}",
            "--force-overwrite"
        ], capture_output=True)   # suppress gphoto2 output noise

    elif backend == "opencv":
        import cv2
        # Grab a few frames to flush the buffer — webcams buffer frames
        for _ in range(3):
            camera.read()
        ret, frame = camera.read()
        if ret:
            cv2.imwrite(filepath, frame)
        else:
            print(f"  WARNING: Failed to capture frame for {filepath}")

    elif backend == "manual":
        input(f"  Take photo, save as {filepath}, then press Enter...")

# ── ESP32 control ─────────────────────────────────────────────────────────────
def esp_request(esp_ip, path, params=None, retries=3):
    """Make HTTP request to ESP32."""
    for attempt in range(retries):
        try:
            r = requests.get(f"http://{esp_ip}{path}",
                             params=params, timeout=5)
            return r
        except requests.exceptions.RequestException as e:
            if attempt == retries - 1:
                print(f"  ERROR: ESP32 request failed: {e}")
                return None
            time.sleep(0.5)

def light_led(esp_ip, index):
    """Light a specific LED on the ESP32."""
    esp_request(esp_ip, "/scan/cmd", {"action": "goto", "index": index})

def scan_stop(esp_ip):
    """Stop scan mode on ESP32."""
    esp_request(esp_ip, "/scan/cmd", {"action": "stop"})

def scan_start(esp_ip):
    """Start scan mode on ESP32."""
    esp_request(esp_ip, "/scan/cmd", {"action": "start"})

# ── Main scan ─────────────────────────────────────────────────────────────────
def scan_side(side_name, side_order, esp_ip, num_leds, output_dir, 
              led_settle_ms, between_ms, backend, camera=None):
    """Scan all LEDs for one side of the tree.
    
    Args:
        side_name: "front", "right", "back", or "left"
        side_order: 0-3, position in scan sequence (used for numbering)
        esp_ip: ESP32 IP address
        num_leds: Total number of LEDs
        output_dir: Base output directory
        led_settle_ms: Milliseconds to wait for LED to settle
        between_ms: Milliseconds between photos
        backend: Camera backend ("gphoto2", "opencv", "manual")
        camera: Camera object (for opencv backend)
    """

    side_dir = os.path.join(output_dir, side_name)
    os.makedirs(side_dir, exist_ok=True)

    print(f"\n  Scanning {side_name.upper()} — {num_leds} LEDs")
    print(f"  Photos saving to: {side_dir}/")
    print(f"  Estimated time: ~{(num_leds * (led_settle_ms + between_ms)) // 1000}s\n")

    scan_start(esp_ip)
    time.sleep(0.3)

    for i in range(num_leds):
        # Light the LED
        light_led(esp_ip, i)
        time.sleep(led_settle_ms / 1000.0)

        # Take the photo
        filepath = os.path.join(side_dir, f"led_{i:04d}.jpg")
        capture_photo(filepath, backend, camera)
        time.sleep(between_ms / 1000.0)

        # Progress indicator
        pct = (i + 1) / num_leds * 100
        bar = '█' * int(pct / 5) + '░' * (20 - int(pct / 5))
        print(f"\r  [{bar}] {i+1}/{num_leds} ({pct:.0f}%)", end='', flush=True)

    print()  # newline after progress bar
    scan_stop(esp_ip)
    print(f"  {side_name.upper()} complete — {num_leds} photos saved")

def main():
    # ── Parse command line arguments ───────────────────────────────────────────
    parser = argparse.ArgumentParser(
        description="Scan 3D coordinates of Christmas tree LEDs using 4 camera angles",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
CRITICAL SCANNING ORDER:
  You MUST scan the tree in this specific order for proper triangulation:
  1. FRONT     (initial position, facing the tree)
  2. RIGHT     (rotate tree 90° clockwise)
  3. BACK      (rotate tree 180°)
  4. LEFT      (rotate tree 270° clockwise)

Examples:
  # Use defaults
  python tree_scanner.py
  
  # Custom settings
  python tree_scanner.py --esp-ip 192.168.1.100 --num-leds 300 --backend gphoto2
  
  # With all options
  python tree_scanner.py --esp-ip 192.168.4.1 --num-leds 550 \\
    --output scan_photos --backend opencv --led-settle 200 --between 75
        """
    )

    parser.add_argument("--esp-ip", default="192.168.4.1",
                        help="ESP32 IP address (default: 192.168.4.1)")
    parser.add_argument("--num-leds", type=int, default=550,
                        help="Total number of LEDs (default: 550)")
    parser.add_argument("--output", "-o", default="scan_photos",
                        help="Output directory for photos (default: scan_photos)")
    parser.add_argument("--backend", "-b", default="opencv",
                        choices=["gphoto2", "opencv", "manual"],
                        help="Camera backend (default: opencv)")
    parser.add_argument("--camera-index", type=int, default=0,
                        help="Camera index for opencv backend (default: 0)")
    parser.add_argument("--led-settle", type=int, default=150,
                        help="Milliseconds to wait for LED to settle (default: 150)")
    parser.add_argument("--between", type=int, default=50,
                        help="Milliseconds between photos (default: 50)")

    args = parser.parse_args()

    # ── Validation ─────────────────────────────────────────────────────────────
    if args.num_leds <= 0:
        print("ERROR: --num-leds must be positive")
        sys.exit(1)
    if args.led_settle < 0 or args.between < 0:
        print("ERROR: timing parameters cannot be negative")
        sys.exit(1)

    # ── Main execution ─────────────────────────────────────────────────────────
    print("=" * 60)
    print("  Christmas Tree LED Scanner")
    print("=" * 60)

    print(f"""
CONFIGURATION:
  ESP32 IP:        {args.esp_ip}
  LEDs:            {args.num_leds}
  Camera backend:  {args.backend}
  Output dir:      {args.output}
  LED settle:      {args.led_settle}ms
  Photo delay:     {args.between}ms
    """)

    # Check ESP32 is reachable
    print("Connecting to ESP32...")
    r = esp_request(args.esp_ip, "/status")
    if r is None:
        print("ERROR: Could not reach ESP32.")
        print(f"Make sure ESP32 is running and accessible at {args.esp_ip}")
        sys.exit(1)
    print(f"✓ ESP32 connected at {args.esp_ip}")

    # Setup camera
    print(f"Setting up camera ({args.backend})...")
    camera = setup_camera(args.backend, args.camera_index)
    print("✓ Camera ready\n")

    # Create output directory
    os.makedirs(args.output, exist_ok=True)

    # ── Scan order warning ─────────────────────────────────────────────────────
    print("=" * 60)
    print("  CRITICAL: SCANNING ORDER")
    print("=" * 60)
    print("""
You MUST scan the tree in this EXACT order:

  1. FRONT  — facing the tree (initial position)
  2. RIGHT  — rotate tree 90° clockwise
  3. BACK   — rotate tree 180° from start
  4. LEFT   — rotate tree 270° clockwise

Photos will be saved to:
  {}
  ├── front/     (initial position)
  ├── right/     (after 90° clockwise rotation)
  ├── back/      (after 180° rotation)
  └── left/      (after 270° clockwise rotation)

Each directory will contain {num_leds} LED photos.

DO NOT mix up the order or results will be incorrect!
    """.format(args.output, num_leds=args.num_leds))

    print("=" * 60)
    input("Position camera at FRONT of tree, then press Enter to begin...\n")

    # Define scan sequence: (side_name, side_order, rotation_instruction)
    scan_sequence = [
        ("front", 0, "initial position (facing tree)"),
        ("right", 1, "90° clockwise rotation"),
        ("back", 2, "180° rotation (opposite side)"),
        ("left", 3, "270° clockwise rotation"),
    ]

    for side_name, side_order, position_desc in scan_sequence:
        scan_side(side_name, side_order, args.esp_ip, args.num_leds,
                  args.output, args.led_settle, args.between, 
                  args.backend, camera)

        # Prompt for next rotation
        if side_order < 3:
            next_side = scan_sequence[side_order + 1][0].upper()
            next_desc = scan_sequence[side_order + 1][2]
            print(f"\n{'=' * 60}")
            print(f"  Next: {next_side} ({next_desc})")
            print(f"{'=' * 60}")
            input(f"  Rotate tree and press Enter when ready for {next_side}...\n")

    # Cleanup
    if args.backend == "opencv" and camera:
        import cv2
        camera.release()

    print(f"""
{'=' * 60}
  ✓ Scan complete!
{'=' * 60}

Scanned {args.num_leds * 4} total photos saved to {args.output}/
  
Folder structure:
  {args.output}/
  ├── front/  ... led_0000.jpg through led_{args.num_leds-1:04d}.jpg
  ├── right/  ... led_0000.jpg through led_{args.num_leds-1:04d}.jpg
  ├── back/   ... led_0000.jpg through led_{args.num_leds-1:04d}.jpg
  └── left/   ... led_0000.jpg through led_{args.num_leds-1:04d}.jpg

Next steps:
  1. Run coordinate_triangulator.py to extract 3D coordinates
  2. Run coordinate_corrector.py to fix any outliers
  3. Upload coords.json via web interface
{'=' * 60}
    """)

if __name__ == "__main__":
    main()