#pragma once
#include "background.h"
// Hardware-independent Tree Studio playback. No allocation during rendering.
#include <ArduinoJson.h>
#include <cmath>
#include <memory>
#include <new>
#include <cstring>

namespace scene {
constexpr int maxTracks=32, maxKeys=64;
constexpr float rad=0.01745329252f;
struct Vec { float x,y,z; };
enum Shape { sphere, plane, cone, spiral, ambient };
struct Key {
    float time;
    Vec pos;
    float rgb[3];
    float radius,falloff,height,tube,turns,phase,yaw,pitch;
    Vec dir;
    int layer,channel;
    bool visible,angles;
};
inline Key parse(JsonObject s, Shape shape, float time) {
    Key k{}; k.time=time;
    JsonArray pos=s["pos"]; JsonObject p=s["params"], color=s["color"];
    k.pos={pos[0]|0.f,pos[1]|0.f,pos[2]|.5f};
    k.visible=s["visible"]|true; k.layer=s["layer"]|0;
    JsonArray rgb=color["rgb"];
    for(int i=0;i<3;i++) k.rgb[i]=rgb[i]|(i==0?255.f:0.f);
    if(color["mode"]=="channel") {
        const char* ch=color["channel"]|"channel1";
        if(strlen(ch)==8 && !strncmp(ch,"channel",7) && ch[7]>='1' && ch[7]<='6') k.channel=ch[7]-'0';
        else { // Legacy named channels use the first component as intensity.
            float value=k.rgb[0];
            k.rgb[0]=strcmp(ch,"green") && strcmp(ch,"blue") ? value:0;
            k.rgb[1]=strcmp(ch,"red") && strcmp(ch,"blue") ? value:0;
            k.rgb[2]=strcmp(ch,"red") && strcmp(ch,"green") ? value:0;
        }
    }
    k.radius=shape==cone ? (p["base_radius"]|.3f) : (p["radius"]|(shape==sphere?.2f:.3f));
    k.falloff=p["falloff"]|(shape==cone?.04f:shape==spiral?.03f:.05f);
    k.height=p["height"]|(shape==cone?.6f:.8f);
    k.tube=shape==plane ? (p["thickness"]|.05f) : (p["tube_radius"]|.05f);
    k.turns=p["turns"]|3.f; k.phase=p["phase"]|0.f;
    k.angles=!p["pitch_deg"].isNull() || !p["yaw_deg"].isNull();
    k.yaw=p["yaw_deg"]|0.f;k.pitch=p["pitch_deg"]|0.f;
    if(shape==plane) k.dir={p["normal_x"]|0.f,p["normal_y"]|0.f,p["normal_z"]|1.f};
    else k.dir={p["dir_x"]|0.f,p["dir_y"]|0.f,p["dir_z"]|-1.f};
    return k;
}
inline float mix(float a,float b,float f){return a+(b-a)*f;}
inline Vec mix(Vec a,Vec b,float f){return {mix(a.x,b.x,f),mix(a.y,b.y,f),mix(a.z,b.z,f)};}
struct Track {
    Shape shape;
    int count;
    std::unique_ptr<Key[]> keys;
    Key at(float t) const {
        if(t<=keys[0].time) return keys[0];
        for(int i=1;i<count;i++) if(t<=keys[i].time) {
            const Key& a=keys[i-1];const Key& b=keys[i];
            float f=(t-a.time)/(b.time-a.time);
            Key k=f<.5f?a:b;
            k.pos=mix(a.pos,b.pos,f); k.dir=mix(a.dir,b.dir,f);
            k.radius=mix(a.radius,b.radius,f); k.falloff=mix(a.falloff,b.falloff,f);
            k.height=mix(a.height,b.height,f); k.tube=mix(a.tube,b.tube,f);
            k.turns=mix(a.turns,b.turns,f); k.phase=mix(a.phase,b.phase,f);
            k.yaw=mix(a.yaw,b.yaw,f); k.pitch=mix(a.pitch,b.pitch,f);
            for(int c=0;c<3;c++) k.rgb[c]=nearbyintf(mix(a.rgb[c],b.rgb[c],f));
            return k;
        }
        return keys[count-1];
    }
};
struct Movie {
    int base=-1;
    float duration;
    int count;
    std::unique_ptr<Track[]> tracks;
    const char* load(JsonDocument& doc) {
        duration=doc["duration"]|0.f;
        JsonArray list=doc["tracks"];
        base=background::index(doc["background"].as<const char*>());
        if(base<0 && doc["background"].is<JsonVariant>()) return "Unsupported background";
        if(!(duration>0) || !std::isfinite(duration) || list.isNull()) return "Invalid duration or tracks";
        count=list.size();
        if(!count) return base>=0 ? nullptr : "Add an object or background first";
        if(list.size()>maxTracks) return "Playback supports up to 32 objects";
        tracks.reset(new(std::nothrow) Track[count]);
        if(!tracks) return "Not enough memory for objects";
        int i=0;
        for(JsonObject row:list) {
            Track& tr=tracks[i++];JsonObject obj=row["obj"];
            const char* kind=obj["shape"]|"";
            if(!strcmp(kind,"sphere")) tr.shape=sphere;
            else if(!strcmp(kind,"plane")) tr.shape=plane;
            else if(!strcmp(kind,"cone")) tr.shape=cone;
            else if(!strcmp(kind,"spiral")) tr.shape=spiral;
            else if(!strcmp(kind,"ambient")) tr.shape=ambient;
            else return "Unknown animation shape";
            JsonArray keys=row["keyframes"];
            if(keys.size()>maxKeys) return "Playback supports 64 keys per object";
            tr.count=keys.size()?keys.size():1;tr.keys.reset(new(std::nothrow) Key[tr.count]);
            if(!tr.keys) return "Not enough memory for keyframes";
            if(!keys.size()) tr.keys[0]=parse(obj,tr.shape,0);
            int n=0;
            for(JsonObject key:keys) {
                float time=key["time"]|-1.f;
                if(!key["state"].is<JsonObject>() || time<0 || (n && time<=tr.keys[n-1].time)) return "Invalid keyframe order or state";
                tr.keys[n++]=parse(key["state"],tr.shape,time);
            }
        }
        return nullptr;
    }
};
inline float clamp01(float x){return fminf(1,fmaxf(0,x));}
inline void prepare(Key& k,Shape shape,float phase,Vec* path) {
    if(k.channel==6) {
        const int shift[]={0,4,2};
        for(int i=0;i<3;i++) k.rgb[i]=255*clamp01(fabsf(fmodf(6*phase+shift[i],6)-3)-1);
    } else if(k.channel) {
        static const uint8_t palette[][3]={{255,0,0},{0,255,0},{0,0,255},{255,255,255},{255,153,25}};
        for(int i=0;i<3;i++) k.rgb[i]=palette[k.channel-1][i];
    }
    if(shape==plane && k.angles) {
        // Keep cardinal-angle sign consistent with the browser on the plane boundary.
        const double degree=0.017453292519943295;
        double a=k.pitch*degree,y=k.yaw*degree;
        k.dir={float(sin(a)*cos(y)),float(sin(a)*sin(y)),float(cos(a))};
    } else if(shape==plane || shape==cone) {
        Vec d=k.dir;float len=sqrtf(d.x*d.x+d.y*d.y+d.z*d.z);
        k.dir=len<1e-6f?Vec{0,0,shape==cone?-1.f:1.f}:Vec{d.x/len,d.y/len,d.z/len};
    } else if(shape==spiral) {
        for(int i=0;i<200;i++) {
            float f=i/199.f,a=(f*k.turns*360+k.phase)*rad;
            path[i]={k.radius*cosf(a),k.radius*sinf(a),k.height*f};
        }
    }
}
inline float light(Vec p,Shape shape,const Key& k,const Vec* path) {
    float x=p.x-k.pos.x,y=p.y-k.pos.y,z=p.z-k.pos.z;
    float d=x*k.dir.x+y*k.dir.y+z*k.dir.z;
    float dist=0;
    if(shape==ambient) return 1;
    if(shape==plane) return d<=0 && -d<=k.tube;
    if(shape==sphere) dist=sqrtf(x*x+y*y+z*z)-k.radius;
    if(shape==cone) {
        if(d<0 || d>k.height || k.height<=0) return 0;
        dist=sqrtf(fmaxf(0,x*x+y*y+z*z-d*d))-d/k.height*k.radius;
    }
    if(shape==spiral) {
        // Only samples inside the tube's vertical reach can contribute.
        float reach=k.tube+fmaxf(.001f,k.falloff),best=reach*reach;
        int start=0,end=199;
        if(k.height>0) {
            start=int(fminf(200,fmaxf(0,(z-reach)*199/k.height)));
            end=int(fmaxf(-1,fminf(199,ceilf((z+reach)*199/k.height))));
        }
        for(int i=start;i<=end;i++) {
            float a=x-path[i].x,b=y-path[i].y,c=z-path[i].z;
            float sq=a*a+b*b+c*c;
            if(sq<best) best=sq;
        }
        dist=sqrtf(best)-k.tube;
    }
    return clamp01(1-dist/fmaxf(.001f,k.falloff));
}
template<int N> struct Renderer {
    int size=0;
    Vec points[N],path[200];
    Key states[maxTracks];
    float pixels[N][3],sum[N][3],coverage[N];
    template<class Point> void normalize(const Point* raw,int n) {
        size=0;if(n<=0 || n>N) return;
        float lo[3]={raw[0].x,raw[0].y,raw[0].z},hi[3]={lo[0],lo[1],lo[2]};
        for(int i=0;i<n;i++) {
            float v[]={raw[i].x,raw[i].y,raw[i].z};
            for(int j=0;j<3;j++){lo[j]=fminf(lo[j],v[j]);hi[j]=fmaxf(hi[j],v[j]);}
        }
        float span=fmaxf(hi[0]-lo[0],fmaxf(hi[1]-lo[1],hi[2]-lo[2]))*.5f;
        if(!span) span=1;
        for(int i=0;i<n;i++) points[i]={(raw[i].x-(lo[0]+hi[0])*.5f)/span,(raw[i].y-(lo[1]+hi[1])*.5f)/span,(raw[i].z-lo[2])/span};
        size=n;
    }
    void render(const Movie& movie,float t,bool keepBase=false) {
        if(!keepBase) memset(pixels,0,sizeof pixels);
        int order[maxTracks],n=0;
        for(int i=0;i<movie.count;i++) {
            states[i]=movie.tracks[i].at(t);
            if(!states[i].visible) continue;
            int j=n++;
            while(j && states[order[j-1]].layer>states[i].layer){order[j]=order[j-1];--j;}
            order[j]=i;
        }
        for(int j=0;j<n;) {
            memset(sum,0,sizeof sum);memset(coverage,0,sizeof coverage);
            int layer=states[order[j]].layer;
            while(j<n && states[order[j]].layer==layer) {
                int index=order[j++];Key& k=states[index];Shape shape=movie.tracks[index].shape;
                prepare(k,shape,t/movie.duration,path);
                for(int i=0;i<size;i++) {
                    float b=light(points[i],shape,k,path);
                    coverage[i]=fmaxf(coverage[i],b);
                    for(int c=0;c<3;c++) sum[i][c]+=b*k.rgb[c];
                }
            }
            for(int i=0;i<size;i++) for(int c=0;c<3;c++)
                pixels[i][c]=pixels[i][c]*(1-coverage[i])+fminf(255,sum[i][c]);
        }
        for(int i=0;i<size;i++) for(float& v:pixels[i]) v=fmaxf(0,fminf(255,v));
    }
};
}