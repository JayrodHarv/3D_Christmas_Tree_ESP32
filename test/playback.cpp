// Compile with ArduinoJson headers; see test/playback.js.
#include <fstream>
#include <iostream>
#include <cassert>
#include "../src/anim/scene.h"
int main(int argc,char** argv) {
    using namespace scene;
    static Renderer<550> renderer;
    if(argc==2 && std::string(argv[1])=="--motion") {
        JsonDocument data;
        assert(!deserializeJson(data,std::cin));
        Vec coords[550];int n=0;
        for(JsonArray p:data["points"].as<JsonArray>()) {
            assert(n<550);coords[n++]={p[0].as<float>(),p[1].as<float>(),p[2].as<float>()};
        }
        renderer.normalize(coords,n);
        Movie movie{};assert(!movie.load(data));
        for(double time:data["times"].as<JsonArray>()) {
            renderer.render(movie,fmod(time,movie.duration),time);
            for(int i=0;i<n;i++) for(float v:renderer.pixels[i]) std::cout<<v<<' ';
        }
        return 0;
    }
    JsonDocument map;
    std::ifstream input("corrected.json");
    assert(!deserializeJson(map,input));
    Vec coords[550]; int n=0;
    for(JsonObject point:map["leds"].as<JsonArray>())
        coords[n++]={point["x"],point["y"],point["z"]};
    renderer.normalize(coords,n);
    Movie movie;
    assert(movie.load(map)!=nullptr);
    JsonDocument preset;
    assert(!deserializeJson(preset,R"({"duration":5,"tracks":[],"background":"Plane"})"));
    std::ifstream plane("animations/Plane.json");
    std::string raw((std::istreambuf_iterator<char>(plane)),{});
    const struct {const char* name; const char* json;} defaults[]={{"Plane",raw.c_str()}};
    assert(expandBackground(preset,defaults));
    assert(!movie.load(preset) && movie.spatial && movie.count==1);
    assert(movie.tracks[0].keys[0].layer==-1);
    preset["background"]="unknown";assert(!expandBackground(preset,defaults));
    Key coneKey{};coneKey.dir={0,0,-1};coneKey.height=.6f;coneKey.radius=.3f;coneKey.falloff=.04f;
    coneKey.channel=6;prepare(coneKey,cone,0.5f,renderer.path);
    assert(coneKey.rgb[0]==0 && coneKey.rgb[1]==255 && coneKey.rgb[2]==255);
    assert(light({0,0,-.5f},cone,coneKey,renderer.path)==1);
    assert(light({0,0,.1f},cone,coneKey,renderer.path)==0);
    assert(fabsf(light({.27f,0,-.5f},cone,coneKey,renderer.path)-.5f)<.001f);
    for(int i=1;i<argc;i++) {
        std::ifstream file(argv[i]);JsonDocument doc;
        assert(!deserializeJson(doc,file));
        assert(!movie.load(doc));
        for(int k=0;k<=8;k++) {
            renderer.render(movie,movie.duration*k/8);
            for(int led=0;led<n;led++) for(float v:renderer.pixels[led]) std::cout<<v<<' ';
        }
    }
}
