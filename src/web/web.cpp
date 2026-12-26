#include "web.h"
#include "../ir/ir.h"
#include "network.h"
#include "library.h"
#include "../leds/leds.h"
#include "../effects/effects.h"
#include "../effects/fx_plane.h"
#include "../effects/fx_scheduler.h"
#include "../scan/scan.h"
#include "../anim/anim_player.h"

#include <atomic>
static AsyncWebServer server(80);
static std::atomic<uint32_t> restartAt{0};
static AsyncWebServerRequest* uploading=nullptr;
static String bootId;
bool controllerRestartPending() {return restartAt.load()!=0;}
bool controllerRestartDue() {
    uint32_t deadline=restartAt.load();
    return deadline && int32_t(millis()-deadline)>=0;
}

bool webBusy() {return controllerRestartPending() || scan_state()!=SCAN_IDLE || uploading || libraryWriting();}

static bool beginUpload(AsyncWebServerRequest* req,size_t index,bool final) {
    if(controllerRestartPending() || networkChanging() || (uploading && uploading!=req)) return false;
    if(!index) {
        uploading=req;
        req->onDisconnect([req](){if(uploading==req) uploading=nullptr;});
    }
    if(uploading!=req) return false;
    if(final) uploading=nullptr;
    return true;
}

static void saveSettings(AsyncWebServerRequest* req) {
    if(webBusy() || networkChanging())
        return req->send(409,"text/plain","Finish the scan, restart or upload first.");
    // Boot-specific header also prevents a plain cross-origin HTML form submission.
    if(!req->hasHeader("X-Tree-Boot") || req->getHeader("X-Tree-Boot")->value()!=bootId)
        return req->send(409,"text/plain","Reload controller settings before saving.");
    if(req->contentLength()>1024 || !req->hasParam("settings",true))
        return req->send(400,"text/plain","Expected a settings record.");
    TreeSettings next;
    const String value=req->getParam("settings",true)->value();
    if(!next.decode(value.c_str())) return req->send(422,"text/plain","Check controller settings and limits.");
    if(next.encode()==treeSettings.encode()) return req->send(200,"text/plain","unchanged");
    if(!storeTreeSettings(next)) return req->send(507,"text/plain","Could not verify settings in flash.");
    req->send(200,"text/plain","restarting");
    restartAt.store((millis()+1500u)|1u);
}

