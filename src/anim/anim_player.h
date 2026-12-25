#pragma once
#include <Arduino.h>
#include <LittleFS.h>
#include <ArduinoJson.h>
#include "../leds/leds.h"
#include "../config.h"

#define ANIM_PATH       "/anim.json"
// Empty error on success. A failed switch leaves the previous movie playing.
const char* anim_start(const String& path,const String& name);
String anim_now_playing();
// ── API ───────────────────────────────────────────────────────────────────────
bool anim_load();
void anim_unload();
bool anim_is_loaded();
void anim_play();
void anim_stop();
// A paused animation still owns the LEDs and remains the active title.
bool anim_pause(bool hold);
bool anim_is_paused();
void anim_tick();
bool anim_is_playing();
float anim_duration();
float anim_current_time();
double anim_elapsed();
uint32_t anim_seed();
