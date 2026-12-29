#pragma once
#include <ArduinoJson.h>
#include <cstring>
#include "../anim/motion.h"
#include <cmath>

namespace animation_file {
inline bool validName(const char* s) {
    const size_t n = strlen(s);
    if (!n || n > 32 || s[0] == ' ' || s[n-1] == ' ') return false;
    return strspn(s, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 _-") == n;
}

// Keep legacy names readable and editable. Require Title Case for new paths.
inline bool titleCase(const char* s) {
    if(!validName(s)) return false;
    bool start=true;
    for(; *s; ++s) {
        if(*s==' ') { if(start) return false; start=true; continue; }
        if(!(*s>='0' && *s<='9') && !(start ? (*s>='A' && *s<='Z') : (*s>='a' && *s<='z'))) return false;
        start=false;
    }
    return true;
}

// Parse the envelope and shape types without keeping every LED parameter in RAM.
// The browser validates and normalizes every keyframe before upload.
#ifdef ARDUINO
template<class Input> int readByte(Input& in) { return in.read(); }
#else
inline int readByte(std::istream& in) { return in.get(); }
#endif
template<class Input> bool validProject(Input& in,bool (*legacy)(const char*)=nullptr) {
    JsonDocument filter, doc;
    filter["background"]=true;
    filter["tracks"][0]["motion"]=true;
    filter["tracks"][0]["palette"]=true;
    filter["duration"] = true;
    filter["tracks"][0]["obj"]["shape"] = true;
    if (filter.overflowed() || deserializeJson(doc, in, DeserializationOption::Filter(filter))) return false;
    if(doc["background"].is<JsonVariant>()) {
        const char* name=doc["background"].as<const char*>();
        if(!name || !legacy || !legacy(name)) return false;
    }
    float duration = doc["duration"] | 0.0f;
    if (!(duration > 0) || !std::isfinite(duration) || !doc["tracks"].is<JsonArray>()) return false;
    for (JsonVariant track : doc["tracks"].as<JsonArray>()) {
        const char* shape = track["obj"]["shape"] | "";
        if(track["palette"].is<JsonVariant>() && (strcmp(shape,"ambient") || !motion::validPalette(track["palette"]))) return false;
        if(track["motion"].is<JsonVariant>()) {
            motion::Rule rule;
            if(!motion::parse(track["motion"],shape,rule)) return false;
        }
        if (strcmp(shape,"ambient") && strcmp(shape,"sphere") && strcmp(shape,"plane") && strcmp(shape,"spiral") && strcmp(shape,"cone")) return false;
    }
    int c;
    while ((c = readByte(in)) >= 0) if (!c || !strchr(" \r\n\t", c)) return false;
    return true;
}
}
