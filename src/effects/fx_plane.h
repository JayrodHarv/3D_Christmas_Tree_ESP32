#pragma once
#include <FastLED.h>
#include "../leds/leds.h"
#include "../config.h"

void fx_plane_status(JsonDocument& doc);
void fx_plane_init();
void fx_plane_run(float phase,float delta);