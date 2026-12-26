#include <cassert>
#include "../src/ir/favorites.h"
int main(){
    remote::Favorites first, reboot;
    assert(first.names[0]=="Random Color" && first.names[4]=="Wave");
    first.names[2]="My show"; first.names[0]="";
    assert(reboot.decode(first.encode().c_str()) && reboot.names==first.names);
    assert(!reboot.decode("[]"));
    first.names[6]="../bad";assert(!reboot.decode(first.encode().c_str()));
    assert(reboot.names[6]!="../bad");
    assert(!reboot.decode(R"([0,"","","","","","","",""])"));
}
