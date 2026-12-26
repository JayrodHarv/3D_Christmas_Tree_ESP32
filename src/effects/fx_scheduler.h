#pragma once
#include "effects.h"
#include <vector>
#include <ArduinoJson.h>
std::vector<String> animation_names();
String animation_path(const String& name);
const char* scheduler_play(const String& name);
bool scheduler_step(int direction);
bool scheduler_start();
void scheduler_stop();
void scheduler_tick();
bool scheduler_is_running();
void scheduler_status(JsonDocument& doc);
void scheduler_shuffle(bool enabled);
void scheduler_toggle_shuffle();
void scheduler_duration(uint32_t seconds);
void scheduler_library_changed();
void scheduler_power();
bool scheduler_pause(bool hold);