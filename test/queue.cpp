#include <cassert>
#include <set>
#include <string>
#include "../src/anim/shuffle.h"
int main() {
    using Name=std::string;
    Shuffle<Name> queue;
    std::vector<Name> pool={"Plane","Rainbow","My show","anim"};
    Name current="Plane";
    auto roll=[](size_t n){return (n+1)%n;};
    for(int round=0;round<5;round++) {
        std::set<Name> seen;
        for(size_t i=0;i<pool.size();i++) {
            Name shown=queue.peek(pool,current,roll);
            assert(queue.peek(pool,current,roll)==shown);
            Name next=queue.take(pool,current,roll);
            assert(shown==next);
            assert(next!=current && seen.insert(next).second);
            current=next;
        }
        assert(seen==std::set<Name>(pool.begin(),pool.end()));
    }
    Name chosen=queue.peek(pool,current,roll);
    queue.consume(chosen);
    for(size_t i=1;i<pool.size();++i) {
        Name next=queue.take(pool,current,roll);
        assert(next!=chosen);current=next;
    }
    assert(queue.take({"New"},current,roll)=="New");
    assert(queue.take({},current,roll).empty());
}
