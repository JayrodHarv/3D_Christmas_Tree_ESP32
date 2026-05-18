#include <Arduino.h>
#include <LittleFS.h>
#include "config.h"
#include "leds/leds.h"
#include "effects/effects.h"
#include "effects/fx_scheduler.h"
#include "ir/ir.h"
#include "web/web.h"
#include "scan/scan.h"
#include "anim/anim_player.h"

void setup() {
    Serial.begin(115200);
    if (!LittleFS.begin(true)) { Serial.println("LittleFS failed"); return; }

    leds_init();
    effects_init();
    ir_init();
    web_init();
    scan_init();

    anim_load();   // load on boot if anim.json exists

    coords_loaded = leds_load_coords();
}

void loop() {
    ir_tick();
    if (anim_is_playing()) {
        anim_tick();
    } else if (scan_is_running()) {
        scan_tick();       // scan takes over LED control
    } else {
        scheduler_tick();
        effects_run();
    }
    delay(1000 / ANIMATION_FPS);
}