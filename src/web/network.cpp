#include "network.h"
#include "network_state.h"
#include "portal.h"
#include "web.h"
#include <DNSServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <mutex>
#include <atomic>

namespace {
using onboarding::Action;
using Request=AsyncWebServerRequest;
constexpr char home[]="http://tree.local/";
constexpr char setupUrl[]="http://192.168.4.1/";
constexpr char wifiNamespace[]="tree-network";
DNSServer dns;
onboarding::State state;
std::mutex stateLock;
std::atomic<bool> changing{false},portalActive{false};
String bootId,setupKey;
bool mdns=false,dnsActive=false,storageError=false;
uint32_t retryApAt=0;

// Write both fields in a single NVS operation. Only successful joins replace it.
struct Credentials {
    char ssid[33]={}, password[64]={};
    bool valid() const {
        return !ssid[32] && !password[63] && onboarding::valid(ssid,password);
    }
};
Credentials saved,attempt;
bool saveNetwork() {
    Preferences nvs;
    if(!nvs.begin(wifiNamespace,false)) return false;
    Credentials verify;
    bool ok=nvs.putBytes("home",&attempt,sizeof attempt)==sizeof attempt &&
            nvs.getBytes("home",&verify,sizeof verify)==sizeof verify &&
            !memcmp(&verify,&attempt,sizeof attempt);
    nvs.end();return ok;
}
void loadNetwork() {
    Preferences nvs;
    if(nvs.begin(wifiNamespace,false)) {
        if(nvs.isKey("home") && (nvs.getBytes("home",&saved,sizeof saved)!=sizeof saved || !saved.valid())) saved={};
        if(nvs.isKey("setupKey")) setupKey=nvs.getString("setupKey","");
        nvs.end();
    }
    attempt=saved;
}
void openPortal() {
    if(mdns) {MDNS.end();mdns=false;}
    WiFi.disconnect(false,false);
    if(!WiFi.mode(WIFI_AP)) {retryApAt=(millis()+3000)|1;return;}
    if(setupKey.length()!=16) {
        // Generate after starting the radio. Only this AP key goes to local USB serial.
        char key[17];snprintf(key,sizeof key,"%08lx%08lx",(unsigned long)esp_random(),(unsigned long)esp_random());
        setupKey=key;
        Preferences prefs;
        if(prefs.begin(wifiNamespace,false)) {prefs.putString("setupKey",key);prefs.end();}
    }
    if(!WiFi.softAP(AP_SSID,setupKey.c_str())) {retryApAt=(millis()+3000)|1;return;}
    retryApAt=0;
    dnsActive=dns.start(53,"*",WiFi.softAPIP());
    Serial.printf("Tree setup Wi-Fi: %s  Setup password: %s\nOpen %s\n",AP_SSID,setupKey.c_str(),setupUrl);
    portalActive=true;changing=false;
}
void apply(Action action) {
    if(action==Action::None) return;
    if(action==Action::OpenPortal) {
        attempt=saved;openPortal();return;
    }
    if(action==Action::Join) {
        portalActive=false;
        if(dnsActive){dns.stop();dnsActive=false;}
        if(mdns){MDNS.end();mdns=false;}
        // Never enable STA via begin() while the setup AP is still enabled.
        if(!WiFi.mode(WIFI_STA)) return;
        WiFi.disconnect(false,false);
        WiFi.begin(attempt.ssid,attempt.password);
        Serial.println("Trying Wi-Fi…");return;
    }
    if(memcmp(&saved,&attempt,sizeof saved)!=0) {
        if(!saveNetwork()) {
            Serial.println("Network storage verification failed");
            {std::lock_guard<std::mutex> guard(stateLock);state.boot(false,millis());storageError=true;}
            attempt=saved;openPortal();return;
        }
        saved=attempt;
    }
    mdns=MDNS.begin("tree");
    if(mdns)MDNS.addService("http","tcp",80);
    Serial.printf("Tree Studio: http://%s/ %s\n",WiFi.localIP().toString().c_str(),mdns?home:"");
    changing=false;
}
AsyncResponseStream* html(Request* req) {
    auto out=req->beginResponseStream("text/html; charset=utf-8");
    out->addHeader("Cache-Control","no-store");
    out->addHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    out->print(portal::top);return out;
}
void token(AsyncResponseStream* out){out->printf("<input type=hidden name=boot value='%s'>",bootId.c_str());}
void join(Request* req,bool retry) {
    if(!networkPortal())return req->send(403);
    if(req->contentLength()>512 || !req->hasParam("boot",true) || req->getParam("boot",true)->value()!=bootId)
        return req->send(400,"text/plain","Reopen the setup page and try again.");
    Credentials next;
    if(!retry) {
        if(!req->hasParam("ssid",true)||!req->hasParam("password",true))return req->send(400);
        const String ssid=req->getParam("ssid",true)->value(),pass=req->getParam("password",true)->value();
        if(ssid.length()!=strlen(ssid.c_str()) || pass.length()!=strlen(pass.c_str()) || !onboarding::valid(ssid.c_str(),pass.c_str()))
            return req->send(422,"text/plain","Go back and use a 1-32 byte network name and an 8-63 byte password.");
        ssid.toCharArray(next.ssid,sizeof next.ssid);pass.toCharArray(next.password,sizeof next.password);
    }
    {
        std::lock_guard<std::mutex> guard(stateLock);
        if(!networkPortal() || webBusy() || changing || (retry&&!saved.valid()) || !state.schedule(Action::Join,millis()))
            return req->send(409,"text/plain","Tree busy. Stop any scan or upload and try again.");
        changing=true;storageError=false;attempt=retry?saved:next;
    }
    auto out=html(req);out->print(portal::joining);out->print(portal::bottom);req->send(out);
}
}

