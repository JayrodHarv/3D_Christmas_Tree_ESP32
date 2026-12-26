#include "fx_scheduler.h"
#include "../anim/anim_player.h"
#include "../anim/shuffle.h"
#include "../scan/scan.h"
#include <mutex>

namespace {
std::mutex queueLock;
Shuffle<String> queue;
bool running=false,shuffled=false,dirty=true;
uint32_t intervalMs=0; // Initialized after reading NVS.
std::vector<String> names;

// Do not scan LittleFS on every status poll. Saves invalidate the catalog.
void refresh() {
    if(dirty) {names=animation_names();dirty=false;}
}
size_t roll(size_t n) {return random(n);}
int position(const String& current,int direction) {
    auto it=std::find(names.begin(),names.end(),current);
    if(it==names.end()) return direction>0 ? -1 : 0;
    return it-names.begin();
}
uint32_t started=0,pausedAt=0;
uint32_t queueTime() {return anim_is_paused()?pausedAt:millis();}
String resumeName="Spiral";
bool resumeAuto=false;
std::vector<String> past,future;
void remember(std::vector<String>& stack,const String& name) {
    if(!name.length()) return;
    if(stack.size()>=32) stack.erase(stack.begin());
    stack.push_back(name);
}

const char* startFile(const String& name,bool record=true) {
    if(scan_state()!=SCAN_IDLE) return "Stop the LED scan before playing";
    const String previous=anim_now_playing();
    if(auto error=anim_start(animation_path(name),name)) return error;
    if(record && name!=previous) {
        remember(past,previous);
        future.clear();
    }
    resumeName=name;
    started=queueTime();
    return nullptr;
}

bool advance(int direction) {
    if(scan_state()!=SCAN_IDLE) return false;
    refresh();
    String current=anim_now_playing();
    auto& stack=direction<0?past:future;
    while(!stack.empty()) {
        String candidate=stack.back();stack.pop_back();
        if(candidate!=current && !startFile(candidate,false)) {
            remember(direction<0?future:past,current);
            return true;
        }
    }
    if(direction>0 && shuffled) direction=0;
    int count=names.size();
    int pos=position(current,direction);
    // A bad file or missing LED map must not stall the loop or stop a good scene.
    // A partial bag can end with invalid files. Allow one full round after it.
    const int limit=direction?count:2*count;
    for(int attempt=0;attempt<limit;attempt++) {
        pos=(pos+direction+count)%count;
        String name=direction ? names[pos] : queue.take(names,current,roll);
        if(name==current && count>1) continue;
        if(!startFile(name,direction>=0)) {
            // With no older history, walk backward in catalog order, not back
            // and forth between the same pair. Next retraces this path too.
            if(direction<0) remember(future,current);
            return true;
        }
    }
    // Keep a lone playable scene running if every other file failed.
    return current.length() && !startFile(current);
}
}

const char* scheduler_play(const String& name) {
    std::lock_guard<std::mutex> guard(queueLock);
    const char* error=startFile(name);
    if(!error && shuffled) queue.consume(name);
    return error;
}
bool scheduler_step(int direction) {
    std::lock_guard<std::mutex> guard(queueLock);
    return advance(direction);
}
bool scheduler_pause(bool hold) {
    std::lock_guard<std::mutex> guard(queueLock);
    if(!anim_is_playing()) return false;
    if(hold==anim_is_paused()) return true;
    if(!anim_pause(hold)) return false;
    if(hold) pausedAt=millis();
    else started+=millis()-pausedAt; // Keep the same remaining autoplay interval.
    return true;
}
void scheduler_power() {
    std::lock_guard<std::mutex> guard(queueLock);
    if(scan_state()!=SCAN_IDLE || anim_is_playing() || current_effect!=FX_OFF) {
        resumeAuto=running;running=false;
        if(scan_state()!=SCAN_IDLE) scan_stop();
        effects_set(FX_OFF);
    } else {
        const bool ready=!startFile(resumeName,false) || advance(1);
        running=ready && resumeAuto;
        resumeAuto=false;
    }
}
bool scheduler_start() {
    std::lock_guard<std::mutex> guard(queueLock);
    if(scan_state()!=SCAN_IDLE) return false;
    running=anim_is_playing() || advance(1);
    started=queueTime();
    return running;
}
void scheduler_stop() {
    std::lock_guard<std::mutex> guard(queueLock);
    running=false;
}
bool scheduler_is_running() {
    std::lock_guard<std::mutex> guard(queueLock);
    return running;
}
void scheduler_library_changed() {
    std::lock_guard<std::mutex> guard(queueLock);
    dirty=true;
}
static void setShuffle(bool enabled) {
    if(enabled!=shuffled) {
        future.clear();
        queue=Shuffle<String>{};
        if(enabled) {
            refresh();
            String current=anim_now_playing();
            queue.peek(names,current,roll);
            queue.consume(current);
        }
    }
    shuffled=enabled;
}
void scheduler_shuffle(bool enabled) {
    std::lock_guard<std::mutex> guard(queueLock);
    setShuffle(enabled);
}
void scheduler_toggle_shuffle() {
    std::lock_guard<std::mutex> guard(queueLock);
    setShuffle(!shuffled);
}
void scheduler_duration(uint32_t seconds) {
    std::lock_guard<std::mutex> guard(queueLock);
    intervalMs=seconds*1000;
    started=queueTime();
}
void scheduler_status(JsonDocument& doc) {
    std::lock_guard<std::mutex> guard(queueLock);
    refresh();
    String current=anim_now_playing();
    String next;
    if(!future.empty()) next=future.back();
    else if(!names.empty()) next=shuffled ? queue.peek(names,current,roll)
        : names[(position(current,1)+1)%names.size()];
    uint32_t elapsed=queueTime()-started;
    doc["paused"]=anim_is_paused();
    doc["powered"]=current.length()>0 || current_effect!=FX_OFF || scan_state()!=SCAN_IDLE;
    doc["position_seconds"]=anim_current_time();
    doc["elapsed_seconds"]=anim_elapsed();
    doc["run_seed"]=anim_seed();
    doc["animation"]=current;
    doc["next_animation"]=next;
    doc["shuffle"]=shuffled;
    doc["scheduler_running"]=running;
    doc["interval_seconds"]=intervalMs/1000;
    doc["time_remaining_ms"]=!running || elapsed>=intervalMs ? 0 : intervalMs-elapsed;
}
void scheduler_tick() {
    // Do not block frame updates while a web request parses a candidate.
    std::unique_lock<std::mutex> guard(queueLock,std::try_to_lock);
    if(!guard.owns_lock()) return;
    if(running && !anim_is_paused() && millis()-started>=intervalMs && !advance(1)) running=false;
}
