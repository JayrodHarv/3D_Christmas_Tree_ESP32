#include "library.h"
#include "web.h"
#include "network.h"
#include "animation_file.h"
#include "../anim/anim_player.h"
#include <rom/crc.h>
#include "../anim/scheduler.h"
#include "../scan/scan.h"

#include <algorithm>
#include <stock_projects.h>

String animation_path(const String& name) {
    if(!animation_file::validName(name.c_str()) || strlen(name.c_str())!=name.length()) return String();
    return name=="anim" ? String(ANIM_PATH) : String("/shows/")+name+".json";
}
std::vector<String> animation_names() {
    std::vector<String> names;
    if(LittleFS.exists(ANIM_PATH)) names.push_back("anim");
    File dir = LittleFS.open("/shows");
    if (dir && dir.isDirectory()) {
        for (File f = dir.openNextFile(); f; f = dir.openNextFile()) {
            String name = f.name();
            if (f.isDirectory() || !name.endsWith(".json")) continue;
            name.remove(name.length()-5);
            if (!animation_file::validName(name.c_str()) || name == "anim") continue;
            names.push_back(name);
        }
    }
    std::sort(names.begin(),names.end());
    return names;
}

namespace {
using Request = AsyncWebServerRequest;
constexpr size_t MAX_BYTES = 128 * 1024;
constexpr char STAGE[] = "/shows/.pending";
// AsyncTCP serializes callbacks, but HTTP bodies from different clients interleave.
Request* writer = nullptr;

String parameter(Request* req, const char* key) {
    return req->hasParam(key) ? req->getParam(key)->value() : String();
}
String pathFor(Request* req) {
    return animation_path(parameter(req,"name"));
}
String version(File& file) {
    uint8_t buf[512];
    uint32_t crc = 0;
    while (file.position() < file.size()) {
        size_t n = file.read(buf, sizeof(buf));
        if (!n) return String();
        crc = crc32_le(crc, buf, n);
    }
    return String(file.size()) + "-" + String(crc, HEX);
}
void listProjects(Request* req) {
    auto out = req->beginResponseStream("application/json");
    out->addHeader("Cache-Control", "no-store");
    out->printf("{\"motionVersion\":4,\"fullTree\":true,\"free\":%u,\"maxBytes\":%u,\"names\":[", unsigned(LittleFS.totalBytes()-LittleFS.usedBytes()), unsigned(MAX_BYTES));
    bool comma=false;
    for(const auto& name:animation_names()) {
        if(comma) out->print(',');
        out->printf("\"%s\"",name.c_str());
        comma=true;
    }
    out->print("]}");
    req->send(out);
}
void readProject(Request* req) {
    String path = pathFor(req);
    if (!path.length()) return req->send(400,"text/plain","Invalid animation name");
    File f = LittleFS.open(path,"r");
    if (!f) return req->send(404,"text/plain","Animation not found");
    String rev = version(f);
    if (!rev.length() || !f.seek(0)) return req->send(500,"text/plain","Cannot read animation");
    auto response = req->beginResponse(f,path,"application/json");
    response->addHeader("Cache-Control","no-store");
    response->addHeader("X-Revision",rev);
    req->send(response);
}
void release(Request* req) {
    if (writer != req) return;
    req->_tempFile.close();
    if (LittleFS.exists(STAGE)) LittleFS.remove(STAGE);
    writer = nullptr;
}
void receive(Request* req,uint8_t* data,size_t len,size_t index,size_t total) {
    if (!index) {
        if (controllerRestartPending() || networkChanging() || writer || !total || total > MAX_BYTES || !pathFor(req).length() ||
            req->contentType() != "application/json" || !parameter(req,"rev").length()) return;
        writer = req;
        req->onDisconnect([req](){ release(req); });
        req->_tempFile = LittleFS.open(STAGE,"w");
    }
    if (writer != req) return;
    File& f = req->_tempFile;
    if (f && (f.position()!=index || f.write(data,len)!=len)) f.close();
}
void finish(Request* req) {
    if (req->contentLength()>MAX_BYTES) return req->send(413,"text/plain","Project exceeds 128 KiB");
    if (writer != req) return req->send(writer ? 503 : 400,"text/plain",writer ? "Tree busy" : "Invalid upload");
    String path = pathFor(req);
    auto fail = [req](int code,const char* text){ release(req); req->send(code,"text/plain",text); };
    if (!req->_tempFile) return fail(507,"Not enough storage for a safe save");
    req->_tempFile.close();
    File staged = LittleFS.open(STAGE,"r");
    if (!staged || staged.size()!=req->contentLength()) return fail(507,"Incomplete write");
    if (!animation_file::validProject(staged,[](const char* name){
        for(const auto& p:stock::projects) if(!strcmp(p.name,name)) return true;
        return false;
    })) return fail(422,"Invalid animation");
    staged.close();
    String rev = "new";
    if (LittleFS.exists(path)) {
        File existing = LittleFS.open(path,"r");
        if (!existing) return fail(500,"Cannot check existing animation");
        rev = version(existing);
    }
    if (rev=="new" && !animation_file::titleCase(parameter(req,"name").c_str()))
        return fail(422,"Use Title Case with spaces, for example Spinning Plane");
    if (!rev.length() || rev != parameter(req,"rev")) return fail(409,"Name taken or file changed. Reopen or save a copy.");
    // LittleFS rename replaces the destination atomically. Never remove it first.
    if (!LittleFS.rename(STAGE,path)) return fail(507,"Tree could not commit the save");
    writer = nullptr;
    scheduler_library_changed();
    req->send(200,"text/plain","Saved");
}
}

bool libraryWriting() {return writer!=nullptr;}

void register_library(AsyncWebServer& server) {
    if (!LittleFS.exists("/shows")) LittleFS.mkdir("/shows");
    if (LittleFS.exists(STAGE)) LittleFS.remove(STAGE);
    // Seed missing files only; on-tree edits and old projects stay intact.
    for(const auto& project:stock::defaults) {
        String path=animation_path(project.name);
        if(LittleFS.exists(path)) continue;
        File f=LittleFS.open(STAGE,"w");
        if(!f) break;
        size_t written=f.print(project.json);
        f.close();
        if(written!=strlen(project.json) || !LittleFS.rename(STAGE,path)) {
            LittleFS.remove(STAGE);break;
        }
    }
    if(scheduler_play(coords_loaded?"Spiral":"Rainbow")) scheduler_step(1);
    server.on("/animations",HTTP_GET,listProjects);
    server.on("/animation/play",HTTP_POST,[](Request* req){
        String path=pathFor(req);
        if(!path.length()) return req->send(400,"text/plain","Invalid animation name");
        if(scan_state()!=SCAN_IDLE) return req->send(409,"text/plain","Stop the LED scan before playing");
        if(!LittleFS.exists(path)) return req->send(404,"text/plain","Animation removed. Refresh the list.");
        if(const char* error=scheduler_play(parameter(req,"name"))) return req->send(422,"text/plain",error);
        req->send(200,"text/plain","Playing");
    });
    server.on("/animation/stop",HTTP_POST,[](Request* req){
        scheduler_stop();anim_unload();
        req->send(200,"text/plain","Stopped");
    });
    server.on("/animation",HTTP_GET,readProject);
    server.on("/animation",HTTP_PUT,finish,nullptr,receive);
}
