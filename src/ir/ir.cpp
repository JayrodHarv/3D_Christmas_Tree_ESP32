#include <IRremote.hpp>
#include "ir.h"
#include "../effects/effects.h"
#include "../effects/fx_scheduler.h"

static void handle_command(uint8_t command) {
    // A manual solid color or OK exits autoplay.
    bool manual_trigger = false;

    switch (command) {
        // ── Scheduler ─────────────────────────────────────────────────────────
        case 0x0D:                                                          // #
            if (scheduler_is_running()) {
                scheduler_stop();
            } else {
                scheduler_start();
            }
            return;   // don't fall through to manual handling
        
        case 0x16:                                                          // STAR
            scheduler_stop();
            scheduler_power();
            break;
        
        case 0x18: effects_brightness_up();   break; // UP
        case 0x52: effects_brightness_down(); break; // DOWN

        case 0x08: scheduler_step(-1); break;  // LEFT
        case 0x1C: manual_trigger = true; break;  // OK
        case 0x5A: scheduler_step(1); break;  // RIGHT

        case 0x45:  // 1
            scheduler_play("Random Color");
            break;
        case 0x46: scheduler_play("Spiral");  break; // 2
        case 0x47: scheduler_play("Rainbow"); break; // 3
        case 0x44: scheduler_play("Twinkle"); break; // 4
        case 0x40: scheduler_play("Wave");    break; // 5
        case 0x43: manual_trigger = true; solid_color = CRGB::Purple;   effects_set(FX_SOLID); break; // 6
        case 0x07: manual_trigger = true; solid_color = CRGB(255,100,0); effects_set(FX_SOLID); break; // 7
        case 0x15: manual_trigger = true; solid_color = CRGB(220,20,60); effects_set(FX_SOLID); break; // 8
        case 0x09: manual_trigger = true; solid_color = CRGB::Cyan;     effects_set(FX_SOLID); break; // 9
        default:
            Serial.printf("IR: Unknown 0x%02X\n", command);
    }

    if (manual_trigger) scheduler_stop();
}

void ir_init() {
    IrReceiver.begin(IR_RX_PIN, ENABLE_LED_FEEDBACK);
    Serial.println("IR receiver ready");
}

void ir_tick() {
    if (!IrReceiver.decode()) return;
    if (!(IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT)) {
        Serial.printf("IR: 0x%02X\n", IrReceiver.decodedIRData.command);
        handle_command(IrReceiver.decodedIRData.command);
    }
    IrReceiver.resume();
}