#pragma once
#include <Arduino.h>
#include <LittleFS.h>
#include <ArduinoJson.h>
#include "../leds/leds.h"
#include "../config.h"

#define ANIM_PATH       "/anim.json"
#define ANIM_MAX_OBJS   32
#define ANIM_MAX_FRAMES 1800    // 60 seconds at 30fps

enum AnimObjType { OBJ_POINT_LIGHT, OBJ_PLANE_LIGHT, OBJ_AMBIENT, OBJ_UNKNOWN };

// One sampled frame of one object
struct AnimFrame {
    float pos_x, pos_y, pos_z;
    float color_r, color_g, color_b;
    float radius;
    float falloff;
    float thickness;
};

// One animation object with all its frames
struct AnimObject {
    char         name[32];
    AnimObjType  type;
    AnimFrame*   frames;      // heap allocated
    int          frame_count;
};

// ── API ───────────────────────────────────────────────────────────────────────
bool anim_load();             // load anim.json from LittleFS
void anim_unload();
bool anim_is_loaded();
void anim_play();
void anim_stop();
void anim_tick();             // call every loop when playing
bool anim_is_playing();