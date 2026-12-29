#include "../src/scan/optical.h"
#include <cassert>
#include <cstdio>

int main(int argc, char**) {
    if (argc > 1) {
        for (unsigned s = 0; s < optical::slots; s++) {
            for (unsigned i = 0; i < 550; i++) putchar(optical::color(i, s));
            putchar('\n');
        }
        return 0;
    }
    static_assert(optical::slots == 16 && optical::slotMs == 120, "receiver timing changed");
    assert(optical::slotAt(1999)==0 && optical::slotAt(2000)==1);
    assert(optical::slotAt(3799)==15 && optical::slotAt(3800)==0);
    for(unsigned id=0;id<1023;id++){
        assert(optical::color(id,0)=='G');
        unsigned data=0,check=0,parity=0;
        for(unsigned p=15;p>0;p--){
            char c=optical::color(id,p);assert(c=='R'||c=='B');
            unsigned b=(c=='B')^((p-1)&1);parity^=b;
            if(p==15)continue;
            if(b)check^=p;
            if(p!=1&&p!=2&&p!=4&&p!=8)data=data*2+b;
        }
        assert(data==id+1&&!check&&!parity);
    }
    puts("1023 addresses and parity passed");
}