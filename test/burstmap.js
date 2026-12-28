const assert=require('assert/strict'),{burstMap}=require('../scripts/burstmap'),pts=require('../corrected.json').leds;
const cfg={width:800,height:600,distance:720,fov:60};
const views=Array.from({length:10},(_,i)=>{
 const a=.37*i,c=Math.cos(a),s=Math.sin(a);
 return pts.filter(p=>i===0?p.id<17:(p.id+i)%4).map(({id,x,y,z})=>{let f=400/Math.tan(Math.PI/6)/(720+c*y-s*x);return {id,x:400+f*(c*x+s*y),y:300-f*(z-230),confidence:1}})
});
const m=burstMap(cfg,550,views);console.log(m.indices,m.raw.filter(Boolean).length);assert(m.indices.length>=9&&m.raw.filter(Boolean).length>530);
const errors=m.raw.flatMap((p,i)=>p?[Math.abs(p[2]-pts[i].z+2)]:[]).sort((a,b)=>a-b);console.log('median height error',errors[270]);assert(errors[270]<22);
assert(!burstMap(cfg,550,[views[1],views[1]]).raw.some(Boolean));const reverse=burstMap(cfg,550,views.slice(1,5).reverse());assert(reverse.raw.filter(Boolean).length>500,'reverse sweep');
