#pragma once
#include <algorithm>
#include <string>
#include <vector>

namespace onboarding {
enum class Security { Personal, Open, Unsupported };
struct Network {
    std::string name;
    int signal;
    Security security;
};
struct Networks {
    std::vector<Network> items;
    void add(const std::string& name,int signal,Security security) {
        if(name.empty() || name.size()>32 || name.find_first_of("\r\n")!=std::string::npos) return;
        for(auto it=items.begin();it!=items.end();++it) {
            if(it->name==name && it->security==security) {
                if(it->signal>=signal) return;
                items.erase(it);break;
            }
        }
        auto pos=std::find_if(items.begin(),items.end(),[signal](const Network& n){return n.signal<signal;});
        items.insert(pos,Network{name,signal,security});
    }
    static std::string escape(const std::string& name) {
        std::string text;
        for(char c:name) switch(c) {
            case '&': text+="&amp;";break;
            case '<': text+="&lt;";break;
            case '>': text+="&gt;";break;
            case '"': text+="&quot;";break;
            case '\'': text+="&#39;";break;
            default: text+=c;
        }
        return text;
    }
    std::string options() const {
        std::string html;
        for(const auto& n:items) {
            const auto name=escape(n.name);
            html+="<option ";
            if(n.security==Security::Personal) html+="value=\""+name+"\"";
            else html+="disabled value=\"\"";
            html+=">"+name+" · ";
            if(n.security==Security::Open) html+="Open · unavailable";
            else if(n.security==Security::Unsupported) html+="Unsupported security";
            else html+=n.signal>=-60?"Strong":n.signal>=-75?"Fair":"Weak";
            html+="</option>";
        }
        return html;
    }
};
}
