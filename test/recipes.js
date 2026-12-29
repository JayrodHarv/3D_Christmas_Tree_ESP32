// Check recipes against the same player used by the ESP32.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {A,recipes,build}=vm.runInNewContext(fs.readFileSync('data/app.js','utf8')+';({A:Animator,recipes:effectRecipes,build:buildEffect})',{window:{addEventListener(){}}});
const points=require('../corrected.json').leds.filter((p,i)=>i%4===0).map(p=>[p.x,p.y,p.z]);
const normalized=A.normalize(points.map(([x,y,z])=>({x,y,z})));
const times=Array.from({length:32},(_,i)=>i*.367);
for(const [id] of recipes){
 const movie=build(id,{seed:42,count:4,speed:1,color:'#d2c4ff',palette:'Winter'});
 assert.equal(A.serialize(movie),A.serialize(A.load(JSON.parse(A.serialize(movie)))));
 const frames=times.map(t=>A.frame(movie,t%movie.duration,normalized,null,t).flat());
 assert(frames.flat().some(v=>v>5),id+' dark');
 assert(frames.some(f=>f.some((v,i)=>Math.abs(v-frames[0][i])>2)),id+' static');
 if(process.argv[2]){
  const native=require('node:child_process').execFileSync(process.argv[2],['--motion'],{input:JSON.stringify({...movie,points,times}),encoding:'utf8'}).trim().split(/\s+/).map(Number);
  assert.equal(native.length,frames.flat().length);
  frames.flat().forEach((v,i)=>assert(Math.abs(native[i]-v)<1,`${id} sample ${i}: ${v} vs ${native[i]}`));
 }
}
console.log(recipes.length,'dynamic recipes passed');
