// Host test: g++ -std=c++17 -I.pio/libdeps/esp32dev/ArduinoJson/src test/settings.cpp
#include "../src/tree_settings.h"
#include <cassert>
#include <iostream>
int main() {
    TreeSettings defaults, active;
    assert(active.ledCount==550 && active.brightness==40 && active.scanMs==500);
    defaults.ledCount=MAX_TREE_LEDS;
    defaults.spacing=112.5;
    defaults.scanMs=0;
    defaults.fps=45;
    defaults.autoplay=25;
    defaults.brightness=80;
    defaults.step=9;
    defaults.scanBrightness=170;
    auto stored=defaults.encode();
    assert(active.decode(stored.c_str()));
    assert(active.encode()==stored && active.ledCount==MAX_TREE_LEDS && active.scanMs==0);
    JsonDocument legacy;deserializeJson(legacy,stored);
    assert(legacy["version"]==2 && legacy.size()==9);
    legacy["version"]=1;legacy["rotation"]=-1;legacy["settle"]=310;
    std::string old;serializeJson(legacy,old);
    assert(active.decode(old.c_str()) && active.encode()==stored);
    for(auto bad:{"{}","{", "null"})assert(!active.decode(bad));
    for(auto key:{"ledCount","brightness","fps","step","autoplay","spacing","scanMs","scanBrightness","version"}) {
        for(int test=0;test<4;test++) {
            JsonDocument doc;deserializeJson(doc,stored);
            if(test==0)doc.remove(key);
            if(test==1)doc[key]="50";
            if(test==2)doc[key]=-9;
            if(test==3)doc[key]=10000001;
            std::string bad;serializeJson(doc,bad);
            assert(!active.decode(bad.c_str()));assert(active.encode()==stored);
        }
    }
    for(int count:{0,1,550,MAX_TREE_LEDS,MAX_TREE_LEDS+1}) {
        defaults.ledCount=count;assert(active.decode(defaults.encode().c_str())==(count>=1 && count<=MAX_TREE_LEDS));
    }
    std::cout<<"Controller defaults, bounded validation and restart round trip passed\n";
}