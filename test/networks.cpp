#include "../src/web/networks.h"
#include <cassert>
#include <iostream>
using namespace onboarding;
int main(){
    Networks list;
    list.add("",-12,Security::Personal);
    list.add("Lobby",-40,Security::Open);
    list.add("Office",-70,Security::Unsupported);
    list.add("Home & <b>\"'",-80,Security::Personal);
    list.add("Home & <b>\"'",-32,Security::Personal);
    list.add("Lobby",-52,Security::Personal);
    assert(list.items.size()==4);
    assert(list.items.front().signal==-32);
    auto html=list.options();
    assert(html.find("Home &amp; &lt;b&gt;&quot;&#39;")!=std::string::npos);
    assert(html.find("<b>")==std::string::npos);
    assert(html.find("disabled")!=std::string::npos);
    assert(html.find("Home")<html.find("Lobby"));
    assert(html.find("Office")>html.find("Lobby"));
    list.items.clear();assert(list.options().empty());
    std::cout<<"SSID filtering, sorting, escaping, and security passed\n";
}
