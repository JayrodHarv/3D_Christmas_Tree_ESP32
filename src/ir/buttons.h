#pragma once
#include <stdint.h>

namespace remote {
constexpr uint8_t digits[]={0x45,0x46,0x47,0x44,0x40,0x43,0x07,0x15,0x09};
constexpr uint8_t zero=0x19;
enum Action { None, Power, Auto, ShuffleMode, NormalSpeed, Pause, Restart,
              Previous, Next, Slower, Faster, Brighter, Dimmer, Recall, Assign };

// NEC has no release frame. Defer dual-purpose taps until repeats stop.
class Buttons {
    uint32_t started=0,last=0,adjusted=0;
    int key=-1,slot=-1;
    Action tap=None,hold=None;
    bool held=false,repeatable=false;
    template<class Emit> void release(Emit emit) {
        if(!held && tap!=None) emit(tap,slot);
        *this=Buttons{};
    }
public:
    template<class Emit> void tick(uint32_t now,bool scanning,Emit emit) {
        if(scanning && key!=0x16) *this=Buttons{};
        if(key>=0 && now-last>=210) release(emit);
    }
    template<class Emit> void receive(uint32_t now,int code,bool repeat,bool scanning,Emit emit) {
        tick(now,scanning,emit);
        if(scanning && code!=0x16) return;
        if(repeat && key<0) return;
        if(repeat && key==code) {
            last=now;
            if(hold==None || now-started<(hold==Assign?2000u:600u)) return;
            if(held && (!repeatable || now-adjusted<150)) return;
            held=true;adjusted=now;emit(hold,slot);return;
        }
        release(emit);
        key=code;started=last=now;
        switch(code) {
            case 0x16: emit(Power,-1);break;
            case 0x0D: emit(Auto,-1);break;
            case zero: tap=ShuffleMode;hold=NormalSpeed;break;
            case 0x1C: tap=Pause;hold=Restart;break;
            case 0x08: tap=Previous;hold=Slower;repeatable=true;break;
            case 0x5A: tap=Next;hold=Faster;repeatable=true;break;
            case 0x18: case 0x52:
                hold=code==0x18?Brighter:Dimmer;repeatable=true;emit(hold,-1);break;
            default:
                for(int i=0;i<9;i++) if(digits[i]==code){slot=i;tap=Recall;hold=Assign;break;}
        }
    }
};
}
