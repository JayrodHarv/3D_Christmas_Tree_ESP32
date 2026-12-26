// Run from repository root: node test/animator.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('data/app.js','utf8');
const engine = vm.runInNewContext(source+'\n;typeof Animator !== "undefined" && Animator',  {window:{addEventListener(){}} , Object, Array, Math});
assert.equal(typeof engine?.frame, 'function', 'Animation engine missing');
const read = name => JSON.parse(fs.readFileSync(name+'.json'));
const points = engine.normalize(read('corrected'));
assert.equal(points.length,550);
for (const name of ['candy_cane_swirl','plane&sphere','spheres','spinning_plane','vertical_scan']) {
  const project = engine.load(read('animations/'+name));
  for (const t of [0,project.duration/2,project.duration]) {
    const colors = engine.frame(project,t,points);
    assert.equal(colors.length,550);
    assert(colors.every(rgb=>rgb.length===3 && rgb.every(v=>v>=0 && v<=255)));
  }
}
assert.throws(()=>engine.load(read('coords')));
assert.throws(()=>engine.normalize([]));

 const cone=engine.load({duration:2,tracks:[{obj:{shape:'cone',pos:[0,0,1],color:{mode:'channel',channel:'channel6'}}}]});
 const probes=[[0,0,.5],[0,0,1.1],[.27,0,.5]];
 for (const [i,color] of ['255,0,0','255,255,0','0,255,0','0,255,255','0,0,255','255,0,255'].entries()) {
   const values=engine.frame(cone,i/3,probes);
   assert.equal(values[0].map(Math.round).join(),color);
   assert.equal(values[1].join(),'0,0,0');
   assert(Math.abs(Math.max(...values[2])-127.5)<1e-6);
 }

// Do not invent a key when re-opening a track after its last key was deleted.
const empty = engine.load({duration:1,tracks:[{obj:{shape:'sphere'},keyframes:[]}]});
assert.equal(empty.tracks[0].keyframes.length,0);
const blend = engine.load({duration:1,tracks:[[255,0,0],[0,255,0]].map(rgb=>({
  obj:{shape:'sphere',color:{rgb}},
}))});
assert.equal(engine.frame(blend,0,[[0,0,.5]])[0].join(),'255,255,0');
blend.tracks[1].keyframes[0].state.layer = 1;
assert.equal(engine.frame(blend,0,[[0,0,.5]])[0].join(),'0,255,0');
// tree_animator.py normalizes cone axes in place, so NumPy needs float tokens.
const exported = engine.serialize(cone);
assert.match(exported, /"dir_z": -1\.0\b/);
assert.equal(JSON.stringify(JSON.parse(exported)),JSON.stringify(cone));
const track = engine.load(read('animations/vertical_scan')).tracks[0];
assert.equal(engine.adjacent(track,0,1,2),2);
assert.equal(engine.adjacent(track,2,-1,2),0);
assert.equal(engine.adjacent(track,0,1,1),undefined);
assert.equal(engine.adjacent(undefined,0,1,2),undefined);
// Plane is a translating band, not a rotating plane through the origin.
const sweep=engine.sweep([[0,0,0],[0,1,1],[0,0,2]]);
sweep.sync({axis:2,direction:1,position:-1,rgb:[255,0,0]});
assert.equal(sweep.advance(0)[0][0],255);
assert.equal(sweep.advance(2.5)[1][0],255);
assert.equal(sweep.advance(0)[2][0],0);
const faded=sweep.advance(.4)[1][0];
assert(faded>0 && faded<40);
sweep.sync({axis:1,direction:-1,position:1,rgb:[0,255,0]});
assert.equal(sweep.advance(0)[1][1],255);
assert.equal(sweep.advance(0)[0][1],0);
console.log('Animation engine checks passed');
for(const background of ['Plane','Rainbow','Solid','Spectrum','Spiral','Wave','Twinkle','Random Color']) {
  const movie=engine.load({name:'Custom',background,duration:5,tracks:[]});
  assert.equal(JSON.parse(engine.serialize(movie)).background,background);
  assert.equal(engine.preview(points).render(movie,1,.05).length,points.length);
}
assert.throws(()=>engine.load({duration:1,background:'unknown',tracks:[]}));
assert.deepEqual(Array.from(engine.frame({tracks:[]},0,[[0,0,0]],[[10,20,30]])[0]),[10,20,30]);
// Reading the next title must not consume it or change playback order.
const pick=vm.runInNewContext(source+'\nshuffleBag()', {window:{addEventListener(){}}});
const pool=['Plane','Rainbow','Spiral','Winter'];
let now='Plane';
for(let round=0;round<4;round++) {
  const seen=new Set();
  for(const _ of pool) {
    const next=pick(pool,now,true);
    assert.equal(pick(pool,now,true),next);
    assert.notEqual(next,now);
    assert.equal(pick(pool,now),next);
    seen.add(next);now=next;
  }
  assert.equal(seen.size,pool.length);
}
