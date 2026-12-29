#pragma once
namespace optical {
// Slot zero is a single green reference; only the data slots are 120 ms.
constexpr unsigned slotMs=120, greenMs=2000, greenSlots=1, slots=greenSlots+15;
inline unsigned slotAt(unsigned elapsed){
    const unsigned t=elapsed%(greenMs+15*slotMs);
    return t<greenMs?0:greenSlots+(t-greenMs)/slotMs;
}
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