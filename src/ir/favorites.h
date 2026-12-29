#pragma once
#include <array>
#include <string>
#include "../web/animation_file.h"

namespace remote {
struct Favorites {
    std::array<std::string,9> names{{"Random Color","Spiral","Rainbow","Twinkle","Wave",
                                     "Plane","Spectrum","Violet Glint",""}};
    std::string encode() const {
        JsonDocument doc;
        for(const auto& name:names) doc.add(name);
        std::string result;
        if(!doc.overflowed()) serializeJson(doc,result);
        return result;
    }
    bool decode(const char* json) {
        JsonDocument doc;
        if(deserializeJson(doc,json) || !doc.is<JsonArray>() || doc.size()!=names.size()) return false;
        decltype(names) next;
        for(size_t i=0;i<names.size();i++) {
            if(!doc[i].is<const char*>()) return false;
            JsonString value=doc[i].as<JsonString>();
            if(value.size()!=strlen(value.c_str()) || (value.size() && !animation_file::validName(value.c_str()))) return false;
            next[i]=value.c_str();
        }
        names=std::move(next);
        return true;
    }
};
}
