// g++ -std=c++17 -I.pio/libdeps/esp32dev/ArduinoJson/src test/playback.cpp -o playback
// node test/playback.js ./playback
const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=require('node:vm').runInNewContext(fs.readFileSync('data/app.js','utf8')+';Animator',{window:{addEventListener(){}}});
const read=file=>JSON.parse(fs.readFileSync(file));
const points=engine.normalize(read('corrected.json'));
const names=['random_plane_scan','spheres','candy_cane_swirl','spinning_plane','plane&sphere','vertical_scan'].map(n=>'animations/'+n+'.json');
const actual=require('node:child_process').execFileSync(process.argv[2],names,{encoding:'utf8',maxBuffer:4000000}).trim().split(/\s+/).map(Number);
let i=0;
for(const name of names) {
  const project=engine.load(read(name));
  for(let k=0;k<=8;k++) for(const value of engine.frame(project,project.duration*k/8,points).flat()) {
    assert(Math.abs(actual[i]-value)<1,`${name} frame ${k} value ${i}: ${actual[i]} vs ${value}`);i++;
  }
}
assert.equal(i,actual.length); console.log(i,'RGB components matched within one brightness step');
