#pragma once
#include <Arduino.h>
#include <LittleFS.h>
#include <ArduinoJson.h>
#include "../leds/leds.h"
#include "../config.h"

#define ANIM_PATH       "/anim.json"
#define ANIM_MAX_OBJS   32
#define ANIM_MAX_KF     64      // max keyframes per object

enum AnimObjType { OBJ_SPHERE, OBJ_PLANE, OBJ_AMBIENT, OBJ_UNKNOWN };

// One keyframe — stores time + full object state at that time
struct AnimKeyframe {
    float time;         // seconds

    // Position
    float pos_x, pos_y, pos_z;

    // Color (normalized 0..1)
    float color_r, color_g, color_b;

    // Sphere params
    float radius;
    float sphere_falloff;

    // Plane params
    float thickness;
    float plane_falloff;
    float normal_x, normal_y, normal_z;

    bool visible;
};

// One track (object + its keyframes)
struct AnimObject {
    char         name[32];
    char         obj_id[32];
    AnimObjType  type;
    AnimKeyframe keyframes[ANIM_MAX_KF];
    int          kf_count;
};

// ── API ───────────────────────────────────────────────────────────────────────
bool anim_load();
void anim_unload();
bool anim_is_loaded();
void anim_play();
void anim_stop();
void anim_tick();
bool anim_is_playing();
float anim_duration();
float anim_current_time();