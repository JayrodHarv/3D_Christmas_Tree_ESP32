#pragma once
#include <cstdint>
#include <string>

namespace onboarding {
inline bool valid(const std::string& ssid,const std::string& password) {
    return !ssid.empty() && ssid.size()<=32 && password.size()>=8 && password.size()<=63 &&
           ssid.find(char(0))==std::string::npos && password.find(char(0))==std::string::npos;
}

enum class Action { None, OpenPortal, Join, Connected, Rescan };
// The radio is in just one mode. Give HTTP time to deliver handoff instructions
// before disabling the network the browser is currently using.
class State {
    Action mode=Action::None, pending=Action::None;
    uint32_t since=0;
    unsigned attempts=0;
    bool failure=false;
    Action enter(Action next,uint32_t now) {
        since=now;pending=Action::None;mode=next;return mode;
    }
public:
    bool portal() const {return mode==Action::OpenPortal;}
    bool failed() const {return failure;}
    Action boot(bool saved,uint32_t now) {
        attempts=1;failure=false;
        return enter(saved?Action::Join:Action::OpenPortal,now);
    }
    bool schedule(Action next,uint32_t now) {
        if(pending!=Action::None || !((portal() && (next==Action::Join || next==Action::Rescan)) ||
            (mode==Action::Connected && next==Action::OpenPortal))) return false;
        pending=next==Action::Rescan?Action::OpenPortal:next;since=now;return true;
    }
    Action tick(uint32_t now,bool connected) {
        if(pending!=Action::None) {
            if(now-since<1800) return Action::None;
            attempts=1;failure=false;return enter(pending,now);
        }
        if(mode==Action::Connected && !connected) return boot(true,now);
        if(mode==Action::Join) {
            if(connected) return enter(Action::Connected,now);
            if(now-since>=12000) {
                if(++attempts<=2) return enter(Action::Join,now);
                failure=true;return enter(Action::OpenPortal,now);
            }
        }
        return Action::None;
    }
};
}
