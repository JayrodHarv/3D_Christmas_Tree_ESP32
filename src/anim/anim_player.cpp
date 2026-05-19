#include "anim_player.h"
#include <math.h>
#include <FastLED.h>

// ── State ─────────────────────────────────────────────────────────────────────
static AnimObject s_objects[ANIM_MAX_OBJS];
static int        s_obj_count   = 0;
static float      s_duration    = 0.0f;   // seconds
static float      s_fps         = 30.0f;
static bool       s_loaded      = false;
static bool       s_playing     = false;
static float      s_current_time = 0.0f;  // seconds
static uint32_t   s_last_tick   = 0;

// ── Type parsing ──────────────────────────────────────────────────────────────
static AnimObjType parse_type(const char* s) {
    if (strcmp(s, "sphere") == 0) return OBJ_SPHERE;
    if (strcmp(s, "plane")  == 0) return OBJ_PLANE;
    if (strcmp(s, "ambient")== 0) return OBJ_AMBIENT;
    return OBJ_UNKNOWN;
}

// ── Color parsing — handles both "rgb" and "channel" modes ───────────────────
static void parse_color(JsonObject color_obj, float& r, float& g, float& b) {
    const char* mode = color_obj["mode"] | "rgb";
    JsonArray   rgb  = color_obj["rgb"];

    float raw_r = rgb[0] | 0.0f;
    float raw_g = rgb[1] | 0.0f;
    float raw_b = rgb[2] | 0.0f;

    if (strcmp(mode, "channel") == 0) {
        // Channel mode — only one channel is active, driven by rgb[0]
        const char* channel = color_obj["channel"] | "red";
        float       val     = raw_r / 255.0f;

        if (strcmp(channel, "red")   == 0) { r = val; g = 0; b = 0; }
        else if (strcmp(channel, "green") == 0) { r = 0; g = val; b = 0; }
        else if (strcmp(channel, "blue")  == 0) { r = 0; g = 0;   b = val; }
        else { r = val; g = val; b = val; }
    } else {
        // RGB mode — all three channels normalized to 0..1
        r = raw_r / 255.0f;
        g = raw_g / 255.0f;
        b = raw_b / 255.0f;
    }
}

// ── Parse one keyframe state object ──────────────────────────────────────────
static void parse_kf_state(JsonObject state, AnimKeyframe& kf) {
    // Position
    JsonArray pos = state["pos"];
    kf.pos_x = pos[0] | 0.0f;
    kf.pos_y = pos[1] | 0.0f;
    kf.pos_z = pos[2] | 0.0f;

    // Color
    parse_color(state["color"], kf.color_r, kf.color_g, kf.color_b);

    // Visibility
    kf.visible = state["visible"] | true;

    // Params — present for sphere and plane, absent for ambient
    JsonObject params = state["params"];
    if (!params.isNull()) {
        kf.radius        = params["radius"]    | 0.3f;
        kf.sphere_falloff= params["falloff"]   | 0.05f;
        kf.thickness     = params["thickness"] | 0.05f;
        kf.plane_falloff = params["falloff"]   | 0.03f;
        kf.normal_x      = params["normal_x"]  | 0.0f;
        kf.normal_y      = params["normal_y"]  | 0.0f;
        kf.normal_z      = params["normal_z"]  | 1.0f;
    } else {
        // Defaults
        kf.radius        = 0.3f;
        kf.sphere_falloff= 0.05f;
        kf.thickness     = 0.05f;
        kf.plane_falloff = 0.03f;
        kf.normal_x      = 0.0f;
        kf.normal_y      = 0.0f;
        kf.normal_z      = 1.0f;
    }
}

