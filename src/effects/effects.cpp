#include "effects.h"
#include <atomic>

#include "../anim/anim_player.h"
#include "fx_spiral.h"
#include "fx_rainbow.h"
#include "fx_spectrum.h"
#include "fx_twinkle.h"
#include "fx_wave.h"
#include "fx_plane.h"
#include "../leds/leds.h"

// Shared by all built-in effects and the saved animation player.
static std::atomic<unsigned> speedPercent{100};
float playback_speed() { return speedPercent.load() * 0.01f; }
void set_playback_speed(float speed) { speedPercent.store(unsigned(lroundf(speed*100))); }

// ── State ─────────────────────────────────────────────────────────────────────
Effect  current_effect = FX_SPIRAL;
CRGB    solid_color    = CRGB::White;
uint8_t brightness = 0;
float   phase          = 0.0f;

// ── Effect name table — keep in sync with enum order ─────────────────────────
static const char* EFFECT_NAMES[] = {
    "Spiral",
    "Rainbow",
    "Spectrum",
    "Twinkle",
    "Wave",
    "Plane",
    "Solid",
    "Off"
};

// ── Public API ────────────────────────────────────────────────────────────────
void effects_init() {
    brightness = treeSettings.brightness;
    FastLED.setBrightness(brightness);
}

void effects_set(Effect fx) {
    if(anim_is_playing()) anim_unload();
    effects_prepare(fx);
}

void effects_prepare(Effect fx) {
    FastLED.clear();
    phase=0;
    current_effect = fx;
    // Call init for effects that need it
    if (fx == FX_PLANE) fx_plane_init();
    Serial.printf("Effect: %s\n", effects_name(fx));
}

void effects_brightness_up() {
    brightness = min(BRIGHTNESS_MAX, brightness + treeSettings.step);
    FastLED.setBrightness(brightness);
    Serial.printf("Brightness: %d\n", brightness);
}

void effects_brightness_down() {
    brightness = max(BRIGHTNESS_MIN, brightness - treeSettings.step);
    FastLED.setBrightness(brightness);
    Serial.printf("Brightness: %d\n", brightness);
}

const char* effects_name(Effect fx) {
    if (fx >= FX_COUNT) return "Unknown";
    return EFFECT_NAMES[(int)fx];
}

void effects_render(float delta) {
    switch (current_effect) {
        case FX_SPIRAL:   fx_spiral_run(phase);   break;
        case FX_RAINBOW:  fx_rainbow_run(phase);  break;
        case FX_SPECTRUM: fx_spectrum_run(phase);  break;
        case FX_TWINKLE:  fx_twinkle_run(phase);  break;
        case FX_WAVE:     fx_wave_run(delta);      break;
        case FX_PLANE:    fx_plane_run(phase,delta);     break;
        case FX_SOLID:    fill_solid(leds, treeSettings.ledCount, solid_color); break;
        case FX_OFF:      FastLED.clear();         break;
        default: break;
    }

    phase += PHASE_STEP * playback_speed();
    if (phase > 1.0f) phase -= 1.0f;

}

void effects_run() {
    effects_render(playback_speed()/treeSettings.fps);
    FastLED.show();
}