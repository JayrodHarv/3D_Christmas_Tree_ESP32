#pragma once
#include "tree_settings.h"

// ── Pins ──────────────────────────────────────────────────────────────────────
#define LED_PIN             13
#define IR_RX_PIN           15

// ── LED ───────────────────────────────────────────────────────────────────────
#define BRIGHTNESS_MIN      10
#define BRIGHTNESS_MAX      255

// ── Wi-Fi AP ──────────────────────────────────────────────────────────────────
#define AP_SSID             "ChristmasTree"
// Setup key is generated per controller and saved separately in NVS.

// ── Filesystem ────────────────────────────────────────────────────────────────
#define COORDS_PATH         "/coords.json"

// ── Animation ─────────────────────────────────────────────────────────────────
#define PHASE_STEP          0.005f

// ── Wave effect ───────────────────────────────────────────────────────────────
#define WAVE_SPEED            40
#define WAVE_COLORS_COUNT     6

// ── Scan ──────────────────────────────────────────────────────────────────────
#define SCAN_LED_COLOR        CRGB::White

// ── Plane effect ──────────────────────────────────────────────────────────────
#define PLANE_SPEED       0.4f   // increase for faster sweep
#define PLANE_THICKNESS   0.15f  // increase for wider band
#define PLANE_FADE_SPEED  15     // 1=slow fade, 40=fast fade, 0=no fade
#define PLANE_TRAIL       true   // false = LEDs snap off behind the plane