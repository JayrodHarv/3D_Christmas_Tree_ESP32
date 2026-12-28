// Calibrated sparse reconstruction. World coordinates are the first camera axes
// (right, down, forward). Scale comes from the initial trunk distance only.
function burstMap({width,height,distance,fov},count,views){
 const f=width/2/Math.tan(fov*Math.PI/360),cx=width/2,cy=height/2;
 const {sin,cos,hypot,abs}=Math;
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const l=hypot(...a)||1;return a.map(x=>x/l)};
 const median=a=>a.sort((x,y)=>x-y)[a.length>>1];
 function camera(v){
  const [a,b,c,...o]=v,x=[cos(a),0,sin(a)],z=[-sin(a)*cos(b),sin(b),cos(a)*cos(b)],y=cross(z,x);
  const u=x.map((t,i)=>t*cos(c)+y[i]*sin(c)),w=y.map((t,i)=>t*cos(c)-x[i]*sin(c));
  return {v,o,u,w,z};
 }
 function ray(cam,p){return unit(cam.z.map((t,i)=>t+cam.u[i]*(p.x-cx)/f+cam.w[i]*(p.y-cy)/f))}
 function project(cam,X){const l=diff(X,cam.o),z=dot(l,cam.z);return z>.04?[cx+f*dot(l,cam.u)/z,cy+f*dot(l,cam.w)/z]:[1e4,1e4]}
 function solve(A,b){
  for(let i=0;i<b.length;i++){
   let m=i;for(let j=i+1;j<b.length;j++)if(abs(A[j][i])>abs(A[m][i]))m=j;
   [A[m],A[i]]=[A[i],A[m]];[b[m],b[i]]=[b[i],b[m]];
   const d=A[i][i];if(abs(d)<1e-10)return null;
   for(let j=i;j<b.length;j++)A[i][j]/=d;b[i]/=d;
   for(let j=0;j<b.length;j++)if(j!==i){const t=A[j][i];for(let k=i;k<b.length;k++)A[j][k]-=t*A[i][k];b[j]-=t*b[i]}
  }
  return b;
 }
 // Damped robust least squares for small pose vectors, never a dense LED matrix.
 function fit(seed,residual,limit,iterations=16){
  let v=seed,lambda=.001;
  const cost=r=>r.reduce((s,x)=>s+Math.log1p((x/limit)**2),0);
  for(let iter=0;iter<iterations;iter++){
   const r=residual(v),J=v.map((_,i)=>{const t=v.slice();t[i]+=1e-5;return residual(t).map((x,j)=>(x-r[j])*1e5)});
   const A=v.map(()=>v.map(()=>0)),b=v.map(()=>0);
   for(let j=0;j<r.length;j++){
    const wt=1/(1+(r[j]/limit)**2);
    for(let i=0;i<v.length;i++){
     const d=J[i][j]*wt;b[i]-=r[j]*d;
     for(let k=0;k<v.length;k++)A[i][k]+=J[k][j]*d;
    }
   }
   for(let i=0;i<v.length;i++)A[i][i]+=lambda*(1+A[i][i]);
   const delta=solve(A,b);if(!delta||hypot(...delta)<1e-7)break;
   const next=v.map((x,i)=>x+delta[i]);
   if(cost(residual(next))<cost(r)){v=next;lambda*=.3}else lambda*=8;
  }
  return v;
 }
 function intersect(obs){
  const A=[[0,0,0],[0,0,0],[0,0,0]],b=[0,0,0];
  for(const {cam,d} of obs)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const a=(i===j?1:0)-d[i]*d[j];A[i][j]+=a;b[i]+=a*cam.o[j];
  }
  return solve(A,b);
 }
 const err=(o,x)=>{const p=project(o.cam,x);return hypot(p[0]-o.p.x,p[1]-o.p.y)};
 const poses=[],cloud=Array(count).fill(null);
 const api={raw:cloud.slice(),quality:[],indices:[],poses:[],status:'Need shared lights and a wider angle.'};
 function seed(points,direction){
  const pairs=points.filter(p=>poses[0].obs.has(p.id)).map(p=>[poses[0].obs.get(p.id).d,p]);
  if(pairs.length<16)return null;
  const residual=v=>{
   const cam=camera([...v.slice(0,3),direction,v[3],v[4]]);
   return pairs.map(([d,p])=>{const normal=cross(cam.o,d);return f*dot(ray(cam,p),normal)/(hypot(...normal)||1)});
  };
  const v=fit([direction*.35,0,0,0,.18],residual,2,24);
  if(abs(v[0])>1.6||abs(v[1])>.6||abs(v[2])>.6)return null;
  const cam=camera([...v.slice(0,3),direction,v[3],v[4]]),depths=[],angles=[];
  for(const [d,p] of pairs){
   const dir=ray(cam,p),a={d,cam:poses[0]},b={d:dir,p,cam},X=intersect([a,b]);
   if(X&&X[2]>0&&err(b,X)<4){depths.push(X[2]);angles.push(hypot(...cross(d,dir)))}
  }
  if(depths.length<pairs.length*.68||median(angles)<.14)return null;
  const depth=median(depths);return camera([...v.slice(0,3),direction/depth,v[3]/depth,v[4]/depth]);
 }
 function locate(points,predicted){
  const matches=points.filter(p=>cloud[p.id]);if(matches.length<12)return null;
  const residual=v=>{const cam=camera(v),out=[];for(const p of matches){const xy=project(cam,cloud[p.id]);out.push(xy[0]-p.x,xy[1]-p.y)}return out};


  const coarse=fit(predicted,residual,18,10),fine=fit(coarse,residual,3,10);
  const errors=residual(fine);let inliers=0;for(let i=0;i<errors.length;i+=2)if(hypot(errors[i],errors[i+1])<6)inliers++;
  if(inliers<Math.max(10,matches.length*.55))return null;
  return camera(fine);
 }
 function reconstruct(){
  const quality=[],world=[];cloud.fill(null);api.raw.fill(null);
  for(let id=0;id<count;id++){
   const obs=poses.map(c=>c.obs.get(id)).filter(Boolean);
   const q={views:obs.length,used:0,error:null,weak:true};quality.push(q);
   if(obs.length<2)continue;
   let best=0,pair;
   for(let i=0;i<obs.length;i++)for(let j=0;j<i;j++){
    const angle=1-dot(obs[i].d,obs[j].d)**2;
    if(angle>best){best=angle;pair=[obs[i],obs[j]]}
   }
   if(best<.015)continue;
   let X=intersect(pair);if(!X)continue;
   let good=obs.filter(o=>err(o,X)<8);
   // Reconsider an early bad ray using separated pairs as the orbit grows.
   if(good.length<obs.length*.75&&obs.length>=3){
    for(let i=0;i<Math.min(obs.length,8);i++){
     const a=obs[i],b=obs[(i+Math.floor(obs.length/2))%obs.length];
     if(abs(dot(a.d,b.d))>.99)continue;
     const candidate=intersect([a,b]);if(!candidate)continue;
     const inliers=obs.filter(o=>err(o,candidate)<6);
     if(inliers.length>good.length)good=inliers;
    }
   }
   if(good.length<2||good.length<obs.length*.55)continue;
   if(!good.some(o=>1-dot(good[0].d,o.d)**2>.01))continue;
   X=intersect(good);if(!X||hypot(...X)>4)continue;
   const error=good.reduce((s,o)=>s+err(o,X),0)/good.length;
   if(error>5)continue;
   cloud[id]=X;world.push(X);q.used=good.length;q.error=error;q.weak=good.length<3||good.some(o=>o.p.confidence<.5);
  }
  api.quality=quality;
  if(world.length){
   const center=[0,1,2].map(i=>median(world.map(x=>x[i])));
   const bottom=Math.max(...world.map(x=>x[1]));
   api.raw=cloud.map((x,i)=>quality[i].used?[x[0]-center[0],x[2]-center[2],bottom-x[1]].map(t=>t*distance):null);
  }
 }

 function attach(cam,i){
  cam.index=i;cam.obs=new Map(views[i].map(p=>[p.id,{p,cam,d:ray(cam,p)}]));return cam;
 }
 // Favor nearby angles with reliable shared IDs; do not depend on the first capture.
 const sets=views.map(v=>new Set(v.filter(p=>p.confidence>=.5).map(p=>p.id))),pairs=[];
 for(let i=0;i<views.length;i++)for(let j=i+1;j<views.length;j++){
  let shared=0;for(const p of views[j])if(sets[i].has(p.id))shared+=p.confidence;
  if(shared>=12)pairs.push({i,j,score:shared/(1+.22*(j-i-1))});
 }
 pairs.sort((a,b)=>b.score-a.score);
 for(const {i,j} of pairs){
  poses.length=0;poses.push(attach(camera([0,0,0,0,0,0]),i));
  const second=seed(views[j],1)||seed(views[j],-1);if(!second)continue;
  poses.push(attach(second,j));reconstruct();if(cloud.filter(Boolean).length>=12)break;
  poses.pop();
 }
 if(poses.length<2){api.raw.fill(null);api.quality=[];return api}
 const used=new Set(poses.map(cam=>cam.index));
 // Retry every disconnected view whenever the map expands, including earlier ones.
 while(used.size<views.length){
  const todo=views.map((v,i)=>({i,n:v.filter(p=>cloud[p.id]).length})).filter(o=>!used.has(o.i)&&o.n>=12).sort((a,b)=>b.n-a.n);
  let added=false;
  for(const {i} of todo){
   const [a,b]=poses.slice().sort((a,b)=>abs(a.index-i)-abs(b.index-i));
   const ratio=(i-a.index)/(b.index-a.index);
   const initial=a.v.map((x,j)=>x+(b.v[j]-x)*Math.max(-1.5,Math.min(1.5,ratio)));
   const next=locate(views[i],initial)||locate(views[i],a.v);
   if(!next||poses.some(cam=>hypot(...diff(cam.o,next.o))<.04))continue;
   poses.push(attach(next,i));used.add(i);added=true;reconstruct();break;
  }
  if(!added)break;
 }
 // Keep the seed baseline fixed to anchor the scale during alternating refinement.
 for(let pass=0;pass<3&&poses.length>2;pass++){
  for(let k=2;k<poses.length;k++){
   const old=poses[k],next=locate(views[old.index],old.v);
   if(next)poses[k]=attach(next,old.index);
  }
  reconstruct();
 }
 api.indices=poses.map(c=>c.index);api.poses=poses.map(c=>c.v);
 api.status=poses.length===views.length?'All views aligned.':'Unaligned views retained. Add an intermediate angle.';
 return api;
}
if(typeof module!=='undefined')module.exports={burstMap};