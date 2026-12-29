#pragma once
#include <ArduinoJson.h>
#include <string>
#include <cmath>

// Fixed storage ceiling, distinct from the length sent to FastLED at boot.
constexpr int MAX_TREE_LEDS=1024;
struct TreeSettings {
    int ledCount=550,brightness=40,step=20,fps=60,autoplay=30;
    int scanMs=500,scanBrightness=255;
    double spacing=200;

    std::string encode() const {
        JsonDocument d;
        d["version"]=2;d["ledCount"]=ledCount;d["brightness"]=brightness;
        d["step"]=step;d["fps"]=fps;d["autoplay"]=autoplay;
        d["scanMs"]=scanMs;d["scanBrightness"]=scanBrightness;
        d["spacing"]=spacing;
        std::string out;
        if(!d.overflowed()) serializeJson(d,out);
        return out;
    }
    // Reject the whole record, never partially replace a known good configuration.
    bool decode(const char* json) {
        JsonDocument d;
        if(deserializeJson(d,json) || !d.is<JsonObject>()) return false;
        auto integer=[&](const char* name,int lo,int hi){
            return d[name].is<int>() && d[name].as<int>()>=lo && d[name].as<int>()<=hi;
        };
        // Read existing NVS records, dropping retired fixed-camera options on save.
        if(integer("version",1,1)) {
            if(d.size()!=11 || !integer("settle",0,10000) || !integer("rotation",-1,1) || d["rotation"]==0) return false;
        } else if(!integer("version",2,2) || d.size()!=9) return false;
        if(!integer("ledCount",1,MAX_TREE_LEDS) ||
           !integer("brightness",10,255) || !integer("step",1,245) ||
           !integer("fps",10,120) || !integer("autoplay",1,3600) ||
           !integer("scanMs",0,60000) || !integer("scanBrightness",1,255) ||
           !d["spacing"].is<double>() || !std::isfinite(d["spacing"].as<double>()) ||
           d["spacing"].as<double>()<1 || d["spacing"].as<double>()>1000000) return false;
        ledCount=d["ledCount"];brightness=d["brightness"];step=d["step"];fps=d["fps"];
        autoplay=d["autoplay"];scanMs=d["scanMs"];scanBrightness=d["scanBrightness"];
        spacing=d["spacing"];
        return true;
    }
};
extern const TreeSettings& treeSettings;
void loadTreeSettings();
bool storeTreeSettings(const TreeSettings& next);