#pragma once
#include <ESPAsyncWebServer.h>
#include <LittleFS.h>
#include <ArduinoJson.h>
#include <WiFi.h>
#include "config.h"

bool controllerRestartDue();
bool controllerRestartPending();
bool webBusy();
void web_init();