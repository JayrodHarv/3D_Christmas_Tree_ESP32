#pragma once
namespace optical {
constexpr unsigned slotMs=120, greenSlots=50, slots=greenSlots+15;
// Shortened extended Hamming: XOR of all set positions must be zero
// before adding overall parity in position 15. Alternate polarity on air.
inline char color(unsigned index,unsigned slot){
    if(slot<greenSlots)return 'G';
    unsigned word=0,syndrome=0,n=index+1;
    for(unsigned pos=1;pos<=14;pos++){
        if(!(pos&(pos-1)))continue;
        if(n&1){word|=1u<<(pos-1);syndrome^=pos;}
        n>>=1;
    }
    for(unsigned p=1;p<=8;p*=2)if(syndrome&p)word|=1u<<(p-1);
    word|=unsigned(__builtin_parity(word))<<14;
    const unsigned k=slot-greenSlots;
    return (((word>>k)^k)&1)?'B':'R';
}
}