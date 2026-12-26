#pragma once
#include <vector>
#include <algorithm>

template<class Name> class Shuffle {
    std::vector<Name> pool;
    std::vector<size_t> bag;
public:
    void consume(const Name& name) {
        bag.erase(std::remove_if(bag.begin(),bag.end(),[&](size_t i){return pool[i]==name;}),bag.end());
    }
    template<class Roll> Name peek(const std::vector<Name>& names,const Name& current,Roll roll) {
        if(names!=pool) {pool=names;bag.clear();}
        if(pool.empty()) return Name();
        // A manual selection can consume the only remaining choice.
        if(bag.size()==1 && pool.size()>1 && pool[bag.back()]==current) bag.clear();
        if(bag.empty()) {
            for(size_t i=0;i<pool.size();++i) bag.push_back(i);
            for(size_t n=bag.size();n>1;--n) std::swap(bag[n-1],bag[roll(n)]);
        }
        if(bag.size()>1 && pool[bag.back()]==current) std::swap(bag.front(),bag.back());
        return pool[bag.back()];
    }
    template<class Roll> Name take(const std::vector<Name>& names,const Name& current,Roll roll) {
        Name next=peek(names,current,roll);
        if(!bag.empty()) bag.pop_back();
        return next;
    }
};