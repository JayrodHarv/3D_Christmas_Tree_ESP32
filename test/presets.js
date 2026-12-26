// Run from the repository root: node test/presets.js
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Animator:A,example}=vm.runInNewContext(fs.readFileSync('data/app.js','utf8')+';({Animator,example})',{window:{addEventListener(){}}});
const points=A.normalize(JSON.parse(fs.readFileSync('corrected.json')));
for(const name of ['Rainbow','Spiral','Twinkle','Wave','Solid','Spectrum','Random Color','Plane']) {
  const source=JSON.parse(fs.readFileSync('animations/'+name+'.json'));
  assert(!source.background && source.tracks.length);
  const movie=A.load(source),frames=t=>A.frame(movie,t%movie.duration,points,null,t);
  assert.equal(A.serialize(movie),A.serialize(example(name)));
  assert.equal(A.serialize(movie),A.serialize(A.load(JSON.parse(A.serialize(movie)))));
  const old=A.load({name,duration:5,tracks:[],background:name});
  assert(!old.background && old.tracks.length);
  const frame=frames(1),colors=new Set(frame.map(String));
  assert(frame.some(c=>Math.max(...c)>10),name);
  if(name==='Solid')assert(frame.every(c=>String(c)==='255,255,255'));
  if(name==='Wave')assert.deepEqual(colors,new Set(['255,0,0','255,165,0','255,255,0','0,128,0','0,0,255','128,0,128']));
  if(name==='Random Color')assert.notEqual(JSON.stringify(A.frame(A.forPlayback(movie,42),1,points)),JSON.stringify(frame));
  if(['Solid','Random Color','Spectrum'].includes(name))assert.equal(colors.size,1);
  else assert(colors.size>1);
  if(!['Solid','Random Color'].includes(name))assert.notEqual(JSON.stringify(frame),JSON.stringify(frames(1.5)));
}
console.log('All eight JSON presets: offline copies, migration, round trips and animation behavior passed');
