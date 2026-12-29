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
- **[Tree Scanning](#step-1-scan-tree-coordinates)**: Browser-based capture, photo import, 3D reconstruction and coordinate editing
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
2. Connect IR receiver to ESP32 IR pin (default: GPIO 15)
3. Power ESP32 from appropriate supply (usually USB or 5V supply)

## QUICK START

For the fastest setup with an existing LED coordinate file:

1. **Build and upload to ESP32**:
   ```bash
   cd src
   platformio run -e esp32dev --target upload
   ```

2. **Set up Wi-Fi**: See [first connection](#first-connection) below. Once paired, open `http://tree.local/` while on your home Wi-Fi.

3. **Create animations offline**: Open `data/index.html` directly in a browser. No build, server, Python, or internet connection is needed for the Animator.

### First connection

1. Install the firmware and the updated web files. **Back up coordinates and animations before `uploadfs`**: a whole LittleFS image replaces them. Wi-Fi configuration is stored separately in NVS.
2. Join **ChristmasTree** with password `merrychristmas`. If your device remembers the previous password, forget the network first. Tap the Wi-Fi sign-in prompt or open **http://192.168.4.1/** if your device skips captive portal detection. No serial connection is required. The portal is embedded in the firmware. `/studio` opens the standalone controller without provisioning.
3. Select a trusted 2.4 GHz personal network from **Nearby networks** and enter the password (8–63 bytes). The ESP32 scans before opening setup Wi-Fi; allow a few seconds. Duplicate access points with the same name and security category are grouped by strongest signal. Open and unsupported networks are listed but disabled. Use **Hidden or missing network** for manual entry (SSID 1–32 bytes). **Scan again** stops the setup AP briefly; rejoin **ChristmasTree** and reopen `http://192.168.4.1/` for fresh results. The tree closes the AP **before** joining, so losing the setup connection is expected. Rejoin the home network on your phone or computer. Open **http://tree.local/** or use the IP shown on serial or the router if mDNS is unavailable. Client isolation can prevent local access.
4. Only a connection with an assigned address replaces the saved network. The tree retries on startup and link loss. If neither of two 12-second attempts succeeds, **ChristmasTree** returns. Reconnect to it and enter another network or select **Retry saved network**. The portal remains available until you make a choice or reboot. Booting again tries the last working credentials.
5. To switch, select **Setup → Tree Config → Change Wi-Fi**, confirm, then join **ChristmasTree** and repeat step 3. Complete any upload or scan first. If Wi-Fi failed during a scan, use `/studio` → Setup → Diagnostics → Stop before provisioning. No dual AP/station mode is used.

The portal uses HTTP on the password-protected setup network; home credentials are not logged or returned by the UI. NVS is not encrypted by this project. Only use trusted networks: Studio has no account-based access control. HTTP camera restrictions are unchanged.

## USAGE GUIDE

### Guided phone scan (experimental)

Use the updated firmware **and** web filesystem together. Back up installed shows and coordinates before replacing LittleFS. No TLS configuration on the ESP is needed. Keep photosensitive viewers away from the flashing colors. Check the power supply ahead of time: the entire strand is lit, with burst brightness capped at 9 (try 6–9 in indirect room light).

1. In **Setup → Scanner**, download the scanner once. Start the light pattern, then open `guided.html` from Downloads in a camera-capable browser. If a phone only previews files, use the HTTPS option below. The pattern times out after five minutes; **Stop lights** or IR Power ends it sooner. Stopping just the camera does not stop the pattern.
2. Check count (16–1023), first distance to the trunk in mm and horizontal field of view. Use the rear camera and keep the same lens, height, distance and orientation. Tap Start camera. Hold still through green, the red/blue sequence and the next green flash. During the two-second green reference, move only on MOVE, stop on SETTLE and HOLD through the 1.8 second code. Start at one accessible edge. Move 10–15 degrees sideways per shot. Use the arrow to reverse at a wall and vary camera height modestly. Hidden bulbs still require two clear angles. Older short-green firmware skips captures during movement; follow the screen. Motion, poor sync and very sparse bursts retry automatically. Undo removes the last shot. Finish releases the camera. A new position needs parallax, not just a pan. Up to 32 views are kept in memory; save before leaving.
3. Debug displays the color mask, green reference cores, displacement and decode failures. White marks are candidates, green/gold rings near the last burst are approximate. The strand strip retains progress: gray unseen, gold identified, green mapped. A saved angle may not register until other views supply overlap. Do not confuse IDs or map coverage with accuracy. Distance and FOV errors affect scale and shape.
4. Tap **Finish & send** when ready or when the five-minute alert appears. Return to Tree Studio to review the map. For downloaded scanners or a lost Studio tab, use **Save project** → **Open JSON** in Studio. Review uncertain points and gaps, preview in Animator, and explicitly apply only a complete checked map. No frames are uploaded. Check a few physical IDs against the manual LED test before trusting the result.

**Hosted mode:** publish only `data/guided.html` at a trusted HTTPS URL, not the entire repository. The default is `https://jayrodharv.github.io/tree-scanner/guided.html`. Clear Hosted scanner for the downloaded-file workflow or change `hostedScanner` in `data/app.js` before building. Allow the new tab and keep the original one open. Do not use a COOP policy that severs the opener. If the original tab is lost, use project download/import. The phone needs access to the website at launch, not during decoding.

**Development:** edit `scripts/guided.html`, `scripts/burst.js`, `scripts/burstmap.js`, then `python scripts/bundle_guided.py`. New controller: 120 ms slots, 50 green (6 seconds) plus 15 interleaved-polarity extended Hamming symbols (10-bit index+1, parity at 1/2/4/8, total parity at 15). The scanner also recognizes the earlier 160 ms complement protocol by measuring the data interval. A green reference supplies cores for whole-frame translation alignment and temporal color voting. The receiver checks redundancy, rejects ambiguous IDs and preserves low confidence on repaired samples. Large motion, reflections or overlapping lights can still cause incorrect readings. Review before applying. Tests exercise synthetic inputs, not hardware:

```sh
g++ -std=c++11 test/optical.cpp -o .pio/optical && .pio/optical
node test/burst.js .pio/optical
python test/burst_browser.py .pio/optical chromium
python test/guided_browser.py
```

### Step 1: Scan Tree Coordinates

If you're setting up a new tree, you need to map the 3D coordinates of all LEDs.

#### Tree Studio (no Python required)

Start in **Setup → Tree Config**. Set the LED count, maximum strand spacing in millimeters, rotation direction and LED settle time. The scan plan shows the expected frame count and compares the project with the last LED count reported by the controller. Changing a field only edits the draft. **Save to controller & restart** writes the device settings; **Save project** only downloads a scan file. Once a scan or map contains data, save it and choose **New** to change the LED count. A plain coordinate export contains only positions.

#### Persistent ESP32 settings

Install both updated firmware and web assets once. From the web page served by the tree, choose **Setup → Tree Config**. **Read tree** loads the active settings (preserving the count of an existing project). **Save to controller & restart** applies the project count, strand spacing, rotation, LED settle time, startup brightness, remote step, target FPS, default autoplay duration, scan brightness and diagnostic step interval. A 0 ms diagnostic interval means manual stepping. Live brightness and autoplay adjustments in Controls are temporary. GPIO pins and chipset remain build-time options. Wi-Fi is configured through the separate setup portal.

The controller validates and reads back one versioned JSON record in ESP32 Preferences (NVS namespace `tree-studio`, key `settings`). It is separate from LittleFS and survives ordinary restarts and website updates. Missing or invalid records use defaults. A full flash erase removes it. Saving interrupts playback; rejoin the tree Wi-Fi if necessary. The browser checks the new boot ID and settings. Do not restart during a scan or upload. Only allow trusted users onto the tree network: like the other controls, the settings API is not a login-protected service.

This build accepts **1–1024** physical LEDs (`MAX_TREE_LEDS` reserves fixed buffers). The actual frame rate is limited by strand transfer time and scene complexity. Match your power supply and wiring to the load. A stored map with a different LED count is preserved but not used; restore the old count or install a matching map. Changing the length does not rewrite animation files.

Continue to **Setup → Scanner**. The existing HTTP server is unchanged: browsers normally block camera access on a plain HTTP LAN address. If **Enable camera** is unavailable, use photo import. Opening `data/index.html#setup` directly works for offline processing, map editing and preview, but cannot control LEDs. A synchronized live scan requires both camera permission and access to the tree's existing same-origin API.

1. Keep the camera fixed, level and aimed at the rotation axis. Use one resolution and zoom. Enter the lens-to-axis distance in **millimeters** and horizontal FOV, or load a matching calibration JSON (`K` and optional `distCoeffs` in OpenCV order). Choose the rotation direction, using the existing Python convention by default. Count comes from the controller; set it manually before importing offline.
2. **Live:** enable the camera, test a visible LED and adjust the brightness threshold or crop. Start with Front. The app stops playback, optionally takes a dark reference, pauses the controller's automatic stepping, and checks the LED index before and after each frame. Rotate 90° between sides and select the next view. Keep the page visible. Pause retains measurements; Resume skips captured frames. Retry missing lights with **Rescan LED** on the appropriate side. If communication fails, check **Diagnostics → Stop** before continuing. The current firmware has no scan-session timeout.
3. **Photos:** import the folder containing `front`, `right`, `back`, `left`, or select one side and import numbered JPEG/PNG images (`led_0000.jpg` etc.). The numeric suffix is the zero-based physical index. Use a dark background; imported images do not have a lights-off reference. A missing file is not reindexed. Importing can be resumed by reselecting the folder and skipping existing measurements.
4. **Save project** downloads the measurements and edits, not photographs. Reopen with **Open JSON**. Nothing is saved automatically across reloads. Where supported, **Camera options → Choose photo folder** also archives live frames locally as PNGs. The browser worker detects lights and solves the 3D geometry; no camera frames are sent to the ESP32.
5. **Triangulate & review** needs at least two usable rays per LED; use four views for better reliability. Inspect reprojection errors, weak detections and strand gaps. Coordinates are centered in X/Y, with the lowest measured Z at zero. Final automatically applies suggested repairs and levels the tree when the tilt is clear. Select Raw to compare with the original measurements. You can still interpolate an individual gap or set XYZ manually. Missing end points need measurements or manual input. Recalculating replaces the map, so save edits first.
6. **Setup → Coordinates** also opens existing LED JSON without scanning. Preview, export and apply use the selected version (Final by default). **Preview in Animator** does not write to the tree. **Export JSON** saves an ordered `leds` array. **Apply to tree** requires a complete map matching the device count. Confirm the backup download before proceeding. The existing upload writes directly, not atomically; keep power and Wi-Fi stable. Tree Studio shows a confirmation pop-up only after verifying the stored positions and active LED count.

Run `node test/scanner.js` from the project root for detection, triangulation and correction checks.

#### Legacy Python workflow

**Equipment needed:**
- Camera (gphoto2-compatible, or USB/OpenCV)
- Fixed camera position (scan from 4 sides)
- Measuring tape to determine camera distance

**Scanning workflow:**

```bash
# 1. Run the scanner - positions camera and lights each LED
python scripts/tree_scanner.py \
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
python scripts/coordinate_triangulator.py \
    --num_leds 550 \
    --camera_distance 1905 \
    --scan_dir scan_photos \
    --output coords.json \
    --display

# 3. Correct any outlier coordinates
python scripts/coordinate_corrector.py \
    --input coords.json \
    --output corrected.json \
    --max_distance 7 \
    --max_passes 5
```

**Result**: `coords.json` contains centered LED coordinates in millimeters; playback normalizes the map.

### Step 2: Create Animations

Open `data/index.html` locally, or choose **Animator** in the updated control page (`#animator`). The first visit loads a snapshot of `corrected.json` with `animations/Candy Cane Swirl.json`. Press **Space** to preview it. The original `python scripts/tree_animator.py` editor remains available.

1. Choose **New**, **Import JSON**, or a saved project in **Library**. You can also drop a project or LED map on the editor. **Import LEDs** changes the preview map only.
2. **Add object** creates a sphere, plane, cone or spiral. Select it in **Objects** or click a lit LED. Click the same LED again to cycle through overlapping objects, highest layer first. The checkmark, viewport label and highlighted timeline row identify the selection. Drag to orbit, right-drag to pan and scroll to zoom.
3. Click the timeline and change a property to create a key automatically. **Add key** captures the pose without changing it. Drag diamonds to retime them; dropping onto another key replaces it. Shift-scroll zooms; **Fit** resets zoom. Use **[** and **]** to jump between keys.
4. Choose RGB or one of six channels. Colors add within a layer; higher layers cover lower ones according to brightness. Use Ctrl+Z / Ctrl+Y for undo / redo.

#### Motion: build a random plane scan

Open **Animator → Library → Examples → Random Plane Scan**, select **Sweep**, then open **Motion**. Or add a plane and choose **Motion → Start with random sweep**. The Plane preset uses this same motion engine with axis-aligned sweeps. Each pass picks a random 3D angle, direction and hue. Switch **Motion → Behaviors → Sweep** to **Random X / Y / Z** for axis-aligned passes. It travels for five seconds and fades for 0.8 seconds.

- Try restricting the axes to Z for a vertical scan. Change the period for a faster sweep or add a gap between passes. These times belong to the object, not the autoplay queue.
- Add dynamic properties to any shape. For example, vary a sphere’s radius with smooth noise and pulse its opacity with a sine wave. Remove a rule to reveal the original keyframed value.
- A fixed seed lets you scrub back to the same result. Select **Playback → New each start** for a different sequence on each playback in Controls or on the tree. The editor stays repeatable.
- Preview with **Import LEDs** or **Tree LEDs**. The animation saves rules, not LED positions or frames. Each physical tree still needs its own coordinate map and sufficient firmware LED capacity.

Use the web editor and matching firmware for motion projects. The older Python editor does not implement the rules. See [the example file](animations/Random%20Plane%20Scan.json) and [motion format](Tree_Animation_Format_Specification.md#motion).

#### Where work is saved

- **Save to computer** exports a portable `.json` file. Browsers with a secure file picker let you choose a path; Firefox and ordinary HTTP connections use the browser download settings. **Import JSON** opens it again. This works offline and does not change the tree slot being edited.
- Edits and imported preview coordinates stay in memory only. Save to the computer or tree before closing the page.
- **Save to tree** appears enabled on the updated tree web app. Select a tree entry, edit it, then choose **Update tree** to replace that file. No playback starts. Changing the project title does not rename its storage slot. **Save copy** can create a separate tree entry and switch to it, or export a renamed file. **Refresh** updates the list; **Revert** reopens the saved version. The editor prompts before discarding unsaved edits.
- Ctrl+S updates the open tree slot or saves to the computer for any other project. Ctrl+Shift+S opens Save copy with the computer selected. A stale revision or duplicate name is rejected rather than overwriting a different version.

Firmware serves `GET /animations`, `GET /animation?name=...`, and `PUT /animation?name=...&rev=...` (JSON body; `new` for creation, otherwise `X-Revision` from GET). The existing `/anim.json` is listed as `anim`; other files live in `/shows/`. Tree names use 1–32 ASCII letters, digits, internal spaces, `_` or `-`. Saves require free staging space and are limited to 128 KiB, independent of player limits. Only use a trusted network: like the controller, these endpoints have no per-user authentication.

Rendering and editing run in the browser. No CDN or build is needed to edit offline. Test from the repository root with `node test/animator.js`; `test/library.cpp` also exercises filename and project validation against ArduinoJson.

### Step 3: Build & Upload to ESP32

**Back up LittleFS before updating the web files.** Flashing a whole filesystem image (`uploadfs`) replaces stored coordinates, the old `/anim.json`, and `/shows/`. A firmware-only upload does not install updated HTML/JS/CSS. Build both images from the repository root with `pio run -e esp32dev` and `pio run -e esp32dev -t buildfs`. Neither build command flashes hardware.

**Configure your setup:**

Edit `src/config.h`:
```cpp
#define LED_PIN 13             // GPIO pin for LED data
#define IR_RX_PIN 15           // IR receiver GPIO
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

1. Open `http://tree.local/` on the same network, or `http://192.168.4.1/studio` in standalone setup mode.
2. You'll see the control dashboard with:
   - **Status**: Current animation, brightness, animation countdown
   - **Power**: Toggle tree on/off
   - **Brightness**: Slider to adjust LED intensity (10-255)
   - **Animations**: Play or shuffle saved projects
   - **Upload**: Upload LED coordinates
   - **Schedule**: Set automatic animation rotation

**Controls** groups power, transport, queue, timing, brightness and speed next to the preview. When connected these operate the tree and its approximate preview together. The preview renders locally, not from a live frame stream. Open **Setup** for coordinate uploads, camera scanning and the activity log.

On a tree without a stored map, **Scan tree** opens the scanner without starting the lights. Choose **Not now** to dismiss the prompt until reload. Fixed-camera settings and photo-folder capture are in expandable sections.

New scans and imported maps automatically level Final without overwriting Raw. Saved projects retain manual edits. Sparse or ambiguous scans may be left unchanged. For a manual adjustment, use **Setup → Coordinates → Edit individual LEDs → Level tree**.

**Controls → Animations → Upload JSON** sends one or more files directly from your computer to the connected tree. Uploads are verified one at a time. Confirm to replace an existing name, or cancel to skip that file. Select a saved animation to play it. Offline, use Animator to edit and export files instead.

PlatformIO runs `scripts/bundle_presets.py` automatically. Every `animations/*.json` project is embedded in the firmware. On boot the ESP32 installs missing projects without replacing on-tree edits. Use matching Title Case filenames and project names, up to 32 characters without the extension (for example `Spinning Plane.json`). Controls and Animator convert underscores and hyphens to spaces and `&` to `And`. Duplicate bundled names fail the build. To change an existing installed project, upload it explicitly. Back up maps and custom animations before `uploadfs`, which replaces LittleFS.

The seven stock presets remain available under **Preset → Add below** in Animator. Older named backgrounds become editable tracks when opened. Run `python scripts/bundle_presets.py` to refresh offline presets without building firmware.

Select an animation title to play it. Select the highlighted title again to restart it. **Pause** holds the current LED frame and autoplay countdown; **Resume** continues both. **Power** turns off the LEDs and preview, and starts the last selected animation from the beginning when switched back on. Previous goes back in the library. Next follows the queue. Selecting a title or skipping restarts the timer without disabling Autoplay. **Refresh** picks up saves from other devices. Stop any active LED scan before playback. Upload coordinates for keyframed objects and spatial sweeps.

**Autoplay** loops each animation for the selected interval (1–3600 seconds, default 30), even after the browser closes when connected to the tree. Changing the interval restarts the countdown. **Shuffle** toggles between library order and a shuffled round without interrupting playback. **Next in queue** shows the upcoming title; unplayable files are skipped. Settings reset on restart. **Playback speed** (0.25×–2×) does not change this timer. Offline, Shuffle and speed affect the local preview only. The preview uses playback timing and the run seed reported by the tree. It is approximate between polls.


Playback routes: `GET /cmd?action=pause&value=1` (0 resumes), `GET /cmd?action=power` (toggle), `GET /cmd?action=shuffle&value=1`, `GET /cmd?action=autoplay&value=1` (0 disables either), `GET /cmd?action=interval&value=30`, `POST /animation/play?name=...`, `POST /animation/stop`; `GET /status` includes `powered`, `paused`, `position_seconds`, `animation` (empty when stopped), `next_animation`, `scheduler_running`, `shuffle`, `interval_seconds` and `time_remaining_ms`. The firmware supports 32 tracks and 64 keys per track, subject to available heap. Test the hardware-independent renderer against the editor with the commands in `test/playback.js`.

### IR Remote Control

The 17-key remote controls the same ESP32 queue as the web app, even with Wi-Fi disconnected. Tree Studio follows changes on its next status poll. Power toggles LED output, not the ESP32 supply.

| Key | Tap | Hold |
|---|---|---|
| 1–9 | Play a favorite | Assign the playing animation (2 seconds) |
| `*` | Power off / restart last animation and restore autoplay | — |
| `0` | Toggle shuffle | Reset speed to 1× |
| `#` | Toggle autoplay | — |
| Up / Down | Brightness by the Tree Config step | Keep adjusting |
| Left / Right | Previous / next | Slower / faster in 0.1× steps (0.25–2×) |
| OK | Pause / resume the animation and autoplay clock | Restart the animation |

Holds other than assignment start at about 600 ms. Dual-purpose taps fire on release. Previous uses up to 32 recent selections, including during shuffle; Next retraces those steps before returning to the queue. Selecting a favorite resets the autoplay countdown without disabling autoplay. During LED scans and diagnostics only power is accepted; it ends the scan.

Open **Setup → IR Remote** on the tree to assign saved names to numbers, clear slots, or reload assignments. **Save favorites** writes to nonvolatile storage without rebooting. A successful remote assignment briefly dims the lights. Missing names stay assigned but do not interrupt playback. The initial assignments are Random Color, Spiral, Rainbow, Twinkle, Wave, Plane, Spectrum, Violet Glint, and unassigned.

Codes are in `src/ir/buttons.h`. The expected 0 command is `0x19`; check the USB serial log at 115200 baud if your remote differs. Install both firmware and web assets for this feature. Back up the LED map and animations before replacing LittleFS.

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