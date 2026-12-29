const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const {A,example}=vm.runInNewContext(fs.readFileSync('data/app.js','utf8')+';({A:Animator,example})',{window:{addEventListener(){}}});
const load=n=>A.load(JSON.parse(fs.readFileSync('animations/'+n+'.json')));
for(const file of fs.readdirSync('animations').filter(f=>f.endsWith('.json'))){
 const name=file.slice(0,-5);assert.match(name,/^[A-Z0-9][a-z0-9]*( [A-Z0-9][a-z0-9]*)*$/);
 assert(!['Solid','Vertical Scan'].includes(name));assert.equal(load(name).name,name);
}
assert.equal(A.load({name:'sPINNiNg_plane',tracks:[],duration:1}).name,'Spinning Plane');
const pts=A.normalize(require('../corrected.json')),c=load('Candy Cane Swirl');
assert.equal(A.serialize(c),A.serialize(example(c.name)));
assert.deepEqual(A.frame(c,0,pts).flat().map(Math.round),A.frame(c,c.duration,pts).flat().map(Math.round));
assert.notDeepEqual(A.frame(c,0,pts),A.frame(c,1,pts));
const b=load('Breathing Tree'),probe=[[0,0,0],[0,0,1],[.6,0,0],[0,0,2]];
const lit=t=>Array.from(A.frame(b,t,probe),rgb=>rgb.some(Boolean));
assert.deepEqual(lit(.6),[true,false,false,false]);assert(lit(3).every(Boolean));
const g=load('Violet Glint');assert(g.tracks.length>=3&&g.tracks.every(t=>t.obj.shape==='plane'));
assert.equal(A.serialize(g),A.serialize(example(g.name)));
for(const tr of g.tracks){
 const m=tr.motion,cycle=m.period+m.gap+m.trail;
 const durations=new Set();
 for(let pass=0;pass<6;pass++){
  let ticks=0;
  for(let k=0;k<cycle*100;k++)if(A.resolve(tr,pass*cycle+k/100,probe).visible)ticks++;
  assert(ticks>=(m.period+m.trail)*40-1 && ticks<=(m.period+m.trail)*100+1);
  durations.add(ticks);
 }
 assert(durations.size>=3,'Each glint should change speed between passes');
}
assert(!A.frame(g,0,pts).flat().some(Boolean));
const starts=new Set();for(const tr of g.tracks){let on=false;for(let k=0;k<600;k++){
 const visible=A.resolve(tr,k/20,pts).visible;if(visible&&!on)starts.add(k);on=visible;
}}
assert(starts.size>8);console.log('Library titles, seamless swirl, expanding breath and staggered glint passed');