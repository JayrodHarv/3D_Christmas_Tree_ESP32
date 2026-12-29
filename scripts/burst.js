// One green reference, one shared image registration per frame. No lamp-to-lamp tracking.
function decodeBurst(samples,count){
 if(samples.length===28){ // original controller: complementary LSB pairs
  let word=0,weak=0;
  for(let i=0;i<28;i+=2){
   const a=samples[i],b=samples[i+1];if(a===b)return null;
   if(a==null||b==null)weak++;
   word|=(a??(1-b))<<(i/2);
  }
  const n=word>>4;
  return weak<=3&&n&&n<=count&&(word&15)===((n^(n>>4)^(n>>8))&15)?{id:n-1,confidence:weak?.45:1}:null;
 }
 if(samples.length!==15)return null;
 const bits=samples.map((b,i)=>b==null?null:b^(i&1));
 const gaps=[];let parity=0,check=0;
 for(let i=0;i<15;i++){
  if(bits[i]==null)gaps.push(i);
  else if(bits[i]){parity^=1;if(i<14)check^=i+1}
 }
 if(gaps.length>2)return null;
 if(gaps.length){
  let found=false;
  for(let v=0;v<(1<<gaps.length);v++){
   let p=parity,c=check;
   gaps.forEach((j,k)=>{bits[j]=(v>>k)&1;if(bits[j]){p^=1;if(j<14)c^=j+1}});
   if(!c&&!p){found=true;break}
  }
  if(!found)return null;
 }else if(parity){if(check===15)return null;bits[(check||15)-1]^=1}
 else if(check)return null;
 let n=0;for(let j=14;j>0;j--)if(j&(j-1))n=2*n+bits[j-1];
 return n&&n<=count?{id:n-1,confidence:gaps.length||parity?.45:1}:null;
}
function burstReceiver(count){
 let start=null,pilot=null,lastGreen=null,last=null,points=[],frames=[],dx=0,dy=0,peak=0,miss=0,mode=120;
 let signal,mask,queue,width,height;
 function reset(){start=pilot=lastGreen=last=null;points=[];frames=[];dx=dy=peak=miss=0}
 // Isolate green cores, splitting connected halos at local peaks.
 function anchors(w,h){
  const list=[];
  for(let i=0;i<signal.length;i++){
   const value=signal[i];if(!mask[i])continue;
   let top=true;
   for(let y=-2;y<=2&&top;y++)for(let x=-2;x<=2;x++)if(signal[i+y*w+x]>value){top=false;break}
   if(!top)continue;
   let x=0,y=0,total=0,n=1;queue[0]=i;mask[i]=0;
   for(let j=0;j<n;j++){
    const z=queue[j],u=z%w,v=Math.floor(z/w),weight=signal[z];
    x+=u*weight;y+=v*weight;total+=weight;
    for(const k of [z-1,z+1,z-w,z+w])if(mask[k]&&signal[k]>=value*.84&&Math.abs(k%w-u)<=1){queue[n++]=k;mask[k]=0}
   }
   if(n>Math.max(1200,w*h*.004)||total<value)continue;
   list.push({x:x/total,y:y/total,value});if(list.length>count*8+500)return [];
  }
  list.sort((a,b)=>b.value-a.value);
  const kept=[];
  for(const p of list){if(!kept.some(q=>(q.x-p.x)**2+(q.y-p.y)**2<25))kept.push(p);if(kept.length>=count*2)break}
  return kept;
 }
 function align(w){
  let best=-Infinity,xx=dx,yy=dy;
  const step=Math.max(1,Math.ceil(points.length/96));
  for(let y=dy-5;y<=dy+5;y++)for(let x=dx-5;x<=dx+5;x++){
   let score=-.01*((x-dx)**2+(y-dy)**2);
   for(let j=0;j<points.length;j+=step){const p=points[j];score+=Math.abs(signal[(Math.round(p.y)+y)*w+Math.round(p.x)+x]||0)}
   if(score>best){xx=x;yy=y;best=score}
  }
  dx=xx;dy=yy;peak=Math.max(peak,Math.hypot(dx,dy));
  return best/(Math.ceil(points.length/step)||1);
 }
 function finish(duration){
  const ms=duration<3000?120:160,n=ms===120?15:28;mode=ms;
  const result={period:ms,anchors:points.length,drift:peak,points:[],duplicates:0,corrected:0};
  if(Math.abs(duration-ms*n)>95)return {...result,error:'Timing gap. Wait for the next complete burst.'};
  if(peak>14||miss>frames.length*.35)return {...result,error:'Too much motion or glare. Brace the phone and retry.'};
  // Choose one common exposure phase for the entire image. Avoid accepting a
  // shifted sequence simply because single-bit repair can force it to fit.
  let best=-1,choice;
  for(const phase of [0,-18,18,-36,36]){
   const trial={...result};
  const bins=Array.from({length:n},()=>[]);
  for(const f of frames){const k=Math.floor((f.t-phase)/ms),offset=(f.t-phase)%ms;if(offset>=20&&offset<=ms-26&&bins[k])bins[k].push(f.values)}
  trial.empty=bins.filter(b=>!b.length).length;
  const ids=new Map();
  points.forEach((p,j)=>{
   const samples=bins.map(b=>{
    let sum=0,magnitude=0;for(const v of b){sum+=v[j];magnitude+=Math.abs(v[j])}
    return magnitude<30||Math.abs(sum)<.5*magnitude?null:Number(sum>0);
   });
   const hit=decodeBurst(samples,count);if(!hit)return;
   const q={x:p.x,y:p.y,...hit},old=ids.get(hit.id);
   if(old===undefined)ids.set(hit.id,q);
   else if(old&&Math.hypot(q.x-old.x,q.y-old.y)>9){ids.set(hit.id,null);trial.duplicates++}
  });
  trial.points=[...ids.values()].filter(Boolean);trial.corrected=trial.points.filter(p=>p.confidence<.5).length;
   const score=trial.points.length-.85*trial.corrected;
   if(score>best){best=score;choice=trial}
   if(score>points.length*.85)break;
  }
  Object.assign(result,choice);
  if(ms===120&&result.points.length&&(result.points.length<.35*points.length||result.corrected>result.points.length*.60))
   return {...result,points:[],error:'Too many uncertain bits. Hold steady for a repeat.'};
  if(!result.points.length)result.error='No valid IDs. Check focus, framing and glare.';
  return result;
 }
 function frame(a,w,h,t,preview){
  if(w!==width||h!==height){width=w;height=h;signal=new Int16Array(w*h);mask=new Uint8Array(w*h);queue=new Int32Array(w*h);reset()}
  if(last!==null&&(t<last||t-last>340))reset();last=t;
  let green=0,data=0,high=0;
  for(let j=0;j<a.length;j+=16)high=Math.max(high,a[j],a[j+1],a[j+2]);
  const cut=Math.max(85,Math.round(high*.61));
  for(let i=0,j=0;i<signal.length;i++,j+=4){
   const r=a[j],g=a[j+1],b=a[j+2],m=Math.max(r,b);let key=0;
   if(g>=cut&&g-m>30){key=2;green++}
   else if(m>=cut&&Math.abs(r-b)>32&&m>g+12){key=r>b?1:3;data++}
   mask[i]=key===2?1:0;signal[i]=key===2?g-m:key?b-r:0;if(preview)preview[i]=key;
  }
  // Exclude broad flat color fields, not the edges of isolated lamp cores.
  // Read neighbors from unmodified RGB so the result is traversal independent.
  let suppressed=0;
  const radius=15,dy4=radius*w*4,dx4=radius*4;
  for(let y=radius;y<h-radius;y++)for(let i=y*w+radius;i<(y+1)*w-radius;i++){
   if(!signal[i])continue;
   const j=i*4+(mask[i]?1:signal[i]>0?2:0),floor=a[j]-32;
   if(a[j-dx4]<floor||a[j+dx4]<floor||a[j-dy4]<floor||a[j+dy4]<floor)continue;
   if(mask[i])green--;else data--;
   signal[i]=mask[i]=0;if(preview)preview[i]=0;suppressed++;
  }
  // Vote by spatial coverage, not area: a bright red reflection can easily
  // outnumber the green cores in pixels but occupies few independent tiles.
  // Reuse the flood-fill scratch buffer before anchors() needs it.
  const cols=Math.ceil(w/24),cells=cols*Math.ceil(h/24);
  queue.fill(0,0,cells);
  for(let i=0;i<signal.length;i++)if(signal[i]){
   const cell=Math.floor(i/w/24)*cols+Math.floor(i%w/24);
   queue[cell]|=mask[i]?1:2;
  }
  let greenTiles=0,dataTiles=0;
  for(let i=0;i<cells;i++){greenTiles+=queue[i]&1;dataTiles+=queue[i]>>1}
  const sync=green>=Math.min(18,count*2)&&(greenTiles===dataTiles?green>data:greenTiles>dataTiles);
  const out={sync,green,data,suppressed,cut,period:mode,dx,dy,drift:peak,anchors:points.length,reference:points};
  if(sync){
   if(start!==null){if(t-start<1650)return out;Object.assign(out,finish(t-start));reset()}
   pilot??=t;lastGreen=t;
   // Refresh the reference near the transition, not at the start of the flash.
   if(t-pilot>=55){const next=anchors(w,h);if(next.length)points=next}
   out.reference=points;return out;
  }
  if(start===null){
   // Keep the reference across a brief dark exposure, never a stale gap.
   if(pilot!==null&&t-lastGreen<=120&&data<Math.min(8,count))return out;
   if(pilot===null||t-lastGreen>120||t-pilot<110||!points.length){pilot=null;points=[];return out}
   start=t;pilot=null;
  }
  if(t-start>4650){reset();return {...out,error:'Missed green sync. Waiting for a fresh burst.'}}
  for(let i=0;i<mask.length;i++)if(mask[i])signal[i]=0;
  const score=align(w),values=new Int16Array(points.length);
  if(score<15)miss++;
  else points.forEach((p,j)=>{
   const x=Math.round(p.x)+dx,y=Math.round(p.y)+dy;if(x<2||x>=w-2||y<2||y>=h-2)return;
   let sum=0,n=0;
   for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
    const s=signal[(y+v)*w+x+u];if(s){sum+=s;n++}
   }
   if(n)values[j]=Math.round(sum/n);
  });
  frames.push({t:t-start,values});if(frames.length>640){reset();return {...out,error:'Too many frames. Retrying.'}}
  if(t-start>1920)mode=160;
  return {...out,elapsed:t-start,period:mode,dx,dy,drift:peak,score};
 }
 return {frame,reset};
}
if(typeof module!=='undefined')module.exports={burstReceiver,decodeBurst};