#include "scan.h"
#include "optical.h"
#include "../leds/leds.h"
#include <FastLED.h>

// ── State ─────────────────────────────────────────────────────────────────────
static ScanState s_state      = SCAN_IDLE;
static int       s_current    = 0;
static uint32_t  s_last_step  = 0;

static uint8_t  s_saved_brightness = 255;

// ── Internal ──────────────────────────────────────────────────────────────────
static void light_current() {
    FastLED.clear();
    if (s_current >= 0 && s_current < treeSettings.ledCount) {
        leds[s_current] = SCAN_LED_COLOR;
    }
    FastLED.show();
    Serial.printf("Scan: LED %d / %d\n", s_current, treeSettings.ledCount - 1);
}

// ── Public API ────────────────────────────────────────────────────────────────
void scan_init() {
    s_state   = SCAN_IDLE;
    s_current = 0;
}

void scan_start() {
    s_saved_brightness = brightness;  // Ignore transient remote confirmation dips.
    FastLED.setBrightness(treeSettings.scanBrightness);
    s_state   = SCAN_RUNNING;
    s_current = 0;
    s_last_step = millis();
    light_current();
    Serial.printf("Scan started: %d LEDs\n", treeSettings.ledCount);
}

void scan_stop() {
    FastLED.setBrightness(s_saved_brightness);      // restore
    s_state = SCAN_IDLE;
    FastLED.clear();
    FastLED.show();
    Serial.println("Scan stopped");
}

void scan_pause() {
    if (s_state == SCAN_RUNNING) s_state = SCAN_PAUSED;
}

void scan_resume() {
    if (s_state == SCAN_PAUSED) {
        s_state = SCAN_RUNNING;
        s_last_step = millis();
    }
}

void scan_next() {
    s_current = (s_current + 1) % treeSettings.ledCount;
    s_last_step = millis();
    light_current();
}

void scan_prev() {
    s_current = (s_current - 1 + treeSettings.ledCount) % treeSettings.ledCount;
    s_last_step = millis();
    light_current();
}

void scan_goto(int index) {
    if (index < 0 || index >= treeSettings.ledCount) return;
    s_current = index;
    s_last_step = millis();
    light_current();
}

int scan_current()    { return s_current; }
ScanState scan_state() { return s_state; }
bool scan_is_running() { return s_state != SCAN_IDLE; }
int scan_total()       { return treeSettings.ledCount; }

static uint32_t opticalStart;
static int lastSlot;
void scan_optical(){
    s_saved_brightness=brightness;
    FastLED.setBrightness(treeSettings.scanBrightness<18?treeSettings.scanBrightness:18);
    opticalStart=millis();lastSlot=-1;s_current=0;
    s_state=SCAN_OPTICAL;
}
void scan_tick() {
    if(s_state==SCAN_OPTICAL){
        const uint32_t elapsed=millis()-opticalStart;
        if(elapsed>=300000){scan_stop();return;}
        const int slot=(elapsed/optical::slotMs)%optical::slots;
        if(slot==lastSlot)return;
        lastSlot=slot;
        for(int i=0;i<treeSettings.ledCount;i++){
            const char c=optical::color(i,slot);
            leds[i]=c=='G'?CRGB::Green:c=='B'?CRGB::Blue:CRGB::Red;
        }
        FastLED.show();
        return;
    }
    if (s_state != SCAN_RUNNING) return;
    if (!treeSettings.scanMs) return;   // manual only mode

    if (millis() - s_last_step >= uint32_t(treeSettings.scanMs)) {
        if (s_current >= treeSettings.ledCount - 1) {
            scan_stop();             // finished all LEDs
            Serial.println("Scan complete!");
            return;
        }
        scan_next();
    }
}
