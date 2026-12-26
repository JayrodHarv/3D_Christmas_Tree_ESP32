// Run from the project root: node test/scanner.js
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const S=vm.runInNewContext(fs.readFileSync('data/app.js','utf8')+';scanEngine()',{window:{addEventListener(){}}});
const config={distance:1000,fov:90,width:800,height:600,rotation:1};
const points=[[-100,80,-70],[32,-50,35],[20,120,100],[100,0,40]];
// Independent pinhole projection using the Python tool's front/right/back/left order.
const views=[0,1,2,3].map(i=>points.map(([x,y,z])=>{
  const [u,v]=[[x,y],[-y,x],[-x,-y],[y,-x]][i],scale=400/(1000+v);
  return {x:400+scale*u,y:300-scale*z,confidence:1};
}));
const result=S.solve({views,config});
points.forEach(([x,y,z],i)=>{
  const p=result.raw[i];assert(Math.hypot(p[0]-(x-13),p[1]-(y-37.5),p[2]-(z+70))<.001);
  assert(result.quality[i].error<.001);
});
views[3][0].x+=80;
views[0][1]=null;views[2][1]=null;views[3][1]=null;
const sparse=S.solve({views,config});assert.equal(sparse.raw[1],null);assert.equal(sparse.quality[0].used,3);
const pixels=new Uint8ClampedArray(80*60*4);
function light(x,y){for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const k=4*((y+i)*80+x+j);pixels.fill(255,k,k+3);}}
light(20,20);const background=pixels.slice();
assert.equal(S.detect({pixels,background,width:80,height:60,threshold:35,crop:0}),null);
light(40,45);const p=S.detect({pixels,background,width:80,height:60,threshold:35,crop:0});
assert(Math.abs(p.x-40)<.1 && Math.abs(p.y-45)<.1 && p.confidence>.5);
const raw=[[0,0,0],[1,0,0],[500,0,0],[3,0,0],null,null,[6,0,0],null];
const fixed=S.suggest({raw,limit:10,quality:[]});
assert.equal(fixed[2][0],2);assert.equal(fixed[4][0],4);assert.equal(fixed[5][0],5);assert.equal(fixed[7],null);assert.equal(raw[2][0],500);
console.log('Camera detection, 3D projection, bad views, gaps and corrections passed');
