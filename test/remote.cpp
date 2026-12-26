#include <cassert>
#include <vector>
#include "../src/ir/buttons.h"
using namespace remote;
int main(){
    Buttons buttons;
    std::vector<Action> events;
    auto emit=[&](Action action,int){events.push_back(action);};
    auto press=[&](int code,int repeats,bool scan=false){
        events.clear();
        uint32_t start=0xffffff00;
        buttons.receive(start,code,false,scan,emit);
        for(int i=1;i<=repeats;i++) buttons.receive(start+i*110,code,true,scan,emit);
        buttons.tick(start+repeats*110+250,scan,emit);
    };
    press(0x5A,0);assert(events==std::vector<Action>{Next});
    press(0x08,10);assert(events.size()>=2);for(auto e:events) assert(e==Slower);
    press(0x19,0);assert(events==std::vector<Action>{ShuffleMode});
    press(0x19,15);assert(events==std::vector<Action>{NormalSpeed});
    press(0x1C,9);assert(events==std::vector<Action>{Restart});
    press(0x1C,0);assert(events==std::vector<Action>{Pause});
    press(0x0D,12);assert(events==std::vector<Action>{Auto});
    press(0x18,12);assert(events.size()>2);
    for(int code:digits){
        press(code,1);assert(events==std::vector<Action>{Recall});
        press(code,25);assert(events==std::vector<Action>{Assign});
        press(code,25,true);assert(events.empty());
    }
    press(0x52,9,true);assert(events.empty());
    press(0x16,9,true);assert(events==std::vector<Action>{Power});
    events.clear();buttons.receive(0,0x08,false,false,emit);
    buttons.tick(80,true,emit);buttons.tick(500,false,emit);assert(events.empty());
    buttons.receive(600,0x18,true,false,emit);assert(events.empty());
}
