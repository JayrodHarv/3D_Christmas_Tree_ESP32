#include "leds.h"
#include <sys/stat.h>

// ── Definitions ───────────────────────────────────────────────────────────────
CRGB     leds[MAX_TREE_LEDS];
LedCoord coords[MAX_TREE_LEDS];
int      coord_count  = 0;
bool     coords_loaded = false;
bool     coords_stored = false;

uint8_t brightness=0;
void set_brightness(int value) {
    brightness=constrain(value,BRIGHTNESS_MIN,BRIGHTNESS_MAX);
    FastLED.setBrightness(brightness);
}
void leds_init() {
    FastLED.addLeds<WS2811, LED_PIN, RGB>(leds, treeSettings.ledCount);
    set_brightness(treeSettings.brightness);
    FastLED.clear(true);
}

bool leds_load_coords() {
    coord_count=0;
    // Called at boot and after uploads. Missing maps are normal on a new tree.
    // FS::exists can log a failed open; stat the default LittleFS mount instead.
    struct stat info{};
    coords_stored = stat("/littlefs" COORDS_PATH, &info)==0 && S_ISREG(info.st_mode);
    if (!coords_stored) {
        Serial.println("No coords.json found — upload via web page");
        return false;
    }

    File f = LittleFS.open(COORDS_PATH, "r");
    if (!f) return false;

    JsonDocument doc;
    if (deserializeJson(doc, f)) { f.close(); return false; }
    f.close();

    JsonArray arr = doc["leds"];
    if(arr.size()!=size_t(treeSettings.ledCount)) {
        Serial.println("Coordinate count differs from strand length; kept file, map inactive");
        return false;
    }
    coord_count=treeSettings.ledCount;
    for (int i = 0; i < coord_count; i++) {
        coords[i].x = arr[i]["x"] | 0.0f;
        coords[i].y = arr[i]["y"] | 0.0f;
        coords[i].z = arr[i]["z"] | 0.0f;
    }

    Serial.printf("Loaded %d LED coordinates\n", coord_count);
    return true;
}