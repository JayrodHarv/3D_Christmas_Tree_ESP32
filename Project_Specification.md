## Animation System
Animation system requirements:
1. Animations work for any given Christmas tree LED coordinates
- All animations need to be stored in terms of "animation object" states rather than LED states. The straight forward approach to pre-rendering animations is to store the state of each LED in every frame (its brightness and color). The animation objects are responsible for updating the LED states per frame, based on the LEDs proximity to the object. This approach doesn't work if the LED coordinates change, so we need to store the animation object's state instead and update each LED at runtime based on the object's proximity to each LED.
2. Animations are able to be created & editted using a GUI application
- I created a python GUI application using matplotlib and Tkinter in order to provide a visual way to create & edit animations and save them as json files. You can add animation objects that each have a set of keyframes and parameters associated with each keyframe. Each object has a layer level, which determines which object will appear above the others or if they will merge their colors together at the same layer. Each object has a color that it will change any LED inside its area to. This application provides a live preview of the animations as you are creating them.
3. Animation colors can be determined at runtime
4. New animations can be added without re-flashing microcontroller (Uploaded via web interface)
5. Animation json files are small enough to fit into ESP32 memory

```json
# Example of an animation JSON file
{
  "name": "spheres",
  "duration": 5.0,
  "fps": 30.0,
  "tracks": [ ... ]
}
```

```json
# Example of an animation JSON file
{
  "name": "spheres",
  "duration": 5.0,
  "fps": 30.0,
  "tracks": [ ... ]
}
```