// node test/motion.js [native playback executable]
const assert=require('node:assert/strict'),fs=require('node:fs');
const A=require('node:vm').runInNewContext(fs.readFileSync('data/app.js','utf8')+';Animator',{window:{addEventListener(){}}});
const source=JSON.parse(fs.readFileSync('animations/Random Plane Scan.json'));
const project=A.load(source),tr=project.tracks[0];
assert.deepEqual(JSON.parse(A.serialize(project)).tracks[0].motion,source.tracks[0].motion);
const maps=[[[5,-1,2],[6,8,15],[7,17,28]], [[-100,0,-1],[0,0,-.5],[100,0,0]], [[9,9,9]]];
for(const rows of maps){
  const pts=A.normalize(rows.map(([x,y,z])=>({x,y,z})));
  for(const t of [0,2.5,5]) assert(A.frame(project,t,pts).flat().some(n=>n>240));
  assert(A.frame(project,5.4,pts).flat().some(n=>n>0 && n<200));
  const colors=new Set();
  for(let k=0;k<12;k++) {
    const time=k*5.8+.1;
    const first=A.resolve(tr,time,pts).color.rgb;
    assert.deepEqual(first,A.resolve(tr,time+3,pts).color.rgb);
    colors.add(first.join());
  }
  assert(colors.size>6);
  const snapshot=A.frame(project,2.7,pts);A.frame(project,10,pts);
  assert.deepEqual(snapshot,A.frame(project,2.7,pts));
}
const invalid=JSON.parse(JSON.stringify(source));invalid.tracks[0].motion.period=0;
assert.throws(()=>A.load(invalid));
console.log('Portable sweep, timing, trail, seeded random and seek passed');
const custom={name:'Portable',duration:2,tracks:[{
  obj:{shape:'sphere',obj_id:'Pulse',pos:[0,0,1]},motion:{seed:12,period:1.6,loop:'pingpong',trail:.35,gap:.2,
    drivers:[{target:'radius',mode:'noise',trigger:'loop',seconds:.8,lo:.1,hi:.9},
      {target:'color',mode:'palette',trigger:'interval',seconds:.4,values:['#87ee99','#a808ff','#ffff00']},
      {target:'opacity',mode:'sine',trigger:'loop',seconds:2,lo:.3,hi:1},
      {target:'y',mode:'choice',trigger:'start',values:[.25,.75]},
      {target:'z',mode:'range',trigger:'key',lo:.3,hi:.75},
      {target:'x',mode:'ramp',trigger:'loop',lo:.1,hi:.9}]}
}]};
const pulse=A.load(custom).tracks[0];
const line=[[0,0,0],[1,1,1]];
assert.equal(A.resolve(pulse,.8,line).pos[0],.5);
assert.equal(A.resolve(pulse,2.05,line).visible,false);
assert(A.resolve(pulse,2.2,line).pos[0]>.85);
const once=JSON.parse(JSON.stringify(pulse));once.motion.loop='once';assert.equal(A.resolve(once,3,line).visible,false);
assert.throws(()=>A.load({...source,tracks:[{...source.tracks[0],motion:{...tr.motion,drivers:[{target:'color',mode:'palette',values:[],trigger:'start'}]}}]}));
const cardinal=JSON.parse(JSON.stringify(source));
cardinal.tracks[0].motion.sweep.axes='xyz';
const tilted=JSON.parse(JSON.stringify(source));
tilted.tracks[0].motion.sweep={axes:'angle',direction:'forward'};
const tilt=A.load(tilted).tracks[0];
const cloud=[[0,0,1],[1,-1,0],[-.7,.6,0],[.3,.5,.1]];
const directions=new Set();
for(let pass=0;pass<12;pass++) {
  const start=pass*5.8,first=A.resolve(tilt,start,cloud);
  const normal=A.axis(first.params,'plane');
  assert(normal.every(v=>Math.abs(v)>1e-6));
  directions.add(normal.join());
  const dot=p=>p.reduce((sum,x,i)=>sum+x*normal[i],0);
  const projections=cloud.map(dot),lo=Math.min(...projections),hi=Math.max(...projections);
  for(const f of [0,.5,1]) {
    const pose=A.resolve(tilt,start+5*f,cloud);
    assert.deepEqual(A.axis(pose.params,'plane'),normal);
    assert(Math.abs(dot(pose.pos)-(lo+f*(hi-lo)))<1e-6);
  }
}
assert.equal(directions.size,12);
tilted.tracks[0].motion.sweep.direction='random';
if(process.argv[2]) {
  const execute=require('node:child_process').execFileSync;
  const times=[0,.041,.27,.8,1.12,1.62,1.91,2.05,2.22,2.9,4.75,5,5.42,5.8,6.2,11.6,14.1,17.63,24.2,38.7,122.28];
  let count=0;
  for(const points of [...maps,...[17,113,421].map((n,k)=>Array.from({length:n},(_,i)=>[
    Math.sin(i)*[100,4,3][k]+70,Math.cos(i*.3)*[3,9,20][k]-82,i/n*[1,300,24][k]]))]) {
    const normalized=A.normalize(points.map(([x,y,z])=>({x,y,z})));
    for(const input of [cardinal,custom,tilted,require('../animations/Violet Glint.json')]) {
      const movie=A.load(input);
      const native=execute(process.argv[2],['--motion'],{input:JSON.stringify({...movie,points,times}),encoding:'utf8'}).trim().split(/\s+/).map(Number);
      let i=0;
      for(const time of times) for(const v of A.frame(movie,time%movie.duration,normalized,null,time).flat()) {
        assert(Math.abs(native[i]-v)<1,`${input.name} at ${time}s on ${points.length} LEDs: ${native[i]} vs ${v}`);i++;
      }
      assert.equal(i,native.length);count+=i;
    }
  }
  console.log(count,'portable RGB comparisons passed');
}
const extra=JSON.parse(JSON.stringify(tr));
extra.motion.drivers.unshift({target:'opacity',mode:'ramp',lo:0,hi:1,trigger:'loop'});
assert.deepEqual(A.resolve(extra,1,line).color.rgb,A.resolve(tr,1,line).color.rgb,'adding opacity should not reroll color');
const fresh=JSON.parse(JSON.stringify(project));fresh.tracks[0].motion.fresh=true;
assert.notDeepEqual(A.forPlayback(fresh,12).tracks[0].motion.seed,A.forPlayback(fresh,13).tracks[0].motion.seed);
assert.equal(A.forPlayback(project,12).tracks[0].motion.seed,tr.motion.seed);
assert.equal(fresh.tracks[0].motion.seed,tr.motion.seed);