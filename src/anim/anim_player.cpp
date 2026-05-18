#include "anim_player.h"
#include <math.h>

// ── State ─────────────────────────────────────────────────────────────────────
static AnimObject s_objects[ANIM_MAX_OBJS];
static int        s_obj_count    = 0;
static int        s_fps          = 30;
static int        s_frame_count  = 0;
static bool       s_loaded       = false;
static bool       s_playing      = false;

static float      s_current_frame = 0.0f;
static uint32_t   s_last_tick     = 0;

// ── Helpers ───────────────────────────────────────────────────────────────────
static AnimObjType parse_type(const char* s) {
    if (strcmp(s, "point_light") == 0) return OBJ_POINT_LIGHT;
    if (strcmp(s, "plane_light") == 0) return OBJ_PLANE_LIGHT;
    if (strcmp(s, "ambient")     == 0) return OBJ_AMBIENT;
    return OBJ_UNKNOWN;
}

// Linear interpolation between two frames
static AnimFrame lerp_frame(const AnimFrame& a, const AnimFrame& b, float t) {
    AnimFrame r;
    r.pos_x    = a.pos_x    + t * (b.pos_x    - a.pos_x);
    r.pos_y    = a.pos_y    + t * (b.pos_y    - a.pos_y);
    r.pos_z    = a.pos_z    + t * (b.pos_z    - a.pos_z);
    r.color_r  = a.color_r  + t * (b.color_r  - a.color_r);
    r.color_g  = a.color_g  + t * (b.color_g  - a.color_g);
    r.color_b  = a.color_b  + t * (b.color_b  - a.color_b);
    r.radius   = a.radius   + t * (b.radius   - a.radius);
    r.falloff  = a.falloff  + t * (b.falloff  - a.falloff);
    r.thickness= a.thickness+ t * (b.thickness- a.thickness);
    return r;
}

// Get interpolated frame for an object at fractional frame position
static AnimFrame get_frame(const AnimObject& obj, float frame_pos) {
    if (obj.frame_count == 0) return AnimFrame{};

    // Clamp to valid range
    frame_pos = fmodf(frame_pos, (float)obj.frame_count);
    if (frame_pos < 0) frame_pos += obj.frame_count;

    int   i = (int)frame_pos;
    int   j = (i + 1) % obj.frame_count;
    float t = frame_pos - i;

    return lerp_frame(obj.frames[i], obj.frames[j], t);
}

// ── Sampling — the core: given an object's state, what color is LED i? ────────
static void sample_object(const AnimObject& obj, float frame_pos,
                           float* out_r, float* out_g, float* out_b) {
    if (!coords_loaded) return;

    AnimFrame f = get_frame(obj, frame_pos);

    for (int i = 0; i < coord_count; i++) {
        float contrib_r = 0, contrib_g = 0, contrib_b = 0;

        if (obj.type == OBJ_POINT_LIGHT) {
            float dx   = coords[i].x - f.pos_x;
            float dy   = coords[i].y - f.pos_y;
            float dz   = coords[i].z - f.pos_z;
            float dist = sqrtf(dx*dx + dy*dy + dz*dz);

            if (dist < f.radius) {
                // Falloff: 1 at center, 0 at radius edge
                float t      = dist / f.radius;
                float atten  = powf(1.0f - t, f.falloff);
                contrib_r = f.color_r * atten;
                contrib_g = f.color_g * atten;
                contrib_b = f.color_b * atten;
            }

        } else if (obj.type == OBJ_PLANE_LIGHT) {
            // Plane sweeps along Z axis (pos_z is plane position)
            float dist = fabsf(coords[i].z - f.pos_z);
            if (dist < f.thickness) {
                float t      = 1.0f - dist / f.thickness;
                float atten  = t * t;
                contrib_r = f.color_r * atten;
                contrib_g = f.color_g * atten;
                contrib_b = f.color_b * atten;
            }

        } else if (obj.type == OBJ_AMBIENT) {
            contrib_r = f.color_r;
            contrib_g = f.color_g;
            contrib_b = f.color_b;
        }

        // Additive blending — multiple objects layer on top of each other
        out_r[i] += contrib_r;
        out_g[i] += contrib_g;
        out_b[i] += contrib_b;
    }
}

