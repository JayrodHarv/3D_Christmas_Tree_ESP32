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

// ── Scan ──────────────────────────────────────────────────────────────────────
#define SCAN_LED_COLOR        CRGB::White
