#pragma once
#include "config.h"
#include <Arduino.h>

void ir_init();
void ir_tick();
uint32_t ir_revision();
String ir_snapshot();
int ir_save(const String& payload,const String& revision);
