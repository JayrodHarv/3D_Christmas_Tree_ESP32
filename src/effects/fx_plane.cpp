#include "fx_plane.h"
#include <math.h>

#include "effects.h"
#include <mutex>

static std::mutex planeLock;
static uint32_t serial=0;
static float center[3], scale[3];

// ── Axes the plane can sweep along ───────────────────────────────────────────
enum PlaneAxis { AXIS_X, AXIS_Y, AXIS_Z, AXIS_COUNT };

// ── A single sweeping plane ───────────────────────────────────────────────────
struct Plane {
    float    position;    // current position along axis (-1.0 to 1.0)
    float    target;      // destination (+1.0 or -1.0)
    float    direction;   // +1 or -1
    PlaneAxis axis;       // which axis it sweeps along
    CRGB     color;       // color of this plane
    bool     active;      // is this plane currently sweeping
};

static Plane   s_plane;
static bool    s_ready = false;

// ── Get the coordinate value for a given axis ─────────────────────────────────
static float get_axis(int led_index, PlaneAxis axis) {
    switch (axis) {
        case AXIS_X: return coords[led_index].x;
        case AXIS_Y: return coords[led_index].y;
        case AXIS_Z: return coords[led_index].z;
        default:     return 0.0f;
    }
}

// ── Spawn a new plane at a random end of a random axis ────────────────────────
void fx_plane_status(JsonDocument& doc) {
    std::lock_guard<std::mutex> guard(planeLock);
    if (!s_ready) return;
    JsonObject p=doc["plane"].to<JsonObject>();
    p["serial"]=serial;p["axis"]=int(s_plane.axis);
    p["direction"]=s_plane.direction;p["position"]=s_plane.position;
    p["speed"]=PLANE_SPEED;p["width"]=PLANE_THICKNESS;
    p["fade"]=PLANE_FADE_SPEED;p["trail"]=PLANE_TRAIL;
    auto rgb=p["rgb"].to<JsonArray>();
    rgb.add(s_plane.color.r);rgb.add(s_plane.color.g);rgb.add(s_plane.color.b);
}

static void spawn_plane() {
    ++serial;
    s_plane.axis      = (PlaneAxis)random(AXIS_COUNT);
    s_plane.direction = random(2) ? 1.0f : -1.0f;
    s_plane.position  = -s_plane.direction;   // start at the opposite end
    s_plane.target    =  s_plane.direction;   // sweep to this end
    s_plane.color     = CHSV(random8(), 200 + random8(55), 255);
    s_plane.active    = true;

    const char* axis_name[] = {"X", "Y", "Z"};
    Serial.printf("fx_plane: spawning on axis %s direction %+.0f\n",
                  axis_name[s_plane.axis], s_plane.direction);
}

// ── Init ──────────────────────────────────────────────────────────────────────
void fx_plane_init() {
    std::lock_guard<std::mutex> guard(planeLock);
    if (!coords_loaded || !coord_count) { s_ready = false; return; }
    // Raw scanner coordinates are not in the sweep's [-1,1] space.
    for(int a=0;a<3;a++) {
        float lo=get_axis(0,PlaneAxis(a)),hi=lo;
        for(int i=1;i<coord_count;i++) {
            float v=get_axis(i,PlaneAxis(a));lo=fminf(lo,v);hi=fmaxf(hi,v);
        }
        center[a]=(lo+hi)*.5f;scale[a]=hi>lo?2.f/(hi-lo):0;
    }
    s_ready      = true;
    FastLED.clear();
    spawn_plane();
}

// ── Run ───────────────────────────────────────────────────────────────────────
void fx_plane_run(float phase,float delta) {
    std::lock_guard<std::mutex> guard(planeLock);
    if (!s_ready) {
        // Fallback — no coordinates loaded
        fill_rainbow(leds, treeSettings.ledCount, (uint8_t)(phase * 255), 7);
        return;
    }

    // ── Advance plane position ────────────────────────────────────────────────
    s_plane.position += s_plane.direction * PLANE_SPEED * delta;

    // ── Check if plane has reached the other end ──────────────────────────────
    bool finished = s_plane.direction > 0
                    ? s_plane.position >= s_plane.target
                    : s_plane.position <= s_plane.target;

    if (finished) {
        // Let the trail fully fade before spawning next plane
        bool all_dark = true;
        for (int i = 0; i < coord_count; i++) {
            if (leds[i].getLuma() > 10) { all_dark = false; break; }
        }
        if (all_dark) {
            FastLED.clear();
            spawn_plane();
        }
        // While waiting for fade, just fall through and keep fading
    }

    // ── Update LEDs ───────────────────────────────────────────────────────────
    if (PLANE_TRAIL) {
        // Fade all LEDs slightly each frame
        float retained=powf(1.f-PLANE_FADE_SPEED/256.f,delta*treeSettings.fps);
        fadeToBlackBy(leds, treeSettings.ledCount, uint8_t(fminf(255,roundf(256*(1-retained)))));
    }

    for (int i = 0; i < coord_count; i++) {
        float val = (get_axis(i,s_plane.axis)-center[s_plane.axis])*scale[s_plane.axis];
        float dist = fabsf(val - s_plane.position);

        if (dist < PLANE_THICKNESS) {
            // Inside the plane band — brightness based on distance from center
            float brightness = 1.0f - (dist / PLANE_THICKNESS);
            leds[i] = blend(CRGB::Black, s_plane.color,
                            (uint8_t)(brightness * 255));
        } else if (!PLANE_TRAIL) {
            // No trail — LEDs behind the plane turn off
            bool behind = s_plane.direction > 0
                          ? val < s_plane.position - PLANE_THICKNESS
                          : val > s_plane.position + PLANE_THICKNESS;
            if (behind) leds[i] = CRGB::Black;
        }
    }
}