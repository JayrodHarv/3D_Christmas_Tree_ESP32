const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const level=vm.runInNewContext(fs.readFileSync('data/app.js','utf8')+';levelScan',{window:{addEventListener(){}}});
const ring=Array.from({length:480},(_,i)=>{
  const z=Math.floor(i/24)*100,a=i*Math.PI/12,r=550-z*.24;
  return [r*Math.cos(a),r*Math.sin(a),z];
});
const tilt=([x,y,z])=>[.96*x+.28*z+90,y,.96*z-.28*x];
const raw=ring.map(tilt);raw.push(null);
const p={raw,final:raw.slice()};p.final[0]=raw[1];
level(p);
assert(p.levelDegrees>14 && p.levelDegrees<19);
assert.equal(p.raw[480],null);assert.deepEqual(p.final[0],p.raw[1]);
assert(Math.max(...ring.map((q,i)=>Math.hypot(...q.map((v,k)=>v-p.raw[i][k]))))<5);
const once=JSON.stringify(p);level(p);assert.equal(JSON.stringify(p),once);
for(const raw of [ring,[null,...ring.slice(0,5)],ring.slice(0,24)]) {
  const p={raw,final:raw.slice()};level(p);assert.equal(p.raw,raw);
}
console.log('Tilt, missing IDs, edits, sparse scans and repeated imports passed');