// ── Keyframe interpolation ────────────────────────────────────────────────────
static AnimKeyframe lerp_kf(const AnimKeyframe& a,
                             const AnimKeyframe& b, float t) {
    AnimKeyframe r;
    r.time         = a.time + t * (b.time - a.time);
    r.pos_x        = a.pos_x        + t * (b.pos_x        - a.pos_x);
    r.pos_y        = a.pos_y        + t * (b.pos_y        - a.pos_y);
    r.pos_z        = a.pos_z        + t * (b.pos_z        - a.pos_z);
    r.color_r      = a.color_r      + t * (b.color_r      - a.color_r);
    r.color_g      = a.color_g      + t * (b.color_g      - a.color_g);
    r.color_b      = a.color_b      + t * (b.color_b      - a.color_b);
    r.radius       = a.radius       + t * (b.radius       - a.radius);
    r.sphere_falloff=a.sphere_falloff+t*(b.sphere_falloff - a.sphere_falloff);
    r.thickness    = a.thickness    + t * (b.thickness    - a.thickness);
    r.plane_falloff= a.plane_falloff+ t * (b.plane_falloff- a.plane_falloff);
    r.normal_x     = a.normal_x     + t * (b.normal_x     - a.normal_x);
    r.normal_y     = a.normal_y     + t * (b.normal_y     - a.normal_y);
    r.normal_z     = a.normal_z     + t * (b.normal_z     - a.normal_z);
    r.visible      = a.visible;   // visibility doesn't interpolate — use A's value
    return r;
}

// ── Get interpolated state at a given time (seconds) ─────────────────────────
static AnimKeyframe eval_at_time(const AnimObject& obj, float t) {
    if (obj.kf_count == 0) return AnimKeyframe{};
    if (obj.kf_count == 1) return obj.keyframes[0];

    // Before first keyframe
    if (t <= obj.keyframes[0].time) return obj.keyframes[0];

    // After last keyframe
    if (t >= obj.keyframes[obj.kf_count - 1].time) {
        return obj.keyframes[obj.kf_count - 1];
    }

    // Find the bracket — two keyframes that straddle t
    for (int i = 0; i < obj.kf_count - 1; i++) {
        const AnimKeyframe& ka = obj.keyframes[i];
        const AnimKeyframe& kb = obj.keyframes[i + 1];
        if (t >= ka.time && t <= kb.time) {
            float span = kb.time - ka.time;
            float frac = (span > 0.0f) ? (t - ka.time) / span : 0.0f;
            return lerp_kf(ka, kb, frac);
        }
    }

    return obj.keyframes[obj.kf_count - 1];
}

