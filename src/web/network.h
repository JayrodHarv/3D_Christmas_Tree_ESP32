#pragma once
#include <ESPAsyncWebServer.h>
void networkBegin(AsyncWebServer& server,const String& boot);
void networkTick();
bool networkPortal();
bool networkChanging();
void servePortal(AsyncWebServerRequest* req);
