const assert=require('node:assert/strict'),{burstReceiver,decodeBurst}=require('../scripts/burst');
const slots=require('child_process').execFileSync(process.argv[2],['emit'],{encoding:'utf8'}).trim().split('\n');
assert.equal(slots.length,16);
for(let id=0;id<550;id++){
 const bits=slots.slice(1).map(s=>+(s[id]==='B'));
 assert.equal(decodeBurst(bits,550).id,id);
 for(let i=0;i<15;i++){
  const bad=bits.slice();bad[i]^=1;assert.equal(decodeBurst(bad,550).id,id);
  bad[(i+1)%15]^=1;assert.equal(decodeBurst(bad,550),null);
  const lost=bits.slice();lost[i]=null;assert.equal(decodeBurst(lost,550).id,id);
 }
}
function scan(moving,stripe=false){
 const rx=burstReceiver(550),w=400,h=320,a=new Uint8ClampedArray(w*h*4);let result;
 for(let t=0;t<=3880;t+=40){
  a.fill(0);const slot=t%3800<2000?0:1+Math.floor((t%3800-2000)/120);
  for(let i=0;i<80;i++){
   const col=slots[slot][i*6],x=25+36*(i%10)+Math.round((moving?30:3)*Math.sin(t/420)),y=25+36*Math.floor(i/10)+Math.round(2*Math.cos(t/230));
   for(let j=-7;j<=7;j++)for(let k=-7;k<=7;k++)a[((y+j)*w+x+k)*4+'RGB'.indexOf(col)]=Math.max(Math.abs(j),Math.abs(k))<3?180+i%70:75;
  }
  // A reflection can cover more pixels than all 80 green cores combined.
  if(stripe&&t>=800)for(let y=40;y<280;y++)for(let x=376;x<388;x++)a[(y*w+x)*4]=255;
  if(stripe&&t===1960)a.fill(0); // one dark exposure at the transition
  let s=rx.frame(a,w,h,t);if(s.points)result=s.points;
  if(stripe&&t<1960)assert(s.sync,`false start at ${t}`);
 }
 return result||[];
}
assert.deepEqual(scan(false,true).map(p=>p.id).sort((a,b)=>a-b),Array.from({length:80},(_,i)=>6*i));
assert.deepEqual(scan(false).map(p=>p.id).sort((a,b)=>a-b),Array.from({length:80},(_,i)=>6*i));assert.equal(scan(true).length,0);console.log('SECDED + jitter + bloom + motion rejection passed');const wash=new Uint8ClampedArray(100*100*4);for(let i=2;i<wash.length;i+=4)wash[i]=245;
assert(burstReceiver(550).frame(wash,100,100,0).suppressed>=4900,'flat glare suppressed');