static void setup_routes() {
    bootId=String(esp_random(),HEX);
    networkBegin(server,bootId);
    server.on("/settings",HTTP_GET,[](AsyncWebServerRequest* req){
        auto out=req->beginResponseStream("application/json");
        out->addHeader("Cache-Control","no-store");
        out->printf("{\"boot\":\"%s\",\"maxLeds\":%d,\"settings\":%s}",
                    bootId.c_str(),MAX_TREE_LEDS,treeSettings.encode().c_str());
        req->send(out);
    });
    server.on("/settings",HTTP_POST,saveSettings);
    server.on("/remote",HTTP_GET,[](AsyncWebServerRequest* req){
        auto out=req->beginResponseStream("application/json");
        out->addHeader("Cache-Control","no-store");
        out->printf("{\"boot\":\"%s\",\"favorites\":%s}",bootId.c_str(),ir_snapshot().c_str());
        req->send(out);
    });
    server.on("/remote",HTTP_POST,[](AsyncWebServerRequest* req){
        if(webBusy() || networkChanging()) return req->send(409,"text/plain","Finish scanning or saving first.");
        if(!req->hasHeader("X-Tree-Boot") || req->getHeader("X-Tree-Boot")->value()!=bootId)
            return req->send(409,"text/plain","Controller restarted. Reload favorites.");
        if(req->contentLength()>1024 || !req->hasParam("slots",true) || !req->hasParam("revision",true))
            return req->send(400,"text/plain","Expected nine favorites.");
        int result=ir_save(req->getParam("slots",true)->value(),req->getParam("revision",true)->value());
        req->send(result,"text/plain",result==200?"Saved":result==409?"Favorites changed. Reload before saving.":
                  result==422?"Choose animations saved on this tree.":"Could not verify the save in flash.");
    });

    // ── Static files ──────────────────────────────────────────────────────────
    server.on("/", HTTP_GET, [](AsyncWebServerRequest *req) {
        if(networkPortal())return servePortal(req);
        req->send(LittleFS, "/index.html", "text/html");
    });
    server.on("/studio", HTTP_GET, [](AsyncWebServerRequest *req) {
        req->send(LittleFS, "/index.html", "text/html");
    });
    server.on("/style.css", HTTP_GET, [](AsyncWebServerRequest *req) {
        req->send(LittleFS, "/style.css", "text/css");
    });
    server.on("/app.js", HTTP_GET, [](AsyncWebServerRequest *req) {
        req->send(LittleFS, "/app.js", "application/javascript");
    });

    // ── Status ────────────────────────────────────────────────────────────────
    server.on("/animation/coordinates", HTTP_GET, [](AsyncWebServerRequest *req) {
        if(!coords_stored) return req->send(404);
        req->send(LittleFS, COORDS_PATH, "application/json");
    });
    server.on("/status", HTTP_GET, [](AsyncWebServerRequest *req) {
        JsonDocument doc;
        doc["setup_ap"]=networkPortal();
        doc["setup_ssid"]=AP_SSID;
        doc["num_leds"]           = treeSettings.ledCount;
        doc["current_effect"]     = (int)current_effect;
        if(current_effect==FX_SOLID) {
            auto color=doc["solid"].to<JsonArray>();
            color.add(solid_color.r);color.add(solid_color.g);color.add(solid_color.b);
        }
        scheduler_status(doc);
        doc["remote_revision"]=ir_revision();
        doc["brightness"]         = brightness;
        doc["speed"]              = playback_speed();
        if(current_effect==FX_PLANE) fx_plane_status(doc);
        doc["map_stored"]=coords_stored;
        doc["coords_loaded"]      = coords_loaded;
        doc["coord_count"]        = coord_count;
        String out;
        serializeJson(doc, out);
        req->send(200, "application/json", out);
    });

    // ── Commands ──────────────────────────────────────────────────────────────
    server.on("/cmd", HTTP_GET, [](AsyncWebServerRequest *req) {
        if (!req->hasParam("action")) {
            req->send(400, "text/plain", "missing action");
            return;
        }

        String action = req->getParam("action")->value();

        if(scan_is_running() && action!="power") return req->send(409,"text/plain","Stop the LED scan first.");
        if (action == "power") {
            scheduler_power();
        } else if(action=="pause") {
            if(!req->hasParam("value")) return req->send(400,"text/plain","Missing pause value");
            String value=req->getParam("value")->value();
            if(value!="0" && value!="1") return req->send(400,"text/plain","Use 0 or 1");
            if(!scheduler_pause(value=="1")) return req->send(409,"text/plain","No active animation");
        } else if(action=="next" || action=="prev") {
            if(!scheduler_step(action=="next"?1:-1))
                return req->send(422,"text/plain","No playable animation. Check scan and LED map.");
        } else if(action=="interval" || action=="shuffle" || action=="autoplay") {
            if(!req->hasParam("value")) return req->send(400,"text/plain","Missing value");
            String value=req->getParam("value")->value();
            if(action=="interval") {
                char* end=nullptr;
                long seconds=strtol(value.c_str(),&end,10);
                if(*end || seconds<1 || seconds>3600) return req->send(400,"text/plain","Use 1–3600 seconds");
                scheduler_duration(seconds);
            } else {
                if(value!="0" && value!="1") return req->send(400,"text/plain","Use 0 or 1");
                if(action=="shuffle") scheduler_shuffle(value=="1");
                else if(value=="0") scheduler_stop();
                else if(!scheduler_start()) return req->send(422,"text/plain","No playable animation");
            }
        } else if(action=="scheduler") {
            if(scheduler_is_running()) scheduler_stop();
            else if(!scheduler_start()) return req->send(422,"text/plain","No playable animation");
        } else if(action=="solid" || (action=="effect" && req->hasParam("id"))) {
            int id=action=="solid"?0:req->getParam("id")->value().toInt();
            if(id<0 || id>=FX_OFF) return req->send(400);
            if(auto error=scheduler_play(action=="solid"?"Random Color":effects_name(Effect(id))))
                return req->send(422,"text/plain",error);
        } else if (action == "speed" && req->hasParam("value")) {
            String text=req->getParam("value")->value();
            char* end=nullptr;
            float speed=strtof(text.c_str(),&end);
            if(*end || !(speed>=.25f && speed<=2.f)) return req->send(400,"text/plain","Expected 0.25 to 2");
            set_playback_speed(speed);
        } else if (action == "brightness" && req->hasParam("value")) {
            int val = req->getParam("value")->value().toInt();
            val = max(10, min(255, val));
            brightness = val;
            FastLED.setBrightness(brightness);

        } else {
            req->send(400, "text/plain", "unknown action");
            return;
        }

        req->send(200, "text/plain", "ok");
    });

    // ── Scan status ───────────────────────────────────────────────────────────────
    server.on("/scan/status", HTTP_GET, [](AsyncWebServerRequest *req) {
        JsonDocument doc;
        doc["state"]   = (int)scan_state();
        doc["current"] = scan_current();
        doc["total"]   = scan_total();
        String out;
        serializeJson(doc, out);
        req->send(200, "application/json", out);
    });

    // ── Scan commands ─────────────────────────────────────────────────────────────
    server.on("/scan/cmd", HTTP_GET, [](AsyncWebServerRequest *req) {
        if(controllerRestartPending() || networkChanging()) return req->send(503);
        if (!req->hasParam("action")) { req->send(400); return; }
        String action = req->getParam("action")->value();

        if      (action == "start")  { scheduler_stop(); effects_set(FX_OFF); scan_start(); }
        else if(!scan_is_running()) return req->send(action=="stop"?200:409,"text/plain","Scan is inactive");
        else if (action == "stop")   scan_stop();
        else if (action == "pause")  scan_pause();
        else if (action == "resume") scan_resume();
        else if (action == "next")   scan_next();
        else if (action == "prev")   scan_prev();
        else if (action == "goto" && req->hasParam("index")) {
            scan_goto(req->getParam("index")->value().toInt());
        }

        req->send(200, "text/plain", "ok");
    });

    // ── Coordinate upload ─────────────────────────────────────────────────────
    server.on("/upload", HTTP_POST,
        [](AsyncWebServerRequest *req) {
            if(controllerRestartPending() || networkChanging() || uploading) return req->send(503);
            req->send(200, "text/plain", "Coordinates saved!");
        },
        [](AsyncWebServerRequest *req, String filename,
           size_t index, uint8_t *data, size_t len, bool final) {
            if(!beginUpload(req,index,final)) return;
            static File upload_file;
            if (index == 0)  upload_file = LittleFS.open(COORDS_PATH, "w");
            if (upload_file) upload_file.write(data, len);
            if (final) {
                upload_file.close();
                String previous=anim_now_playing();
                scheduler_stop();effects_set(FX_OFF);
                coords_loaded = leds_load_coords();
                if(previous.length()) scheduler_play(previous);
            }
        }
    );

    server.on("/anim/upload", HTTP_POST,
        [](AsyncWebServerRequest *req) {
            if(controllerRestartPending() || networkChanging() || uploading) return req->send(503);
            req->send(200, "text/plain", "Animation loaded!");
        },
        [](AsyncWebServerRequest *req, String filename,
        size_t index, uint8_t *data, size_t len, bool final) {
            if(!beginUpload(req,index,final)) return;
            static File upload_file;
            if (index == 0)  upload_file = LittleFS.open(ANIM_PATH, "w");
            if (upload_file) upload_file.write(data, len);
            if (final) {
                upload_file.close();
                scheduler_library_changed();
                scheduler_play("anim");
            }
        }
    );

    register_library(server);
    server.begin();
}

void web_init() {
    setup_routes();
}
