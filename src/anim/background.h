#pragma once
#include <cstring>
namespace background {
// Native renderer order matches Effect through FX_SOLID. Random Color uses Solid.
constexpr const char* names[]={"Spiral","Rainbow","Spectrum","Twinkle","Wave","Plane","Solid","Random Color"};
constexpr int randomColor=7;
inline int index(const char* value) {
    if(value) for(int i=0;i<=randomColor;i++) if(!strcmp(names[i],value)) return i;
    return -1;
}
}
