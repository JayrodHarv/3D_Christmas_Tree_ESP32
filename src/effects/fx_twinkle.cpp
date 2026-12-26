#include "fx_twinkle.h"
#include "effects.h"

void fx_twinkle_run(float phase) {
    static float steps=0;
    steps+=playback_speed();
    while(steps>=1) {
        steps-=1;
        fadeToBlackBy(leds, treeSettings.ledCount, 20);
        leds[random16(treeSettings.ledCount)] = ColorFromPalette(RainbowColors_p, random8());
    }
}