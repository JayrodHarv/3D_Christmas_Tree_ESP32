// g++ -std=c++17 test/network.cpp -o network && ./network
#include "../src/web/network_state.h"
#include <cassert>
#include <iostream>
using namespace onboarding;
int main() {
    State s;
    assert(s.boot(false,0)==Action::OpenPortal && s.portal());
    assert(s.tick(90000,false)==Action::None); // no unsolicited switch during entry
    assert(!s.schedule(Action::OpenPortal,90000));
    assert(s.schedule(Action::Join,90000));
    assert(!s.schedule(Action::Join,90001));
    assert(s.tick(90100,false)==Action::None && s.portal());
    assert(s.tick(92000,false)==Action::Join && !s.portal());
    assert(s.tick(92020,true)==Action::Connected);
    assert(s.tick(93000,true)==Action::None);
    assert(s.schedule(Action::OpenPortal,94000));
    assert(s.tick(96000,true)==Action::OpenPortal && s.portal());
    assert(s.boot(true,0)==Action::Join);
    assert(s.tick(12000,false)==Action::Join);
    assert(s.tick(24000,false)==Action::OpenPortal && s.failed());
    assert(s.tick(90000,false)==Action::None);
    assert(s.schedule(Action::Join,91000));assert(s.tick(93000,false)==Action::Join);
    assert(s.tick(93010,true)==Action::Connected);
    assert(s.tick(95000,false)==Action::Join);
    assert(s.tick(95500,true)==Action::Connected);
    assert(s.boot(true,UINT32_MAX-2000)==Action::Join);
    assert(s.tick(10000,false)==Action::Join);
    assert(s.tick(22000,false)==Action::OpenPortal);
    assert(valid("Studio 2.4 GHz"," pass 123 "));
    assert(!valid("","long enough")&&!valid("name","short"));
    assert(!valid(std::string(33,'s'),"12345678")&&!valid("x",std::string(64,'y')));
    assert(!valid(std::string("a\0b",3),"12345678"));
    std::cout<<"First boot, handoff, retries, fallback, manual change, reconnect and wraparound passed\n";
}
