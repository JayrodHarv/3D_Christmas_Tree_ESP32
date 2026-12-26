#include "tree_settings.h"
#include <Preferences.h>

namespace {
TreeSettings active;
constexpr char partitionName[]="tree-studio";
constexpr char key[]="settings";
}
// The running LED buffers and drivers always refer to the same boot snapshot.
const TreeSettings& treeSettings=active;

void loadTreeSettings() {
    Preferences prefs;
    if(!prefs.begin(partitionName,true)) return; // First boot uses defaults.
    String value=prefs.getString(key,"");
    prefs.end();
    if(!active.decode(value.c_str())) Serial.println("Invalid controller settings; using defaults");
}

bool storeTreeSettings(const TreeSettings& next) {
    const auto json=next.encode();
    TreeSettings check;
    if(json.empty() || !check.decode(json.c_str())) return false;
    Preferences prefs;
    if(!prefs.begin(partitionName,false)) return false;
    // Commit a single versioned NVS value, then verify before acknowledging.
    bool ok=prefs.putString(key,json.c_str())==json.size() && prefs.getString(key,"")==json.c_str();
    prefs.end();
    return ok;
}
