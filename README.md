# 3D Christmas Tree Animator (ESP32)

## PROJECT SUMMARY

This project enables an ESP32 to display 3D animations on individually addressable LEDs wrapped around a Christmas tree. Create custom animations in the browser or the original Python editor, scan your tree's 3D coordinates using computer vision, and control everything via web interface or IR remote.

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
- **[Web Interface](#web-interface)**: Real-time control, LED coordinate upload and local animation editing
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

3. **Create animations offline**: Open `data/index.html` directly in a browser. No build, server, Python, or internet connection is needed for the Animator.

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

Open `data/index.html` locally, or choose **Animator** in the updated control page (`#animator`). The first visit loads a snapshot of `corrected.json` with `candy_cane_swirl.json`. Press **Space** to preview it. The original `python tree_animator.py` editor remains available.

1. Choose **New**, **Import JSON**, or a saved project in **Library**. You can also drop a project or LED map on the editor. **Import LEDs** changes the preview map only.
2. **Add object** creates a sphere, plane, cone or spiral. Select it in **Objects** or click a lit LED. Click the same LED again to cycle through overlapping objects, highest layer first. The checkmark, viewport label and highlighted timeline row identify the selection. Drag to orbit, right-drag to pan and scroll to zoom.
3. Click the timeline and change a property to create a key automatically. **Add key** captures the pose without changing it. Drag diamonds to retime them; dropping onto another key replaces it. Shift-scroll zooms; **Fit** resets zoom. Use **[** and **]** to jump between keys.
4. Choose RGB or one of six channels. Colors add within a layer; higher layers cover lower ones according to brightness. Use Ctrl+Z / Ctrl+Y for undo / redo.

#### Motion: build a random plane scan

Open **Animator → Library → Examples → Random Plane Scan**, select **Sweep**, then open **Motion**. Or add a plane and choose **Motion → Start with random sweep**. This is an ordinary editable plane, not the Plane background. Each pass picks a random 3D angle, direction and hue. Switch **Motion → Behaviors → Sweep** to **Random X / Y / Z** for axis-aligned passes. It travels for five seconds and fades for 0.8 seconds.

- Try restricting the axes to Z for a vertical scan. Change the period for a faster sweep or add a gap between passes. These times belong to the object, not the autoplay queue.
- Add dynamic properties to any shape. For example, vary a sphere’s radius with smooth noise and pulse its opacity with a sine wave. Remove a rule to reveal the original keyframed value.
- A fixed seed lets you scrub back to the same result. Select **Playback → New each start** for a different sequence on each playback in Controls or on the tree. The editor stays repeatable.
- Preview with **Import LEDs** or **Tree LEDs**. The animation saves rules, not LED positions or frames. Each physical tree still needs its own coordinate map and sufficient firmware LED capacity.

Use the web editor and matching firmware for motion projects. The older Python editor does not implement the rules. See [the example file](random_plane_scan.json) and [motion format](Tree_Animation_Format_Specification.md#motion).

#### Where work is saved

- **Save to computer** exports a portable `.json` file. Browsers with a secure file picker let you choose a path; Firefox and ordinary HTTP connections use the browser download settings. **Import JSON** opens it again. This works offline and does not change the tree slot being edited.
- Edits and imported preview coordinates stay in memory only. Save to the computer or tree before closing the page.
- **Save to tree** appears enabled on the updated tree web app. Select a tree entry, edit it, then choose **Update tree** to replace that file. No playback starts. Changing the project title does not rename its storage slot. **Save copy** can create a separate tree entry and switch to it, or export a renamed file. **Refresh** updates the list; **Revert** reopens the saved version. The editor prompts before discarding unsaved edits.
- Ctrl+S updates the open tree slot or saves to the computer for any other project. Ctrl+Shift+S opens Save copy with the computer selected. A stale revision or duplicate name is rejected rather than overwriting a different version.

Firmware serves `GET /animations`, `GET /animation?name=...`, and `PUT /animation?name=...&rev=...` (JSON body; `new` for creation, otherwise `X-Revision` from GET). The existing `/anim.json` is listed as `anim`; other files live in `/shows/`. Tree names use 1–32 ASCII letters, digits, internal spaces, `_` or `-`. Saves require free staging space and are limited to 128 KiB, independent of player limits. Only use a trusted network: like the controller, these endpoints have no per-user authentication. The older `/anim/upload` endpoint is **not** used by the library.

Rendering and editing run in the browser. No CDN or build is needed to edit offline. Test from the repository root with `node test/animator.js`; `test/library.cpp` also exercises filename and project validation against ArduinoJson.

### Step 3: Build & Upload to ESP32

**Back up LittleFS before updating the web files.** Flashing a whole filesystem image (`uploadfs`) replaces stored coordinates, the old `/anim.json`, and `/shows/`. A firmware-only upload does not install updated HTML/JS/CSS. Build both images from the repository root with `pio run -e esp32dev` and `pio run -e esp32dev -t buildfs`. Neither build command flashes hardware.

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
   - **Status**: Current animation, brightness, animation countdown
   - **Power**: Toggle tree on/off
   - **Brightness**: Slider to adjust LED intensity (10-255)
   - **Animations**: Play or shuffle saved projects
   - **Upload**: Upload LED coordinates
   - **Schedule**: Set automatic animation rotation

**Controls** groups power, transport, queue, timing, brightness and speed next to the preview. When connected these operate the tree and its approximate preview together. The preview renders locally, not from a live frame stream. Open **Setup** for coordinate uploads, camera scanning and the activity log.

**Controls → Animations** is one library. At boot the ESP32 creates missing Spiral, Rainbow, Spectrum, Twinkle, Wave, Plane, Solid and Random Color projects in `/shows/`. It never replaces an existing file with the same name. These are ordinary editable projects: choose one in Animator, add objects over its **Background**, then **Update tree** or **Save copy**. The offline library includes the eight originals and Candy Cane Swirl. A computer file joins the tree queue only after **Import JSON → Save to tree**.

Select an animation title to play it. Select the highlighted title again to restart it. **Pause** holds the current LED frame and autoplay countdown; **Resume** continues both. **Power** turns off the LEDs and preview, and starts the last selected animation from the beginning when switched back on. Previous goes back in the library. Next follows the queue. Selecting a title or skipping restarts the timer without disabling Autoplay. Power off ends Autoplay. **Refresh** picks up saves from other devices. Stop any active LED scan before playback. Upload coordinates for keyframed objects and spatial sweeps.

**Autoplay** loops each animation for the selected interval (1–3600 seconds, default 30), even after the browser closes when connected to the tree. Changing the interval restarts the countdown. **Shuffle** toggles between library order and a shuffled round without interrupting playback. **Next in queue** shows the upcoming title; unplayable files are skipped. Settings reset on restart. **Playback speed** (0.25×–2×) does not change this timer. Offline, Shuffle and speed affect the local preview only. Plane uses the reported sweep position, direction and color when connected; the preview is approximate between polls.


Playback routes: `GET /cmd?action=pause&value=1` (0 resumes), `GET /cmd?action=power` (toggle), `GET /cmd?action=shuffle&value=1`, `GET /cmd?action=autoplay&value=1` (0 disables either), `GET /cmd?action=interval&value=30`, `POST /animation/play?name=...`, `POST /animation/stop`; `GET /status` includes `powered`, `paused`, `position_seconds`, `animation` (empty when stopped), `next_animation`, `scheduler_running`, `shuffle`, `interval_seconds` and `time_remaining_ms`. The firmware supports 32 tracks and 64 keys per track, subject to available heap. Test the hardware-independent renderer against the editor with the commands in `test/playback.js`.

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