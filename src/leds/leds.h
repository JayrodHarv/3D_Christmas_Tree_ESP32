#pragma once
#include <FastLED.h>
#include <ArduinoJson.h>
#include <LittleFS.h>
#include "config.h"

// ── LED coordinate ────────────────────────────────────────────────────────────
struct LedCoord {
    float x, y, z;
};

// ── Globals shared across modules ─────────────────────────────────────────────
extern CRGB      leds[MAX_TREE_LEDS];
extern LedCoord  coords[MAX_TREE_LEDS];
extern int       coord_count;
extern bool      coords_loaded;
extern bool      coords_stored;

// ── API ───────────────────────────────────────────────────────────────────────
extern uint8_t brightness;
void set_brightness(int value);
void leds_init();
bool leds_load_coords();