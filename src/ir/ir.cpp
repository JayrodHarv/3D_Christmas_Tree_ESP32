#include <IRremote.hpp>
#include <Preferences.h>
#include <mutex>
#include "ir.h"
#include "buttons.h"
#include "favorites.h"
#include "../anim/scheduler.h"
#include "../anim/anim_player.h"
#include "../scan/scan.h"

namespace {
remote::Buttons buttons;
remote::Favorites favorites;
std::mutex favoriteLock;
uint32_t revision=0;
bool pulsing=false;
uint32_t pulseStart=0;

// Called with favoriteLock held. Publish only a verified, complete record.
bool commitFavorites(const remote::Favorites& next) {
    if(next.names==favorites.names) return true;
    const auto value=next.encode();
    Preferences prefs;
    if(value.empty() || !prefs.begin("tree-studio",false)) return false;
    const bool ok=prefs.putString("favorites",value.c_str())==value.size() &&
                  prefs.getString("favorites","")==value.c_str();
    prefs.end();
    if(ok){favorites=next;++revision;}
    return ok;
}

void handle(remote::Action action,int slot) {
    using namespace remote;
    if(action!=Power && scan_is_running()) return;
    switch(action) {
        case Power: scheduler_power();break;
        case Auto:
            if(scheduler_is_running()) scheduler_stop();else scheduler_start();
            break;
        case ShuffleMode: scheduler_toggle_shuffle();break;
        case Pause: scheduler_pause(!anim_is_paused());break;
        case Restart: if(anim_is_playing()) scheduler_play(anim_now_playing());break;
        case Previous: scheduler_step(-1);break;
        case Next: scheduler_step(1);break;
        case Brighter: set_brightness(brightness+treeSettings.step);break;
        case Dimmer: set_brightness(brightness-treeSettings.step);break;
        case NormalSpeed: set_playback_speed(1);break;
        case Slower: case Faster: {
            float rate=playback_speed()+(action==Faster?.1f:-.1f);
            set_playback_speed(fminf(2.f,fmaxf(.25f,rate)));break;
        }
        case Recall: {
            String name;
            {std::lock_guard<std::mutex> lock(favoriteLock);name=favorites.names[slot].c_str();}
            if(name.length()) {
                if(auto error=scheduler_play(name)) Serial.printf("IR favorite %d: %s\n",slot+1,error);
            }
            break;
        }
        case Assign: {
            const String current=anim_now_playing();
            if(!current.length()) return;
            std::lock_guard<std::mutex> lock(favoriteLock);
            auto next=favorites;next.names[slot]=current.c_str();
            if(!commitFavorites(next)){Serial.println("IR favorite save failed");return;}
            // Brief brightness dip, without altering the animation or its clock.
            pulseStart=millis();pulsing=true;
            FastLED.setBrightness(brightness/4);
            Serial.printf("IR favorite %d: %s\n",slot+1,current.c_str());break;
        }
        case None: break;
    }
}
}

uint32_t ir_revision() {
    std::lock_guard<std::mutex> lock(favoriteLock);
    return revision;
}
String ir_snapshot() {
    std::lock_guard<std::mutex> lock(favoriteLock);
    return String("{\"revision\":")+revision+",\"slots\":"+favorites.encode().c_str()+"}";
}
int ir_save(const String& payload,const String& expected) {
    remote::Favorites next;
    if(!next.decode(payload.c_str())) return 422;
    std::lock_guard<std::mutex> lock(favoriteLock);
    if(expected!=String(revision)) return 409;
    for(size_t i=0;i<next.names.size();i++) {
        const auto& name=next.names[i];
        if(!name.empty() && name!=favorites.names[i] && !LittleFS.exists(animation_path(name.c_str()))) return 422;
    }
    return commitFavorites(next)?200:507;
}

void ir_init() {
    Preferences prefs;
    if(prefs.begin("tree-studio",true)) {
        if(prefs.isKey("favorites") && !favorites.decode(prefs.getString("favorites","").c_str()))
            Serial.println("Invalid favorites; using defaults");
        prefs.end();
    }
    IrReceiver.begin(IR_RX_PIN, ENABLE_LED_FEEDBACK);
    Serial.println("IR receiver ready");
}

void ir_tick() {
    const uint32_t now=millis();
    if(pulsing && (scan_is_running() || now-pulseStart>=180)) {
        if(!scan_is_running()) FastLED.setBrightness(brightness);
        pulsing=false;
    }
    if(IrReceiver.decode()) {
        const auto& data=IrReceiver.decodedIRData;
        const int code=data.command;
        const bool repeat=data.flags & IRDATA_FLAGS_IS_REPEAT;
        const bool valid=data.protocol!=UNKNOWN && !(data.flags & IRDATA_FLAGS_WAS_OVERFLOW);
        IrReceiver.resume();
        if(valid) {
            if(!repeat) Serial.printf("IR: 0x%02X\n",code);
            buttons.receive(now,code,repeat,scan_is_running(),handle);
        }
    }
    buttons.tick(now,scan_is_running(),handle);
}
