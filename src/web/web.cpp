#include "web.h"
#include "library.h"
#include "../leds/leds.h"
#include "../effects/effects.h"
#include "../effects/fx_plane.h"
#include "../effects/fx_scheduler.h"
#include "../scan/scan.h"
#include "../anim/anim_player.h"

static AsyncWebServer server(80);

static void setup_routes() {

    // ── Static files ──────────────────────────────────────────────────────────
    server.on("/", HTTP_GET, [](AsyncWebServerRequest *req) {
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
        if(!coords_loaded) return req->send(404);
        req->send(LittleFS, COORDS_PATH, "application/json");
    });
    server.on("/status", HTTP_GET, [](AsyncWebServerRequest *req) {
        JsonDocument doc;
        doc["num_leds"]           = NUM_LEDS;
        doc["current_effect"]     = (int)current_effect;
        if(current_effect==FX_SOLID) {
            auto color=doc["solid"].to<JsonArray>();
            color.add(solid_color.r);color.add(solid_color.g);color.add(solid_color.b);
        }
        scheduler_status(doc);
        doc["brightness"]         = brightness;
        doc["speed"]              = playback_speed();
        if(current_effect==FX_PLANE) fx_plane_status(doc);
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
        if (!req->hasParam("action")) { req->send(400); return; }
        String action = req->getParam("action")->value();

        if      (action == "start")  { scheduler_stop(); effects_set(FX_OFF); scan_start(); }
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
            req->send(200, "text/plain", "Coordinates saved!");
        },
        [](AsyncWebServerRequest *req, String filename,
           size_t index, uint8_t *data, size_t len, bool final) {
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
            req->send(200, "text/plain", "Animation loaded!");
        },
        [](AsyncWebServerRequest *req, String filename,
        size_t index, uint8_t *data, size_t len, bool final) {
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
    WiFi.softAP(AP_SSID, AP_PASS);
    Serial.printf("AP started — connect to '%s' (password: %s)\n", AP_SSID, AP_PASS);
    Serial.printf("Open http://%s\n", WiFi.softAPIP().toString().c_str());
    setup_routes();
}