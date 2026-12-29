#pragma once
#include <ArduinoJson.h>
#include <cmath>
#include <initializer_list>
#include <cstdint>
#include <cstring>
#include <memory>
#include <new>
#include <cstdlib>

// Shared by the streaming upload validator and native player. No LED data in a rule.
namespace motion {
struct Field {const char* name;const char* shape;int id;float low,high;};
constexpr Field fields[]={
    {"x","",0,0,1},{"y","",1,0,1},{"z","",2,0,1},{"opacity","",3,0,1},
    {"radius","sphere",4,0.01f,1.5f},
    {"falloff","sphere",5,0.001f,0.5f},
    {"thickness","plane",6,0.001f,1.5f},
    {"yaw_deg","plane",7,-360.f,360.f},
    {"pitch_deg","plane",8,-360.f,360.f},
    {"base_radius","cone",9,0.01f,1.5f},
    {"height","cone",10,0.01f,2.0f},
    {"falloff","cone",5,0.001f,0.3f},
    {"dir_x","cone",11,-1.f,1.f},
    {"dir_y","cone",12,-1.f,1.f},
    {"dir_z","cone",13,-1.f,1.f},
    {"radius","spiral",4,0.01f,1.5f},
    {"height","spiral",10,0.01f,3.0f},
    {"turns","spiral",14,0.5f,20.0f},
    {"tube_radius","spiral",15,0.001f,0.3f},
    {"falloff","spiral",5,0.001f,0.3f},
    {"phase","spiral",16,-360.f,360.f},
    {"color","",17,0,360}
};
enum Mode {Range,Choice,Sine,Noise,Ramp,Palette,Hsv};
enum Trigger {Loop,Start,Interval,Keyframe};
struct Driver {
    int target,mode,trigger,count;
    float lo,hi,seconds,saturation,brightness,values[8];
};
struct Rule {
    uint32_t seed;
    bool fresh=false,angled=false,randomDelay=false,randomSpeed=false;
    double period,gap,trail;
    int loop,direction,mask=0,count;
    std::unique_ptr<Driver[]> drivers;
};
inline int option(JsonVariant v,std::initializer_list<const char*> options) {
    int i=0;
    for(auto s:options) {if(v==s) return i;++i;}
    return -1;
}
inline bool number(JsonVariant v,float low,float high) {
    return v.is<float>() && v.as<float>()>=low && v.as<float>()<=high;
}
inline bool validPalette(JsonVariant list) {
    if(!list.is<JsonArray>() || !list.size() || list.size()>8) return false;
    for(JsonVariant item:list.as<JsonArray>()) {
        const char* v=item|"";
        if(strlen(v)!=7 || *v!='#' || strspn(v+1,"0123456789abcdefABCDEF")!=6) return false;
    }
    return true;
}
inline bool parse(JsonObject m,const char* shape,Rule& rule) {
    if(!m["seed"].is<int>() || m["seed"].as<int>()<0 || !number(m["period"],.05f,3600) ||
       !number(m["gap"],0,3600) || !number(m["trail"],0,30)) return false;
    if(m["fresh"].is<JsonVariant>() && !m["fresh"].is<bool>()) return false;
    if(m["randomDelay"].is<JsonVariant>() && !m["randomDelay"].is<bool>()) return false;
    if(m["randomSpeed"].is<JsonVariant>() && !m["randomSpeed"].is<bool>()) return false;
    rule.randomSpeed=m["randomSpeed"]|false;
    rule.randomDelay=m["randomDelay"]|false;
    rule.fresh=m["fresh"]|false;
    rule.seed=m["seed"].as<uint32_t>();rule.period=m["period"].as<double>();
    rule.gap=m["gap"].as<double>();rule.trail=m["trail"].as<double>();
    rule.loop=option(m["loop"],{"repeat","pingpong","once"});
    if(rule.loop<0) return false;
    if(m["sweep"].is<JsonVariant>()) {
        JsonObject sweep=m["sweep"];
        rule.direction=option(sweep["direction"],{"forward","reverse","random"});
        rule.mask=1+option(sweep["axes"],{"x","y","xy","z","xz","yz","xyz"});
        rule.angled=sweep["axes"]=="angle" && !strcmp(shape,"plane");
        if((!rule.mask && !rule.angled) || rule.direction<0) return false;
    }
    JsonArray drivers=m["drivers"];
    if(drivers.isNull() || drivers.size()>12) return false;
    rule.count=drivers.size();
    if(rule.count) {
        rule.drivers.reset(new(std::nothrow) Driver[rule.count]{});
        if(!rule.drivers) return false;
    }
    uint32_t used=0;
    for(int i=0;i<rule.count;i++) {
        Driver& d=rule.drivers[i];JsonObject item=drivers[i];
        const Field* field=nullptr;
        for(auto& f:fields) if(item["target"]==f.name && (!*f.shape || !strcmp(shape,f.shape))) {field=&f;break;}
        if(!field || (used&(1u<<field->id))) return false;
        d.target=field->id;used|=1u<<d.target;
        d.mode=option(item["mode"],{"range","choice","sine","noise","ramp","palette","hsv"});
        d.trigger=option(item["trigger"],{"loop","start","interval","key"});
        if(d.mode<0 || d.trigger<0 || (d.target==17)!=(d.mode>=Palette)) return false;
        d.seconds=1;
        if(d.trigger==Interval || d.mode==Sine || d.mode==Noise) {
            if(!number(item["seconds"],.05f,3600)) return false;
            d.seconds=item["seconds"].as<float>();
        }
        if(d.mode==Choice || d.mode==Palette) {
            JsonArray list=item["values"];
            if(!list.size() || list.size()>8) return false;
            if(d.mode==Palette && !validPalette(item["values"])) return false;
            d.count=list.size();
            for(int j=0;j<d.count;j++) {
                if(d.mode==Palette) {
                    const char* v=list[j]|"";
                    d.values[j]=strtoul(v+1,nullptr,16);
                } else {
                    if(!number(list[j],field->low,field->high)) return false;
                    d.values[j]=list[j].as<float>();
                }
            }
        } else {
            if(!number(item["lo"],field->low,field->high)||!number(item["hi"],field->low,field->high)) return false;
            d.lo=item["lo"].as<float>();d.hi=item["hi"].as<float>();
            if(d.mode==Hsv) {
                if(!number(item["saturation"],0,1) || !number(item["value"],0,1)) return false;
                d.saturation=item["saturation"].as<float>();d.brightness=item["value"].as<float>();
            }
        }
    }
    return true;
}
// Counter-based samples match Math.imul in the editor; seeking never consumes a draw.
inline float sample(uint32_t seed,uint32_t stream,uint32_t event) {
    uint32_t x=seed+(stream+1)*0x9e3779b9u+event*0x85ebca6bu;
    x=(x^(x>>16))*0x7feb352du;x=(x^(x>>15))*0x846ca68bu;
    return ((x^(x>>16))>>8)/16777216.f;
}
struct Bounds {float low[3],span[3];};
struct Clock {uint32_t cycle;double local;};
inline Clock clock(const Rule& m,double time) {
    double total=m.period+m.trail+m.gap;
    uint32_t cycle=m.loop==2?0:uint32_t(floor(time/total+1e-7));
    // Shift each pass inside its own gap so random access stays deterministic.
    double delay=m.randomDelay?m.gap*sample(m.seed,21,cycle):0.;
    const double speed=m.randomSpeed?1.+1.5*sample(m.seed,23,cycle):1.;
    return {cycle,(fmax(0.,time-cycle*total)-delay)*speed};
}
}