// ── Sampling ──────────────────────────────────────────────────────────────────
static void sample_object(const AnimObject& obj, float time_s,
                           float* out_r, float* out_g, float* out_b) {
    if (!coords_loaded) return;

    AnimKeyframe f = eval_at_time(obj, time_s);
    if (!f.visible) return;

    for (int i = 0; i < coord_count; i++) {
        float cr = 0, cg = 0, cb = 0;

        if (obj.type == OBJ_SPHERE) {
            float dx   = coords[i].x - f.pos_x;
            float dy   = coords[i].y - f.pos_y;
            float dz   = coords[i].z - f.pos_z;
            float dist = sqrtf(dx*dx + dy*dy + dz*dz);

            if (dist < f.radius + f.sphere_falloff) {
                float atten;
                if (dist <= f.radius) {
                    atten = 1.0f;
                } else {
                    // Soft falloff zone outside the hard radius
                    atten = 1.0f - (dist - f.radius) / f.sphere_falloff;
                    atten = atten * atten;
                }
                cr = f.color_r * atten;
                cg = f.color_g * atten;
                cb = f.color_b * atten;
            }

        } else if (obj.type == OBJ_PLANE) {
            // Arbitrary plane using dot product with normal
            // Signed distance from point to plane:
            // d = dot(point - plane_pos, normal)
            float dx = coords[i].x - f.pos_x;
            float dy = coords[i].y - f.pos_y;
            float dz = coords[i].z - f.pos_z;

            // Normalize normal vector
            float nlen = sqrtf(f.normal_x*f.normal_x +
                               f.normal_y*f.normal_y +
                               f.normal_z*f.normal_z);
            float nx = f.normal_x, ny = f.normal_y, nz = f.normal_z;
            if (nlen > 0.0001f) { nx /= nlen; ny /= nlen; nz /= nlen; }

            float signed_dist = dx*nx + dy*ny + dz*nz;
            float dist        = fabsf(signed_dist);

            if (dist < f.thickness + f.plane_falloff) {
                float atten;
                if (dist <= f.thickness) {
                    atten = 1.0f;
                } else {
                    atten = 1.0f - (dist - f.thickness) / f.plane_falloff;
                    atten = atten * atten;
                }
                cr = f.color_r * atten;
                cg = f.color_g * atten;
                cb = f.color_b * atten;
            }

        } else if (obj.type == OBJ_AMBIENT) {
            cr = f.color_r;
            cg = f.color_g;
            cb = f.color_b;
        }

        // Additive blend
        out_r[i] += cr;
        out_g[i] += cg;
        out_b[i] += cb;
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

    JsonDocument doc;
    DeserializationError err = deserializeJson(doc, f);
    f.close();

    if (err) {
        Serial.printf("anim: JSON parse error: %s\n", err.c_str());
        return false;
    }

    s_duration  = doc["duration"] | 0.0f;
    s_fps       = doc["fps"]      | 30.0f;
    s_obj_count = 0;

    Serial.printf("anim: '%s' duration=%.1fs fps=%.0f\n",
                  (const char*)(doc["name"] | "unnamed"),
                  s_duration, s_fps);

    for (JsonObject track : doc["tracks"].as<JsonArray>()) {
        if (s_obj_count >= ANIM_MAX_OBJS) {
            Serial.println("anim: ANIM_MAX_OBJS reached, ignoring remaining tracks");
            break;
        }

        JsonObject obj_def = track["obj"];
        AnimObject& ao     = s_objects[s_obj_count];

        strncpy(ao.name,   obj_def["name"]   | "unnamed", 31);
        strncpy(ao.obj_id, obj_def["obj_id"] | "",        31);
        ao.type    = parse_type(obj_def["shape"] | "unknown");
        ao.kf_count = 0;

        JsonArray keyframes = track["keyframes"];
        int kf_count = min((int)keyframes.size(), ANIM_MAX_KF);

        for (int k = 0; k < kf_count; k++) {
            JsonObject kf        = keyframes[k];
            AnimKeyframe& akf    = ao.keyframes[ao.kf_count];
            akf.time             = kf["time"] | 0.0f;
            parse_kf_state(kf["state"], akf);
            ao.kf_count++;
        }

        Serial.printf("anim:   track '%s' (%s) %d keyframes\n",
                      ao.name,
                      obj_def["shape"] | "?",
                      ao.kf_count);

        s_obj_count++;
    }

    s_loaded       = true;
    s_current_time = 0.0f;
    Serial.printf("anim: loaded — %d tracks\n", s_obj_count);
    return true;
}

void anim_unload() {
    s_obj_count    = 0;
    s_duration     = 0.0f;
    s_loaded       = false;
    s_playing      = false;
    s_current_time = 0.0f;
}

bool anim_is_loaded()    { return s_loaded; }
bool anim_is_playing()   { return s_playing; }
float anim_duration()    { return s_duration; }
float anim_current_time(){ return s_current_time; }

void anim_play() {
    if (!s_loaded) { Serial.println("anim: nothing loaded"); return; }
    s_playing      = true;
    s_current_time = 0.0f;
    s_last_tick    = millis();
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

    // Clamp delta to avoid big jumps after stalls
    if (delta > 0.1f) delta = 0.1f;

    s_current_time += delta;
    if (s_current_time >= s_duration) {
        s_current_time = 0.0f;   // loop
    }

    // Accumulate all object contributions
    static float r_buf[NUM_LEDS];
    static float g_buf[NUM_LEDS];
    static float b_buf[NUM_LEDS];
    memset(r_buf, 0, sizeof(r_buf));
    memset(g_buf, 0, sizeof(g_buf));
    memset(b_buf, 0, sizeof(b_buf));

    for (int o = 0; o < s_obj_count; o++) {
        sample_object(s_objects[o], s_current_time, r_buf, g_buf, b_buf);
    }

    // Write to LEDs
    for (int i = 0; i < coord_count; i++) {
        leds[i].r = (uint8_t)(min(1.0f, r_buf[i]) * 255.0f);
        leds[i].g = (uint8_t)(min(1.0f, g_buf[i]) * 255.0f);
        leds[i].b = (uint8_t)(min(1.0f, b_buf[i]) * 255.0f);
    }

    FastLED.show();
}