bool networkPortal(){return portalActive.load();}
bool networkChanging(){return changing.load();}
void servePortal(Request* req) {
    if(req->host()!="192.168.4.1" && req->host()!="192.168.4.1:80")return req->redirect(setupUrl);
    bool failed,canRetry,storage;
    {
        std::lock_guard<std::mutex> guard(stateLock);
        failed=state.failed();canRetry=networkPortal() && saved.valid();storage=storageError;
    }
    auto out=html(req);
    if(storage)out->print("<aside>Could not save the network. Check controller storage.</aside>");
    else if(failed)out->print("<aside>Could not join Wi-Fi. Check the password, range and network name, or choose another network.</aside>");
    out->print(portal::form);token(out);out->print(portal::instructions);
    if(canRetry){out->print(portal::retry);token(out);out->print("<button class=alt>Retry saved network</button></form>");}
    out->print("<footer><a href='/studio'>Use Tree Studio without joining Wi-Fi</a></footer>");
    out->print(portal::bottom);req->send(out);
}
void networkBegin(AsyncWebServer& server,const String& boot) {
    bootId=boot;
    WiFi.persistent(false);WiFi.setAutoReconnect(false);
    loadNetwork();changing=true;apply(state.boot(saved.valid(),millis()));
    server.on("/wifi/join",HTTP_POST,[](Request* r){join(r,false);});
    server.on("/wifi/retry",HTTP_POST,[](Request* r){join(r,true);});
    server.on("/wifi/setup",HTTP_POST,[](Request* r){
        if(!r->hasHeader("X-Tree-Boot") || r->getHeader("X-Tree-Boot")->value()!=bootId)return r->send(403);
        std::lock_guard<std::mutex> guard(stateLock);
        if(changing || webBusy() || !state.schedule(Action::OpenPortal,millis()))return r->send(409,"text/plain","Stop the scan or upload before changing networks.");
        changing=true;r->send(202,"text/plain","switching");
    });
    server.onNotFound([](Request* r){
        if(networkPortal() && r->method()==HTTP_GET) return r->redirect(setupUrl);
        r->send(404);
    });
}
void networkTick() {
    if(retryApAt && int32_t(millis()-retryApAt)>=0)openPortal();
    if(dnsActive)dns.processNextRequest();
    const bool online=!networkPortal() && WiFi.status()==WL_CONNECTED && uint32_t(WiFi.localIP())!=0;
    Action action;
    {
        std::lock_guard<std::mutex> guard(stateLock);
        action=state.tick(millis(),online);
        if(action!=Action::None)changing=true;
    }
    apply(action);
}
