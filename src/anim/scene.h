#pragma once
#include "motion.h"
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
// Full-tree color fields share the same interpolation and layering as shapes.
struct Field {
    float rate,stride,cycles,travel,azimuth,shade,sparkle;
};
struct Key {
    Field field;
    float time;
    float opacity=1,progress=0,band=0;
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
    if(shape==ambient) {
        k.field={p["rate"]|0.f,p["stride"]|0.f,p["cycles"]|0.f,p["travel"]|0.f,
                 p["azimuth"]|0.f,p["shade"]|0.f,p["sparkle"]|0.f};
        return k;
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
    std::unique_ptr<motion::Rule> rule;
    std::unique_ptr<uint32_t[]> palette;
    int colors=0;
    Key at(float t) const {
        if(t<=keys[0].time) return keys[0];
        for(int i=1;i<count;i++) if(t<=keys[i].time) {
            const Key& a=keys[i-1];const Key& b=keys[i];
            float f=(t-a.time)/(b.time-a.time);
            Key k=f<.5f?a:b;
            if(shape==ambient) {
                const auto& x=a.field;const auto& y=b.field;
                k.field={mix(x.rate,y.rate,f),mix(x.stride,y.stride,f),mix(x.cycles,y.cycles,f),
                         mix(x.travel,y.travel,f),mix(x.azimuth,y.azimuth,f),mix(x.shade,y.shade,f),
                         mix(x.sparkle,y.sparkle,f)};
            }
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
// Expand old named backgrounds in memory only. Never rewrite a user's file.
template<class Catalog> bool expandBackground(JsonDocument& doc,const Catalog& projects) {
    if(!doc["background"].is<JsonVariant>()) return true;
    JsonArray tracks=doc["tracks"];
    if(tracks.isNull()) return false;
    for(const auto& p:projects) if(doc["background"]==p.name) {
        JsonDocument source;
        if(deserializeJson(source,p.json)) return false;
        for(JsonObject row:source["tracks"].as<JsonArray>()) {
            row["obj"]["layer"]=-1;
            for(JsonObject k:row["keyframes"].as<JsonArray>()) k["state"]["layer"]=-1;
            if(!tracks.add(row)) return false;
        }
        doc.remove("background");
        return !doc.overflowed();
    }
    return false;
}
struct Movie {
    bool spatial=false;
    float duration;
    int count;
    std::unique_ptr<Track[]> tracks;
    const char* load(JsonDocument& doc) {
        duration=doc["duration"]|0.f;
        JsonArray list=doc["tracks"];
        spatial=false;
        if(doc["background"].is<JsonVariant>()) return "Unsupported background";
        if(!(duration>0) || !std::isfinite(duration) || list.isNull()) return "Invalid duration or tracks";
        count=list.size();
        if(!count) return "Add an object first";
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
            if(tr.shape!=ambient) spatial=true;
            if(row["palette"].is<JsonVariant>()) {
                if(tr.shape!=ambient || !motion::validPalette(row["palette"])) return "Invalid full-tree palette";
                tr.colors=row["palette"].size();
                tr.palette.reset(new(std::nothrow) uint32_t[tr.colors]);
                if(!tr.palette) return "Not enough memory for palette";
                for(int j=0;j<tr.colors;j++) tr.palette[j]=strtoul(row["palette"][j].as<const char*>()+1,nullptr,16);
            }
            if(row["motion"].is<JsonVariant>()) {
                tr.rule.reset(new(std::nothrow) motion::Rule{});
                if(!tr.rule || !motion::parse(row["motion"],kind,*tr.rule)) return "Invalid object motion or insufficient memory";
            }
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
// Resolve in normalized map space. Keyframes remain the editable base pose.
struct Scan { Vec normal; float low,span; };
// Project real LEDs, not bounding-box corners. Trail samples reuse this range.
inline Scan angledScan(const motion::Rule& m,uint32_t cycle,const Vec* points,int size) {
    float yaw=360*rad*motion::sample(m.seed,0,cycle),z=motion::sample(m.seed,20,cycle);
    float r=sqrtf(1-z*z);
    Vec n={r*cosf(yaw),r*sinf(yaw),z};
    float low=INFINITY,high=-INFINITY;
    for(int i=0;i<size;i++) {
        const Vec& p=points[i];
        float d=p.x*n.x+p.y*n.y+p.z*n.z;
        low=fminf(low,d);high=fmaxf(high,d);
    }
    return {n,low,high-low};
}
inline Key pose(const Track& tr,const motion::Bounds& box,uint32_t cycle,double local,const Scan& scan) {
    const auto& m=*tr.rule;
    float t=(m.loop==1 && cycle%2)?m.period-local:local;
    Key k=tr.at(t);k.progress=t/m.period;
    const double elapsed=cycle*(m.period+m.gap+m.trail)+local;
    float* xyz[]={&k.pos.x,&k.pos.y,&k.pos.z};
    for(int i=0;i<m.count;i++) {
        const auto& d=m.drivers[i];
        const double step=elapsed/d.seconds;
        uint32_t tick=uint32_t(floor(step+1e-7)),event=cycle;
        if(d.trigger==motion::Start) event=0;
        if(d.trigger==motion::Interval) event=tick;
        if(d.trigger==motion::Keyframe) {
            event=cycle*65;
            for(int j=0;j<tr.count;j++) if(tr.keys[j].time<=t) ++event;
        }
        float u=motion::sample(m.seed,d.target+2,event);
        if(d.mode==motion::Ramp) u=k.progress;
        if(d.mode==motion::Sine) u=.5-.5*cos(6.283185307179586*step);
        if(d.mode==motion::Noise) {
            float f=step-tick;
            u=mix(motion::sample(m.seed,d.target+2,tick),motion::sample(m.seed,d.target+2,tick+1),f*f*(3-2*f));
        }
        float v=d.count?d.values[int(u*d.count)]:mix(d.lo,d.hi,u);
        switch(d.target) {
            case 0:case 1:case 2:*xyz[d.target]=box.low[d.target]+v*box.span[d.target];break;
            case 3:k.opacity=v;break;
            case 4:case 9:k.radius=v;break;
            case 5:k.falloff=v;break;
            case 6:case 15:k.tube=v;break;
            case 7:k.yaw=v;k.angles=true;break;
            case 8:k.pitch=v;k.angles=true;break;
            case 10:k.height=v;break;
            case 11:k.dir.x=v;break;
            case 12:k.dir.y=v;break;
            case 13:k.dir.z=v;break;
            case 14:k.turns=v;break;
            case 16:k.phase=v;break;
            case 17:
                k.channel=0;
                for(int c=0;c<3;c++) {
                    if(d.mode==motion::Palette) k.rgb[c]=(uint32_t(v)>>(16-8*c))&255;
                    else {
                        const int shift[]={0,4,2};
                        float hue=clamp01(fabsf(fmodf(v/60+shift[c],6)-3)-1);
                        k.rgb[c]=255*d.brightness*(1+(hue-1)*d.saturation);
                    }
                }
                break;
        }
    }
    if(m.angled) {
        bool back=m.direction==1 || (m.direction==2 && motion::sample(m.seed,1,cycle)<.5f);
        k.angles=false;k.dir=scan.normal;
        const float centerZ=box.span[2]*.5f;
        const float offset=scan.low+(back?1-k.progress:k.progress)*scan.span-centerZ*k.dir.z;
        k.pos={offset*k.dir.x,offset*k.dir.y,centerZ+offset*k.dir.z};
        k.band=fmaxf(1e-6f,k.tube*scan.span*.5f);
    } else if(m.mask) {
        int axes[3],n=0;
        for(int i=0;i<3;i++) if((m.mask&(1<<i)) && box.span[i]>1e-6f) axes[n++]=i;
        if(!n) axes[0]=m.mask&1?0:m.mask&2?1:2;
        int a=axes[int(motion::sample(m.seed,0,cycle)*n)];
        bool back=m.direction==1 || (m.direction==2 && motion::sample(m.seed,1,cycle)<.5f);
        *xyz[a]=box.low[a]+(back?1-k.progress:k.progress)*box.span[a];
        if(tr.shape==plane) {
            k.angles=false;k.dir={float(a==0),float(a==1),float(a==2)};
            k.band=fmaxf(1e-6f,k.tube*box.span[a]*.5f);
        }
    }
    return k;
}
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
    if(shape==plane && k.band>0) return clamp01(1-fabsf(d)/k.band);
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
inline void fieldColor(const Track& tr,const Key& k,Vec point,int i,int count,double elapsed,float* out) {
    const auto& p=k.field;
    const double freq=p.stride/256.+double(p.cycles)/count;
    double hue=elapsed*p.rate+(i-p.travel*elapsed)*freq;
    float level=1-p.shade*(1-clamp01(point.z*.5f));
    if(p.azimuth) hue+=p.azimuth*(atan2f(point.x,point.y)/6.28318530718f+.5f);
    if(p.sparkle>0) {
        const double clock=elapsed*p.sparkle+motion::sample(0,21,i);
        const double event=floor(clock);
        level*=expf(-5*(clock-event)/p.sparkle);
        hue+=motion::sample(i,22,uint32_t(event));
    }
    const int shift[]={0,4,2};
    hue-=floor(hue);
    if(tr.colors) {
        if(!std::isfinite(hue)) hue=0;
        const uint32_t rgb=tr.palette[int(hue*tr.colors+1e-6)%tr.colors];
        for(int c=0;c<3;c++) out[c]=k.rgb[c]*level*((rgb>>(16-8*c))&255)/255.f;
        return;
    }
    for(int c=0;c<3;c++) {
        float v=k.rgb[c]*level;
        if(freq || p.rate || p.azimuth || p.sparkle) v*=clamp01(fabsf(fmodf(6*hue+shift[c],6)-3)-1);
        out[c]=v;
    }
}
template<int N> struct Renderer {
    int size=0;
    Vec points[N],path[200];
    motion::Bounds box{};
    float exposure[N];
    Key states[maxTracks];
    Scan scans[maxTracks];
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
        for(int i=0;i<3;i++) {
            box.span[i]=(hi[i]-lo[i])/span;
            box.low[i]=i==2?0:-box.span[i]*.5f;
        }
        size=n;
    }
    void render(const Movie& movie,float t,double elapsed=-1) {
        if(elapsed<0) elapsed=t;
        memset(pixels,0,size*sizeof pixels[0]);
        int order[maxTracks],n=0;
        for(int i=0;i<movie.count;i++) {
            const Track& tr=movie.tracks[i];
            if(tr.rule) {
                auto& m=*tr.rule;auto clock=motion::clock(m,elapsed);
                if(clock.local<0 || clock.local>m.period+m.trail) continue;
                if(m.angled) scans[i]=angledScan(m,clock.cycle,points,size);
                states[i]=pose(tr,box,clock.cycle,fmin(m.period,clock.local),scans[i]);
            } else states[i]=tr.at(t);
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
                const auto& tr=movie.tracks[index];auto m=tr.rule.get();
                prepare(k,shape,m?k.progress:t/movie.duration,path);
                const bool trail=m && m->trail>0;
                if(trail) {
                    const auto clock=motion::clock(*m,elapsed);
                    const double after=fmax(0.,clock.local-m->period);
                    for(int i=0;i<size;i++) exposure[i]=light(points[i],shape,k,path)*k.opacity*(1-after/m->trail);
                    for(int n=1;n<8;n++) {
                        double age=after+(m->trail-after)*n/8;
                        if(age>clock.local) break;
                        Key past=pose(tr,box,clock.cycle,clock.local-age,scans[index]);
                        if(!past.visible) continue;
                        prepare(past,shape,past.progress,path);
                        float weight=past.opacity*(1-age/m->trail);
                        for(int i=0;i<size;i++) if(weight>exposure[i])
                            exposure[i]=fmaxf(exposure[i],weight*light(points[i],shape,past,path));
                    }
                }
                for(int i=0;i<size;i++) {
                    float b=trail?exposure[i]:light(points[i],shape,k,path)*k.opacity;
                    coverage[i]=fmaxf(coverage[i],b);
                    float field[3];
                    if(shape==ambient) fieldColor(tr,k,points[i],i,size,elapsed,field);
                    const float* color=shape==ambient?field:k.rgb;
                    for(int c=0;c<3;c++) sum[i][c]+=b*color[c];
                }
            }
            for(int i=0;i<size;i++) for(int c=0;c<3;c++)
                pixels[i][c]=pixels[i][c]*(1-coverage[i])+fminf(255,sum[i][c]);
        }
        for(int i=0;i<size;i++) for(float& v:pixels[i]) v=fmaxf(0,fminf(255,v));
    }
};
}
