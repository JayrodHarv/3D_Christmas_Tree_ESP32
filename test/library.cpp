// Host tests: g++ -std=c++17 -I.pio/libdeps/esp32dev/ArduinoJson/src test/library.cpp -o ...
#include <cassert>
#include <fstream>
#include <sstream>
#include "../src/web/animation_file.h"
int main() {
    using namespace animation_file;
    assert(titleCase("Spinning Plane") && titleCase("3 Stars"));
    for(auto n:{"spinning_plane","Spinning  Plane","Spinning plane","Spinning-Plane","BLUE"}) assert(!titleCase(n));
    assert(validName("Winter lights-1_2"));
    std::ifstream sweep("animations/Random Plane Scan.json");assert(validProject(sweep));
    std::istringstream invalidMotion(R"({"duration":2,"tracks":[{"obj":{"shape":"plane"},"motion":{"period":0}}]})");
    assert(!validProject(invalidMotion));
    std::istringstream good(R"({"duration":5,"tracks":[],"background":"Plane"})");
    std::istringstream bad(R"({"duration":5,"tracks":[],"background":"unknown"})");
    auto known=[](const char* name){return !strcmp(name,"Plane");};
    assert(validProject(good,known) && !validProject(bad,known));
    for (auto name : {"", "../anim", "x/y", "x.json", " bad", "bad ", "anim?", "abcdefghijklmnopqrstuvwxyz123456789"})
        assert(!validName(name));
    for (auto name : {"Rainbow", "Spiral", "Twinkle", "Wave", "Spectrum", "Random Color", "Plane", "Spinning Plane", "Spheres", "Candy Cane Swirl", "Plane And Sphere"}) {
        std::ifstream f(std::string("animations/")+name+".json");
        assert(validProject(f));
    }
    for (auto text : {"{}", "{\"duration\":1,\"tracks\":{}}", "{\"duration\":0,\"tracks\":[]}", "{\"duration\":2,\"tracks\":[]}extra", "{\"duration\":1,\"tracks\":[{}]}"}) {
        std::istringstream f(text);assert(!validProject(f));
    }
}