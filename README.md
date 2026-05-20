# 3D Christmas Tree Animator (ESP32)

## PROJECT SUMMARY

This project enables an ESP32 to display 3D animations on individually addressable LEDs wrapped around a Christmas tree. Create custom animations using a Python GUI editor, scan your tree's 3D coordinates using computer vision, and control everything via web interface or IR remote.

## TABLE OF CONTENTS

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation & Setup](#installation--setup)
- [Quick Start](#quick-start)
- [Usage Guide](#usage-guide)
  - [Step 1: Scan Tree Coordinates](#step-1-scan-tree-coordinates)
  - [Step 2: Create Animations](#step-2-create-animations)
  - [Step 3: Build & Upload to ESP32](#step-3-build--upload-to-esp32)
  - [Step 4: Control via Web Interface](#step-4-control-via-web-interface)
- [Dependencies](#dependencies)

## FEATURES

- **[LED Control](#led-control)**: Display 3D animations on your tree with seamless animation switching
- **[Web Interface](#web-interface)**: Real-time control, LED coordinates & animation upload
- **[IR Remote Control](#ir-remote-control)**: Control animations with a standard IR remote
- **[Tree Scanning](#step-1-scan-tree-coordinates)**: Automatic 3D coordinate detection using OpenCV
- **[Animation Editor](#step-2-create-animations)**: Professional GUI for creating complex 3D animations with keyframes

## TECH STACK

- **Hardware**: ESP32, WS2812B/NeoPixel LEDs, IR Receiver
- **Firmware**: PlatformIO, C++ with FastLED library
- **Tools**: Python 3.8+, OpenCV, Tkinter, NumPy, Matplotlib
- **Web**: HTML5, CSS3, JavaScript (vanilla)

## INSTALLATION & SETUP

### Prerequisites

- Python 3.8 or higher
- Tkinter (usually included with Python)
- PlatformIO CLI or VSCode extension
- An ESP32 development board
- OpenCV-capable camera (for scanning) or manual coordinate input

### Python Dependencies

Install required Python packages:

```bash
pip install numpy matplotlib opencv-python scipy requests
```

### ESP32 Firmware Dependencies

PlatformIO automatically handles these, but the main dependencies are:
- **FastLED** (v3.6.0+) - LED control library

### Hardware Assembly

1. Connect WS2812B LED strip to ESP32 GPIO pin (default: GPIO 5)
2. Connect IR receiver to ESP32 IR pin (default: GPIO 35)
3. Power ESP32 from appropriate supply (usually USB or 5V supply)

## QUICK START

For the fastest setup with an existing LED coordinate file:

1. **Build and upload to ESP32**:
   ```bash
   cd src
   platformio run -e esp32dev --target upload
   ```

2. **Run the web interface**: Open `http://<ESP32_IP>:80` in your browser

3. **(Optional) Create animations**: Use the Tree Animator GUI
   ```bash
   python tree_animator.py
   ```

## USAGE GUIDE

### Step 1: Scan Tree Coordinates

If you're setting up a new tree, you need to map the 3D coordinates of all LEDs.

**Equipment needed:**
- Camera (gphoto2-compatible, or USB/OpenCV)
- Fixed camera position (scan from 4 sides)
- Measuring tape to determine camera distance

**Scanning workflow:**

```bash
# 1. Run the scanner - positions camera and lights each LED
python tree_scanner.py \
    --esp-ip 192.168.4.1 \
    --num-leds 550 \
    --output scan_photos \
    --backend opencv \
    --led-settle 200 \
    --between 75

# Follow the on-screen prompts:
# - Position camera at fixed distance (e.g., 1905mm)
# - Script will scan all LEDs from the front side
# - Rotate tree 90 degrees clockwise
# - Repeat for sides right, back, left
```

**Processing scanned photos:**

```bash
# 2. Triangulate 3D coordinates from photos
python coordinate_triangulator.py \
    --num_leds 550 \
    --camera_distance 1905 \
    --scan_dir scan_photos \
    --output coords.json \
    --display

# 3. Correct any outlier coordinates
python coordinate_corrector.py \
    --input coords.json \
    --output corrected.json \
    --max_distance 7 \
    --max_passes 5
```

**Result**: `coords.json` contains all LED coordinates in normalized -1..1 space

### Step 2: Create Animations

The **Tree Animator** is a professional 3D animation editor with keyframe support.

**Launching the editor:**

```bash
python tree_animator.py
```

**Basic workflow:**

1. **Import LED coordinates**: 
   - File → Import LED Coordinates…
   - Select your `coords.json` file

2. **Add animation objects**:
   - Click `+ Sphere`, `+ Plane`, `+ Cone`, or `+ Spiral`
   - Each creates an animation object with a keyframe at t=0s

3. **Position and configure**:
   - Adjust Position X/Y/Z sliders
   - Modify shape parameters (radius, height, etc.)
   - Choose color mode (RGB or Channel)

4. **Create keyframes**:
   - Move timeline slider to desired time
   - Modify object properties
   - Click "Set Keyframe Here" or press ⌨ Add KF
   - Objects interpolate smoothly between keyframes

5. **Layer objects**:
   - Use the Layer field to control blending
   - Same layer = additive blend
   - Higher layer = replaces lower layers

6. **Save animation**:
   - File → Save Animation As…
   - Generates `.json` file with animation definition

**Advanced features:**

- **Plane sweep**: Use the "Plane Travel" tab to automatically create sweeping plane animations
- **Timeline scrubbing**: Click anywhere on the timeline to preview
- **3D view controls**: 
  - Left-click + drag: rotate view
  - Right-click + drag: pan
  - Scroll wheel: zoom
- **Playback**: ▶ Play to preview in real-time

### Step 3: Build & Upload to ESP32

**Configure your setup:**

Edit `src/config.h`:
```cpp
#define LED_PIN 5              // GPIO pin for LED data
#define NUM_LEDS 550           // Total number of LEDs
#define IR_RECEIVER_PIN 35     // IR receiver GPIO
```

**Build and upload:**

```bash
cd src
platformio run -e esp32dev --target upload
```

**Monitor serial output:**

```bash
platformio device monitor -e esp32dev
```

Expected output should show WiFi connection and web server startup.

### Step 4: Control via Web Interface

**Access the web interface:**

1. Open browser to `http://<ESP32_IP>:80` (or local IP like `http://192.168.4.1`)
2. You'll see the control dashboard with:
   - **Status**: Current effect, brightness, animation countdown
   - **Power**: Toggle tree on/off
   - **Brightness**: Slider to adjust LED intensity (10-255)
   - **Effects**: Buttons for available animation effects
   - **Upload**: Upload LED coordinates and animation files
   - **Schedule**: Set automatic animation rotation

**Uploading new animations:**

1. Create animation in Tree Animator
2. Save as `.json`
3. Go to web interface → Upload section
4. Select animation file
5. Animation appears in effects list

### IR Remote Control

Standard IR remote commands:
- **Power button**: Toggle on/off
- **Channel +/-**: Cycle through animations
- **Volume +/-**: Increase/decrease brightness
- **Numbers 0-9**: Direct animation selection

(Specific IR codes can be configured in `src/ir/ir.h`)

## DEPENDENCIES

### Python (Host Tools)

| Package | Version | Purpose |
|---------|---------|---------|
| numpy | Latest | Numerical computations |
| matplotlib | 3.5+ | 3D visualization in animation editor |
| opencv-python | 4.5+ | Camera capture and image processing |
| scipy | 1.7+ | Scientific computing (triangulation) |
| requests | 2.25+ | HTTP requests to ESP32 |

Install all at once:
```bash
pip install numpy matplotlib opencv-python scipy requests
```

### ESP32 Firmware

| Library | Version | Purpose |
|---------|---------|---------|
| FastLED | 3.6.0+ | WS2812B LED control |
| Arduino Framework | Latest | Base framework |

These are automatically installed by PlatformIO.

### System Requirements

- **Minimum RAM**: 2GB (for scanning & triangulation)
- **Recommended RAM**: 4GB+
- **Storage**: 1GB free (for photos during scanning)
- **Python version**: 3.8 or higher
- **OS Support**: Linux, macOS, Windows 10+