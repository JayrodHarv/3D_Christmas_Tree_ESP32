#include "anim_player.h"
#include "scene.h"
#include "../effects/effects.h"
#include <mutex>

namespace {
std::mutex playerLock;
scene::Movie movie{};
scene::Renderer<MAX_TREE_LEDS> renderer;
String title;
bool playing=false,paused=false;
double elapsed=0;
uint32_t lastTick=0,runSeed=0;

// Preserve the native trail separately so keyframed objects cannot smear into it.
CRGB trail[MAX_TREE_LEDS];
void prepare() {
    static_assert(FX_SOLID+1==background::randomColor,"Background order changed");
    paused=false;
    uint32_t nextSeed=esp_random()&0x7fffffff;
    for(int i=0;i<movie.count;i++) {
        auto& m=movie.tracks[i].rule;
        if(m && m->fresh) m->seed^=runSeed^nextSeed;
    }
    runSeed=nextSeed;
    int base=movie.base;
    if(base==background::randomColor) {solid_color=CHSV(random8(),255,255);base=FX_SOLID;}
    else if(base==FX_SOLID) solid_color=CRGB::White;
    effects_prepare(base<0?FX_OFF:Effect(base));
    fill_solid(trail,treeSettings.ledCount,CRGB::Black);
    if(movie.count) renderer.normalize(coords,coord_count);
}

// Build a candidate without holding the LED loop lock or losing a working scene.
const char* loadFile(const String& path,const String& name,bool start) {

    File file=LittleFS.open(path,"r");
    if(!file) return "Animation not found";
    JsonDocument doc;
    auto error=deserializeJson(doc,file);
    file.close();
    if(error) return error==DeserializationError::NoMemory ? "Project too large for playback memory" : "Invalid animation JSON";
    scene::Movie next{};
    if(const char* issue=next.load(doc)) return issue;
    if(start && (next.count || next.base==FX_PLANE) && (!coords_loaded || !coord_count)) return "Upload LED coordinates first";
    std::lock_guard<std::mutex> guard(playerLock);
    movie=std::move(next);runSeed=0;
    title=name;
    if(start) prepare();
    playing=start;elapsed=0;lastTick=millis();
    return nullptr;
}
}

const char* anim_start(const String& path,const String& name) {return loadFile(path,name,true);}
bool anim_load() {return loadFile(ANIM_PATH,"anim",false)==nullptr;}
void anim_unload() {
    std::lock_guard<std::mutex> guard(playerLock);
    movie=scene::Movie{};playing=false;elapsed=0;title="";
}
void anim_play() {
    std::lock_guard<std::mutex> guard(playerLock);
    if(movie.count ? (!coords_loaded || !coord_count) : movie.base<0) return;
    prepare();
    playing=true;elapsed=0;lastTick=millis();
}
void anim_stop() {std::lock_guard<std::mutex> guard(playerLock);playing=false;}
bool anim_is_loaded() {std::lock_guard<std::mutex> guard(playerLock);return movie.count!=0 || movie.base>=0;}
bool anim_is_playing() {std::lock_guard<std::mutex> guard(playerLock);return playing;}
String anim_now_playing() {std::lock_guard<std::mutex> guard(playerLock);return playing?title:String();}
float anim_duration() {std::lock_guard<std::mutex> guard(playerLock);return movie.duration;}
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
    // Re-show the held LEDs so brightness remains adjustable without advancing effects.
    if(paused) {FastLED.show();return;}
    uint32_t now=millis();
    const float delta=(now-lastTick)*.001f*playback_speed();
    elapsed+=delta;
    lastTick=now;
    if(movie.base>=0) {
        if(movie.count) memcpy(leds,trail,treeSettings.ledCount*sizeof(CRGB));
        effects_render(delta);
        if(!movie.count) {FastLED.show();return;}
        memcpy(trail,leds,treeSettings.ledCount*sizeof(CRGB));
        for(int i=0;i<renderer.size;i++) for(int c=0;c<3;c++) renderer.pixels[i][c]=leds[i][c];
    }
    renderer.render(movie,fmod(elapsed,movie.duration),movie.base>=0,elapsed);
    for(int i=0;i<renderer.size;i++) {
        const float* rgb=renderer.pixels[i];
        leds[i]=CRGB(uint8_t(rgb[0]+.5f),uint8_t(rgb[1]+.5f),uint8_t(rgb[2]+.5f));
    }
    for(int i=renderer.size;i<treeSettings.ledCount;i++) leds[i]=CRGB::Black;
    FastLED.show();
}