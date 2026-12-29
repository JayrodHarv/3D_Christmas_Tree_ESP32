// Compile with ArduinoJson and the PlatformIO generated include directory.
#include <stock_projects.h>
#include <cassert>
#include <set>
#include <sstream>
#include <iostream>
#include "../src/web/animation_file.h"
#include "../src/anim/scene.h"
int main(int argc,char** argv) {
    std::set<std::string> names;
    for(const auto& p:stock::defaults) {
        assert(animation_file::validName(p.name) && names.insert(p.name).second);
        JsonDocument doc;
        assert(!deserializeJson(doc,p.json));
        assert(doc["name"]==p.name);
        assert(scene::expandBackground(doc,stock::projects));
        scene::Movie movie{};
        if(const char* error=movie.load(doc)) {std::cerr<<p.name<<": "<<error;return 1;}
    }
    assert(names.size()==size_t(argc-1)); // pass animations/*.json
    std::cout<<names.size()<<" playable defaults\n";
}
