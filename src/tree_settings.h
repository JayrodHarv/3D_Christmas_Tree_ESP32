#pragma once
#include <ArduinoJson.h>
#include <string>
#include <cmath>

// Fixed storage ceiling, distinct from the length sent to FastLED at boot.
constexpr int MAX_TREE_LEDS=1024;
struct TreeSettings {
    int ledCount=550,brightness=40,step=20,fps=60,autoplay=30;
    int scanMs=500,scanBrightness=255,settle=150,rotation=1;
    double spacing=200;

    std::string encode() const {
        JsonDocument d;
        d["version"]=1;d["ledCount"]=ledCount;d["brightness"]=brightness;
        d["step"]=step;d["fps"]=fps;d["autoplay"]=autoplay;
        d["scanMs"]=scanMs;d["scanBrightness"]=scanBrightness;
        d["settle"]=settle;d["rotation"]=rotation;d["spacing"]=spacing;
        std::string out;
        if(!d.overflowed()) serializeJson(d,out);
        return out;
    }
    // Reject the whole record, never partially replace a known good configuration.
    bool decode(const char* json) {
        JsonDocument d;
        if(deserializeJson(d,json) || !d.is<JsonObject>() || d.size()!=11) return false;
        auto integer=[&](const char* name,int lo,int hi){
            return d[name].is<int>() && d[name].as<int>()>=lo && d[name].as<int>()<=hi;
        };
        if(!integer("version",1,1) || !integer("ledCount",1,MAX_TREE_LEDS) ||
           !integer("brightness",10,255) || !integer("step",1,245) ||
           !integer("fps",10,120) || !integer("autoplay",1,3600) ||
           !integer("scanMs",0,60000) || !integer("scanBrightness",1,255) ||
           !integer("settle",0,10000) || !integer("rotation",-1,1) || d["rotation"]==0 ||
           !d["spacing"].is<double>() || !std::isfinite(d["spacing"].as<double>()) ||
           d["spacing"].as<double>()<1 || d["spacing"].as<double>()>1000000) return false;
        ledCount=d["ledCount"];brightness=d["brightness"];step=d["step"];fps=d["fps"];
        autoplay=d["autoplay"];scanMs=d["scanMs"];scanBrightness=d["scanBrightness"];
        settle=d["settle"];rotation=d["rotation"];spacing=d["spacing"];
        return true;
    }
};
extern const TreeSettings& treeSettings;
void loadTreeSettings();
bool storeTreeSettings(const TreeSettings& next);