// ── Load ──────────────────────────────────────────────────────────────────────
bool anim_load() {
    anim_unload();

    if (!LittleFS.exists(ANIM_PATH)) {
        Serial.println("anim: no anim.json found");
        return false;
    }

    File f = LittleFS.open(ANIM_PATH, "r");
    if (!f) return false;

    // Stream-parse to avoid loading the whole file into RAM at once
    // Use a JSON filter to only pull what we need
    JsonDocument filter;
    filter["fps"]          = true;
    filter["frame_count"]  = true;
    filter["objects"]      = true;

    JsonDocument doc;
    DeserializationError err = deserializeJson(doc, f, 
        DeserializationOption::Filter(filter));
    f.close();

    if (err) {
        Serial.printf("anim: JSON error: %s\n", err.c_str());
        return false;
    }

    s_fps         = doc["fps"]          | 30;
    s_frame_count = doc["frame_count"]  | 0;
    s_obj_count   = 0;

    for (JsonObject obj : doc["objects"].as<JsonArray>()) {
        if (s_obj_count >= ANIM_MAX_OBJS) break;

        AnimObject& ao = s_objects[s_obj_count];
        strncpy(ao.name, obj["name"] | "unnamed", 31);
        ao.type        = parse_type(obj["type"] | "unknown");
        ao.frame_count = 0;

        JsonArray frames = obj["frames"];
        int n            = min((int)frames.size(), ANIM_MAX_FRAMES);
        ao.frames        = new AnimFrame[n];

        for (int i = 0; i < n; i++) {
            JsonObject fr    = frames[i];
            ao.frames[i]     = {
                fr["pos_x"]    | 0.0f,
                fr["pos_y"]    | 0.0f,
                fr["pos_z"]    | 0.0f,
                fr["color_r"]  | 0.0f,
                fr["color_g"]  | 0.0f,
                fr["color_b"]  | 0.0f,
                fr["radius"]   | 0.3f,
                fr["falloff"]  | 2.0f,
                fr["thickness"]| 0.1f,
            };
        }
        ao.frame_count = n;
        s_obj_count++;

        Serial.printf("anim: loaded '%s' (%s, %d frames)\n",
                      ao.name, obj["type"].as<const char*>(), n);
    }

    s_loaded        = true;
    s_current_frame = 0.0f;
    Serial.printf("anim: ready — %d objects, %d frames @ %d fps\n",
                  s_obj_count, s_frame_count, s_fps);
    return true;
}

void anim_unload() {
    for (int i = 0; i < s_obj_count; i++) {
        delete[] s_objects[i].frames;
        s_objects[i].frames = nullptr;
    }
    s_obj_count = 0;
    s_loaded    = false;
    s_playing   = false;
}

bool anim_is_loaded()  { return s_loaded; }
bool anim_is_playing() { return s_playing; }

void anim_play() {
    if (!s_loaded) { Serial.println("anim: nothing loaded"); return; }
    s_playing       = true;
    s_current_frame = 0.0f;
    s_last_tick     = millis();
    Serial.println("anim: playing");
}

void anim_stop() {
    s_playing = false;
    FastLED.clear();
    FastLED.show();
    Serial.println("anim: stopped");
}

void anim_tick() {
    if (!s_playing || !s_loaded) return;

    uint32_t now   = millis();
    float    delta = (now - s_last_tick) / 1000.0f;
    s_last_tick    = now;

    // Advance frame counter
    s_current_frame += delta * s_fps;
    if (s_current_frame >= s_frame_count) {
        s_current_frame = 0.0f;   // loop
    }

    // Accumulate contributions from all objects into float buffers
    static float r_buf[NUM_LEDS];
    static float g_buf[NUM_LEDS];
    static float b_buf[NUM_LEDS];
    memset(r_buf, 0, sizeof(r_buf));
    memset(g_buf, 0, sizeof(g_buf));
    memset(b_buf, 0, sizeof(b_buf));

    for (int o = 0; o < s_obj_count; o++) {
        sample_object(s_objects[o], s_current_frame, r_buf, g_buf, b_buf);
    }

    // Convert float 0..1 to LED colors, clamping to 0..255
    for (int i = 0; i < coord_count; i++) {
        leds[i].r = (uint8_t)(min(1.0f, r_buf[i]) * 255.0f);
        leds[i].g = (uint8_t)(min(1.0f, g_buf[i]) * 255.0f);
        leds[i].b = (uint8_t)(min(1.0f, b_buf[i]) * 255.0f);
    }

    FastLED.show();
}