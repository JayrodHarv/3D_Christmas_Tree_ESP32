#include "anim_player.h"
#include "scene.h"
#include <stock_projects.h>
#include <atomic>
#include <mutex>

namespace {
std::mutex playerLock;
scene::Movie movie{};
scene::Renderer<MAX_TREE_LEDS> renderer;
String title;
bool playing=false,paused=false;
double elapsed=0;
uint32_t lastTick=0,runSeed=0;

std::atomic<unsigned> speedPercent{100};
void prepare() {
    paused=false;
    uint32_t nextSeed=esp_random()&0x7fffffff;
    for(int i=0;i<movie.count;i++) {
        auto& m=movie.tracks[i].rule;
        if(m && m->fresh) m->seed^=nextSeed;
    }
    runSeed=nextSeed;
    // Full-tree and strand-only tracks also work before a map is installed.
    if(coords_loaded) renderer.normalize(coords,coord_count);
    else {
        renderer.size=treeSettings.ledCount;
        renderer.box={};
        for(int i=0;i<renderer.size;i++) renderer.points[i]={0,0,0};
    }
}
}
float playback_speed() {return speedPercent.load()*.01f;}
void set_playback_speed(float speed) {speedPercent.store(unsigned(lroundf(speed*100)));}

// Build a candidate without holding the LED loop lock or losing a working scene.
const char* anim_start(const String& path,const String& name) {

    File file=LittleFS.open(path,"r");
    if(!file) return "Animation not found";
    JsonDocument doc;
    auto error=deserializeJson(doc,file);
    file.close();
    if(error) return error==DeserializationError::NoMemory ? "Project too large for playback memory" : "Invalid animation JSON";
    if(!scene::expandBackground(doc,stock::projects)) return "Invalid legacy background";
    scene::Movie next{};
    if(const char* issue=next.load(doc)) return issue;
    if(next.spatial && (!coords_loaded || !coord_count)) return "Upload LED coordinates first";
    std::lock_guard<std::mutex> guard(playerLock);
    movie=std::move(next);
    title=name;
    prepare();
    playing=true;elapsed=0;lastTick=millis();
    return nullptr;
}

void anim_unload() {
    std::lock_guard<std::mutex> guard(playerLock);
    movie=scene::Movie{};playing=false;elapsed=0;title="";
    FastLED.clear(true);
}
bool anim_is_playing() {std::lock_guard<std::mutex> guard(playerLock);return playing;}
String anim_now_playing() {std::lock_guard<std::mutex> guard(playerLock);return playing?title:String();}
float anim_current_time() {std::lock_guard<std::mutex> guard(playerLock);return movie.duration>0?fmod(elapsed,movie.duration):0;}

bool anim_pause(bool hold) {
    std::lock_guard<std::mutex> guard(playerLock);
    if(!playing) return false;
    if(paused && !hold) lastTick=millis(); // Never integrate time spent on hold.
    paused=hold;
    return true;
}
bool anim_is_paused() {
    std::lock_guard<std::mutex> guard(playerLock);
    return playing && paused;
}
uint32_t anim_seed() {std::lock_guard<std::mutex> guard(playerLock);return runSeed;}
double anim_elapsed() {std::lock_guard<std::mutex> guard(playerLock);return elapsed;}
void anim_tick() {
    std::lock_guard<std::mutex> guard(playerLock);
    if(!playing) return;
    // Re-show the held LEDs so brightness remains adjustable without advancing playback.
    if(paused) {FastLED.show();return;}
    uint32_t now=millis();
    const float delta=(now-lastTick)*.001f*playback_speed();
    elapsed+=delta;
    lastTick=now;
    renderer.render(movie,fmod(elapsed,movie.duration),elapsed);
    for(int i=0;i<renderer.size;i++) {
        const float* rgb=renderer.pixels[i];
        leds[i]=CRGB(uint8_t(rgb[0]+.5f),uint8_t(rgb[1]+.5f),uint8_t(rgb[2]+.5f));
    }
    for(int i=renderer.size;i<treeSettings.ledCount;i++) leds[i]=CRGB::Black;
    FastLED.show();
}
