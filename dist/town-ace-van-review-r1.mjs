// Dedicated original Taiwan Toyota Town Ace Van (S403M, 5-Seat AT TSS) — Candidate R1.
// Authored in metres from official Taiwan Hotai & S403M specs:
// 4.045 x 1.665 x 1.930 m, wheelbase 2.650 m, front overhang 0.735 m, rear overhang 0.660 m,
// track 1.460 m (front) / 1.440 m (rear), 165 R14 tires (R = 0.305 m, width 0.165 m).
// Monolithic boxy semi-cab van shell with body-colored one-piece bumpers, 3 large side windows,
// dual sliding doors with recessed rear quarter tracks, LED headlamps & corner DRL pods,
// vertical corner LED taillights, TSS stereo camera pod, and 14" bi-color 5-spoke wheels.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-p[j])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[j]-b[j])/Math.max(1e-6,q[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}

// Monolithic van cross-sections from ground skirt to roof edge:
// [y (m), half-width hw (m), front zF (m), rear zR (m), front corner radius cF (m), rear corner radius cR (m)]
const SECTIONS=[
 [0.220, 0.755, 1.955, -1.965, 0.135, 0.110],
 [0.280, 0.805, 2.008, -2.012, 0.145, 0.118],
 [0.420, 0.824, 2.0225,-2.0225,0.148, 0.118],
 [0.540, 0.828, 2.016, -2.014, 0.146, 0.115],
 [0.640, 0.830, 2.006, -2.004, 0.142, 0.112],
 [0.760, 0.832, 1.998, -1.998, 0.136, 0.108],
 [0.920, 0.8325,1.976, -1.992, 0.132, 0.104],
 [0.990, 0.830, 1.905, -1.988, 0.128, 0.102],
 [1.065, 0.826, 1.765, -1.984, 0.122, 0.100],
 [1.125, 0.820, 1.635, -1.978, 0.116, 0.098],
 [1.260, 0.810, 1.545, -1.964, 0.112, 0.096],
 [1.480, 0.795, 1.400, -1.940, 0.108, 0.094],
 [1.700, 0.776, 1.258, -1.914, 0.104, 0.092],
 [1.825, 0.754, 1.178, -1.894, 0.100, 0.090],
 [1.885, 0.712, 1.110, -1.862, 0.094, 0.086],
 [1.916, 0.630, 1.035, -1.815, 0.082, 0.078]
];

export function townAceVanReviewR1(v,origDesign,detail,b){
 const hi=!!detail,ultra=detail==='ultra';
 const L=4.045,W=1.665,B=W/2,wheelbase=2.650,frontOverhang=0.735;
 const zFront=L/2-frontOverhang,zRear=zFront-wheelbase,axles=[zRear,zFront];
 const trackFront=1.460,trackRear=1.440,R=0.305,tireW=0.165,cy=R+0.005,ar=R+0.045;
 const bottom=0.220,midY=0.920,roofEdgeY=1.916,roofCrownY=1.930;

 let part='',fascia=null;
 const group=(name,fn,end=null)=>{part=name;fascia=end;fn();fascia=null;};
 const add=(p,m,dir=null)=>{
  if(dir){const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);
   if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();}
  const n=b.faces.length;b.add(p,m,true);if(b.faces.length>n){const f=b.faces.at(-1);f.part=part;if(fascia)f.fascia=fascia;}
 };
 const grid=(fn,nu,nv,m,dir)=>{
  let prev;for(let j=0;j<=nv;j++){const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));
   if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],m,dir);prev=row;}
 };
 const poly=(fn,pts,mat,o,sub=hi?2:1,dir=null)=>{
  if(!hi)sub=1;if(sub===1){add(pts.map(p=>fn(...p,o)),mat,dir);return;}
  const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  for(let k=0;k<pts.length;k++){const a=pts[k],z=pts[(k+1)%pts.length],p=(i,j)=>fn(c[0]+(a[0]-c[0])*i/sub+(z[0]-c[0])*j/sub,c[1]+(a[1]-c[1])*i/sub+(z[1]-c[1])*j/sub,o);
   for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){add([p(i,j),p(i+1,j),p(i,j+1)],mat,dir);if(i+j<sub-1)add([p(i+1,j),p(i+1,j+1),p(i,j+1)],mat,dir);}}
 };
 const strip=(fn,pts,w,m,o,dir=null)=>{
  for(let k=1;k<pts.length;k++){const a=pts[k-1],c=pts[k],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,x=-dy/l*w/2,y=dx/l*w/2,n=Math.max(1,Math.ceil(l*(hi?14:4)));let prev;
   for(let j=0;j<=n;j++){const t=j/n,p=mix(a[0],c[0],t),q=mix(a[1],c[1],t),row=[fn(p+x,q+y,o),fn(p-x,q-y,o)];
    if(prev)add([prev[0],row[0],row[1],prev[1]],m,dir);prev=row;}}
 };
 const inset=(p,k)=>{const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);return p.map(q=>[mix(c[0],q[0],k),mix(c[1],q[1],k)]);};
 const ellipse=(x,y,rx,ry,n)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n)]);

 // Monolithic parametric surface helpers (exact shared boundaries at u=+-1, t=0/1, y=roofEdgeY)
 const sec=y=>interp(SECTIONS,clamp(y,bottom,roofEdgeY));
 const fm=(u,y,o=0)=>{const [hw,zF,,cF]=sec(y),w=hw-cF,bow=0.016*(1-u*u);return [u*w,y,zF+bow+o];};
 const rm=(u,y,o=0)=>{const [hw,,zR,,cR]=sec(y),w=hw-cR,bow=0.010*(1-u*u);return [u*w,y,zR-bow-o];};
 const corner=(s,front,a,y,o=0)=>{
  const [hw,zF,zR,cF,cR]=sec(y),c=front?cF:cR,zc=front?zF-c:zR+c;
  return [s*(hw-c+(c+o)*Math.cos(a)),y,zc+(front?1:-1)*(c+o)*Math.sin(a)];
 };
 const side=(s,t,y,o=0)=>{
  t=clamp(t,0,1);y=clamp(y,bottom,roofEdgeY);
  const [hw,zF,zR,cF,cR]=sec(y),z=mix(zR+cR,zF-cF,t);
  const vy=clamp((y-bottom)/(roofEdgeY-bottom),0,1);
  // Barrel fullness & subtle pressed body lines that fade strictly to 0 at t=0,1 and y=roofEdgeY
  const barrel=0.010*Math.sin(PI*t)*Math.sin(PI*vy);
  const doorDip=-0.008*Math.exp(-(((t-0.46)/0.29)**2))*Math.exp(-(((y-0.45)/0.14)**2))*Math.sin(PI*t);
  const beltStep=0.008*Math.exp(-(((y-1.08)/0.055)**2))*Math.sin(PI*t)**0.5;
  const sideSculpt=Math.sin(PI*vy)**0.35*(barrel+doorDip+beltStep);
  return [s*(hw+sideSculpt+o),y,z];
 };
 const sideAtZY=(s,z,y,o=0)=>{
  const [,zF,zR,cF,cR]=sec(y),z0=zR+cR,z1=zF-cF;
  return side(s,clamp((z-z0)/Math.max(1e-6,z1-z0),0,1),y,o);
 };
 const zAtT=(t,y)=>{const [,zF,zR,cF,cR]=sec(y);return mix(zR+cR,zF-cF,clamp(t,0,1));};
 const tForZY=(z,y)=>{const [,zF,zR,cF,cR]=sec(y);return clamp((z-(zR+cR))/Math.max(1e-6,(zF-cF)-(zR+cR)),0,1);};
 const archHeight=t=>{
  const eligible=[0,1].filter(i=>Math.hypot(zAtT(t,cy)-axles[i],0)<ar);
  if(!eligible.length)return bottom;
  let h=bottom;
  for(const i of eligible){
   let lo=cy,hiY=midY-0.02;
   for(let k=0;k<15;k++){const m=(lo+hiY)/2;if(Math.hypot(zAtT(t,m)-axles[i],m-cy)<ar)lo=m;else hiY=m;}
   h=Math.max(h,(lo+hiY)/2);
  }
  return h;
 };

 const ysLower=[0.220,0.280,0.350,0.420,0.480,0.540,0.640,0.760,0.840,0.920];
 const ysUpper=[0.990,1.065,1.125,1.220,1.350,1.480,1.610,1.740,1.825,1.885,1.916];
 const ysAll=[...ysLower,...ysUpper];

 const nx=ultra?44:hi?18:8;
 const nc=ultra?14:hi?7:3;
 const nt=ultra?84:hi?28:12;
 const nArch=ultra?28:hi?14:6;

 // 1. Watertight monolithic van body shell
 group('townace-body-shell',()=>{
  // Front & rear faces using exact shared ysAll rows
  for(const front of [false,true]){
   const dir=[0,0,front?1:-1];
   for(let j=0;j<ysAll.length-1;j++){
    const y0=ysAll[j],y1=ysAll[j+1];
    for(let i=0;i<nx;i++){
     const u0=mix(-1,1,i/nx),u1=mix(-1,1,(i+1)/nx);
     add([
      front?fm(u0,y0):rm(u0,y0),
      front?fm(u1,y0):rm(u1,y0),
      front?fm(u1,y1):rm(u1,y1),
      front?fm(u0,y1):rm(u0,y1)
     ],'paint',dir);
    }
   }
  }
  // Four corner fillets connecting side walls identically to front/rear faces
  for(const s of [-1,1])for(const front of [false,true]){
   for(let j=0;j<ysAll.length-1;j++){
    const y0=ysAll[j],y1=ysAll[j+1];
    for(let i=0;i<nc;i++){
     const a0=mix(0,PI/2,i/nc),a1=mix(0,PI/2,(i+1)/nc);
     const dir=[s*Math.cos((a0+a1)/2),0,front?Math.sin((a0+a1)/2):-Math.sin((a0+a1)/2)];
     add([corner(s,front,a0,y0),corner(s,front,a1,y0),corner(s,front,a1,y1),corner(s,front,a0,y1)],'paint',dir);
    }
   }
  }
  // Side walls with circular wheel-arch openings & body-colored pressed arch lips
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt));
   for(const z of axles){
    for(let k=0;k<=nArch;k++){const a=k*PI/nArch,yy=Math.max(bottom,cy+ar*Math.sin(a)),zz=z+ar*Math.cos(a);ts.add(tForZY(zz,yy));}
    ts.add(tForZY(z-ar,bottom));ts.add(tForZY(z+ar,bottom));
   }
   const sortedT=[...ts].sort((a,b)=>a-b);
   const colRows=t=>{
    const aY=archHeight(t);
    const low=ysLower.map(y=>mix(aY,midY,(y-bottom)/(midY-bottom)));
    return [...low,...ysUpper].map(y=>side(s,t,y));
   };
   let prev;
   for(const t of sortedT){
    const row=colRows(t);
    if(prev)for(let k=0;k<row.length-1;k++)add([prev[k],row[k],row[k+1],prev[k+1]],'paint',[s,0,0]);
    prev=row;
   }
   // Recessed inner wheelhouse tubs & body-colored pressed fender lip (NO black SUV cladding)
   for(const z of axles){
    const na=ultra?44:hi?24:10;
    grid((u,t)=>{
     const a=u*PI,y=cy+ar*Math.sin(a),zz=z+ar*Math.cos(a),p=sideAtZY(s,zz,Math.max(bottom,y));
     return [s*mix(Math.abs(p[0])-0.16,Math.abs(p[0]),t),Math.max(bottom-0.01,p[1]),p[2]];
    },na,1,'underbody',[s,0,0]);
    // Inner rear wall cap of wheelhouse tub so no sky shows through
    const tubWall=Array.from({length:na+1},(_,k)=>{
     const a=k*PI/na,y=Math.max(bottom,cy+ar*Math.sin(a)),zz=z+ar*Math.cos(a),p=sideAtZY(s,zz,y);
     return [s*(Math.abs(p[0])-0.16),p[1],p[2]];
    });
    add(tubWall,'underbody',[s,0,0]);
    grid((u,t)=>{
     const a=u*PI,r=ar+mix(0.002,0.036,t),y=cy+r*Math.sin(a),zz=z+r*Math.cos(a);
     if(y<bottom)return sideAtZY(s,zz,bottom,0.002);
     return sideAtZY(s,zz,y,0.006+0.007*Math.sin(PI*t));
    },na,hi?3:1,'paint',[s,0,0]);
   }
   // Subtle lower rocker sill step cleanly between wheel arches (body-colored, not plastic)
   grid((u,t)=>sideAtZY(s,mix(zRear+ar+0.02,zFront-ar-0.02,u),mix(0.220,0.295,t),0.005+0.004*Math.sin(PI*t)),hi?18:6,hi?2:1,'paint',[s,0,0]);
  }
  // Watertight domed roof closing the exact y=roofEdgeY perimeter up to roofCrownY=1.930
  const roofPerimeter=[];
  for(let i=0;i<nx;i++)roofPerimeter.push(rm(mix(-1,1,i/nx),roofEdgeY));
  for(let i=0;i<nc;i++)roofPerimeter.push(corner(1,false,mix(PI/2,0,i/nc),roofEdgeY));
  for(let i=0;i<nt;i++)roofPerimeter.push(side(1,i/nt,roofEdgeY));
  for(let i=0;i<nc;i++)roofPerimeter.push(corner(1,true,mix(0,PI/2,i/nc),roofEdgeY));
  for(let i=0;i<nx;i++)roofPerimeter.push(fm(mix(1,-1,i/nx),roofEdgeY));
  for(let i=0;i<nc;i++)roofPerimeter.push(corner(-1,true,mix(PI/2,0,i/nc),roofEdgeY));
  for(let i=0;i<nt;i++)roofPerimeter.push(side(-1,1-i/nt,roofEdgeY));
  for(let i=0;i<nc;i++)roofPerimeter.push(corner(-1,false,mix(0,PI/2,i/nc),roofEdgeY));
  const [rhw,rzF,rzR]=sec(roofEdgeY),rcZ=(rzF+rzR)/2;
  const roofRing=r=>roofPerimeter.map(([x,,z])=>[x*r,roofEdgeY+(roofCrownY-roofEdgeY)*(1-r*r),mix(rcZ,z,r)]);
  const nDome=hi?5:2;
  let prevR=roofRing(1);
  for(let k=1;k<nDome;k++){
   const rr=1-k/nDome,cur=roofRing(rr);
   for(let i=0;i<cur.length;i++){const j=(i+1)%cur.length;add([prevR[i],prevR[j],cur[j],cur[i]],'paint',[0,1,0]);}
   prevR=cur;
  }
  const roofCtr=[0,roofCrownY,rcZ];
  for(let i=0;i<prevR.length;i++){const j=(i+1)%prevR.length;add([prevR[i],prevR[j],roofCtr],'paint',[0,1,0]);}

  // Exact roof-dome height lookup for longitudinal ribs, rain channels & whip antenna
  const roofPt=(x,z,o=0)=>{
   const rn=Math.min(1,Math.max(Math.abs(x)/Math.max(0.01,rhw),Math.abs(z-rcZ)/Math.max(0.01,(rzF-rzR)/2)));
   return [x,roofEdgeY+(roofCrownY-roofEdgeY)*(1-rn*rn)+o,z];
  };
  // 5 stamped longitudinal roof ribs (paintHi) + 2 dark roof rain-channel molding strips
  if(hi){
   for(const rx of [-0.42,-0.21,0,0.21,0.42]){
    strip((x,z,o)=>roofPt(x,z,o),[[rx,-1.72],[rx,0.92]],0.022,'paintHi',0.004,[0,1,0]);
   }
  }
  for(const s of [-1,1]){
   strip((x,z,o)=>roofPt(x,z,o),[[s*0.58,-1.76],[s*0.58,0.98]],0.020,'black',0.004,[0,1,0]);
  }
  // Short angled roof whip antenna seated flush into the front-right roof header
  const antBase=roofPt(0.56,0.96,-0.004);
  b.box(antBase[0]-0.018,antBase[0]+0.018,antBase[1]-0.012,antBase[1]+0.028,antBase[2]-0.028,antBase[2]+0.022,'black');
  const m0=[antBase[0],antBase[1]+0.020,antBase[2]-0.005],m1=[antBase[0],antBase[1]+0.155,antBase[2]-0.135];
  const mw=0.0045;
  add([[m0[0]-mw,m0[1],m0[2]],[m0[0]+mw,m0[1],m0[2]],[m1[0]+mw*0.6,m1[1],m1[2]],[m1[0]-mw*0.6,m1[1],m1[2]]],'black',[0,0,1]);
  add([[m0[0],m0[1],m0[2]-mw],[m0[0],m0[1],m0[2]+mw],[m1[0],m1[1],m1[2]+mw*0.6],[m1[0],m1[1],m1[2]-mw*0.6]],'black',[1,0,0]);

  // Flat underbody chassis pan
  b.box(-0.68,0.68,0.205,0.235,-1.85,1.85,'underbody');
  // Bottom front chin air dam strip
  for(let i=0;i<nx;i++){
   const u0=mix(-0.98,0.98,i/nx),u1=mix(-0.98,0.98,(i+1)/nx);
   add([fm(u0,0.220,0.004),fm(u1,0.220,0.004),fm(u1,0.256,0.004),fm(u0,0.256,0.004)],'underbody',[0,0,1]);
  }
 });

 // 2. Front windshield, TSS stereo camera pod, cowl, wipers & stubby service hood shut line
 group('townace-windshield',()=>{
  const dir=[0,0.55,0.83];
  const wsGrid=(u0,u1,y0,y1,mat,o)=>grid((u,t)=>fm(mix(u0,u1,u),mix(y0,y1,t),o),hi?14:6,hi?8:4,mat,dir);
  // Rubber windshield surround + glass pane
  wsGrid(-0.95,0.95,1.165,1.805,'pillar',0.010);
  wsGrid(-0.91,0.91,1.190,1.778,'glassSwift',0.018);
  // Taiwan TSS top-center dual stereo camera housing
  wsGrid(-0.20,0.20,1.715,1.775,'black',0.022);
  if(hi){
   wsGrid(-0.14,-0.07,1.730,1.758,'glassRoof',0.025);
   wsGrid(0.07,0.14,1.730,1.758,'glassRoof',0.025);
  }
  // Black lower cowl vent strip
  wsGrid(-0.96,0.96,1.125,1.168,'bumper',0.011);
  // Parked twin black windshield wipers
  for(const x0 of [-0.62,0.04]){
   strip(fm,[[x0,1.188],[x0+0.52,1.210]],0.012,'black',0.025,dir);
   strip(fm,[[x0+0.02,1.158],[x0+0.26,1.198]],0.009,'bumper',0.025,dir);
  }
  // Stubby front service-hood shut line meeting cowl strip cleanly
  strip(fm,[[-0.88,1.128],[-0.85,0.965],[0.85,0.965],[0.88,1.128]],0.010,'c43Seam',0.013,dir);
 },'front');

 // 3. Taiwan Town Ace Van front fascia: upper grille, Toyota emblem, LED headlamps, painted bumper & DRLs
 group('townace-front-fascia',()=>{
  const dir=[0,0,1];
  // Upper recessed black horizontal grille bridging the headlamps
  const ug=[[-0.52,0.778],[0.52,0.778],[0.52,0.928],[-0.52,0.928]];
  poly(fm,ug,'c43Black',0.014,hi?3:1,dir);
  poly(fm,inset(ug,0.92),'grille',0.021,hi?2:1,dir);
  // 2 horizontal grille slats + upper chrome accent bar connecting both LED headlamps
  for(const y of [0.822,0.868])strip(fm,[[-0.47,y],[0.47,y]],0.011,'grilleSlat',0.028,dir);
  strip(fm,[[-0.515,0.913],[0.515,0.913]],0.020,'chrome',0.029,dir);

  // Centered Toyota oval emblem
  const emb=ellipse(0,0.855,0.098,0.039,hi?20:10);
  poly(fm,emb,'chrome',0.033,1,dir);
  poly(fm,inset(emb,0.78),'black',0.037,1,dir);
  // Inner horizontal & vertical Toyota ovals
  strip(fm,[[-0.068,0.862],[0,0.874],[0.068,0.862]],0.008,'chrome',0.042,dir);
  const vEmb=ellipse(0,0.855,0.022,0.029,hi?12:6);
  poly(fm,vEmb,'chrome',0.041,1,dir);
  poly(fm,inset(vEmb,0.62),'black',0.043,1,dir);

  // Tall rectangular-trapezoidal LED headlamps with seamless wrap onto front corner fillets
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   const hl=[[0.53,0.750],[1.00,0.748],[1.00,0.942],[0.53,0.935]];
   poly(m,hl,'lampHousing',0.012,hi?2:1,dir);
   poly(m,[[0.555,0.768],[0.985,0.768],[0.985,0.924],[0.555,0.918]],'lensSilver',0.020,hi?2:1,dir);
   // Upper LED headlamp reflector & signature DRL bar
   poly(m,[[0.568,0.832],[0.965,0.832],[0.965,0.916],[0.568,0.912]],'head',0.025,hi?2:1,dir);
   strip(m,[[0.57,0.902],[0.975,0.904]],0.024,'ledWhite',0.031,dir);
   // Lower outer amber turn signal block
   poly(m,[[0.77,0.768],[0.96,0.768],[0.96,0.824],[0.77,0.824]],'amberLamp',0.028,1,dir);
   // Inner lower chrome divider / positioning strip
   strip(m,[[0.57,0.796],[0.75,0.796]],0.016,'lensSilver',0.027,dir);

   // Seamless corner fillet wrap-around lens (from front face a=PI/2 to side wall a=0)
   grid((u,t)=>{
    const a=mix(PI/2,0.10,u),yy=mix(0.750,0.940,t);
    return corner(s,true,a,yy,0.010);
   },hi?5:2,hi?3:2,'lampHousing',[s*0.65,0,0.75]);
   grid((u,t)=>{
    const a=mix(PI/2,0.18,u),yy=mix(0.770,0.922,t);
    return corner(s,true,a,yy,0.016);
   },hi?5:2,hi?3:2,'lensSilver',[s*0.65,0,0.75]);
   grid((u,t)=>{
    const a=mix(PI/2,0.22,u),yy=mix(0.880,0.914,t);
    return corner(s,true,a,yy,0.020);
   },hi?4:2,1,'ledWhite',[s*0.65,0,0.75]);
   grid((u,t)=>{
    const a=mix(PI/2,0.24,u),yy=mix(0.774,0.824,t);
    return corner(s,true,a,yy,0.020);
   },hi?4:2,1,'amberLamp',[s*0.65,0,0.75]);
  }

  // Body-colored one-piece front bumper parting line seam
  strip(fm,[[-1.0,0.715],[1.0,0.715]],0.008,'c43Seam',0.013,dir);
  for(const s of [-1,1]){
   strip((a,y,o)=>corner(s,true,a,y,o),[[PI/2,0.715],[0,0.715]],0.008,'c43Seam',0.011,[s*0.7,0,0.7]);
  }

  // Wide trapezoidal central lower bumper intake with 3 horizontal slats
  const loIn=[[-0.57,0.282],[0.57,0.282],[0.52,0.505],[-0.52,0.505]];
  poly(fm,loIn,'c43Black',0.015,hi?3:1,dir);
  poly(fm,inset(loIn,0.93),'grille',0.022,hi?2:1,dir);
  for(const y of [0.332,0.390,0.448])strip(fm,[[-0.52,y],[0.52,y]],0.010,'grilleSlat',0.028,dir);

  // Front Taiwan license plate centered across upper intake edge
  poly(fm,[[-0.285,0.395],[0.285,0.395],[0.285,0.545],[-0.285,0.545]],'plateFrame',0.032,1,dir);
  poly(fm,[[-0.262,0.410],[0.262,0.410],[0.262,0.530],[-0.262,0.530]],'plate',0.040,1,dir);

  // Taiwan-spec lower bumper corner LED DRL pods
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   const pod=[[0.63,0.305],[0.93,0.305],[0.91,0.445],[0.65,0.445]];
   poly(m,pod,'c43Black',0.015,hi?2:1,dir);
   poly(m,inset(pod,0.82),'grille',0.022,1,dir);
   poly(m,[[0.675,0.348],[0.895,0.348],[0.890,0.398],[0.680,0.398]],'lensSilver',0.026,1,dir);
   strip(m,[[0.685,0.373],[0.885,0.373]],0.026,'ledWhite',0.032,dir);
  }
 },'front');

 // 4. Taiwan 5-seat three-window side profile, dual sliding doors, handles, tracks & tall mirrors
 group('townace-side-details',()=>{
  for(const s of [-1,1]){
   const dir=[s,0,0],sm=(z,y,o)=>sideAtZY(s,z,y,o);

   // Helper for quadrilateral window pane mapped continuously onto the curved side skin
   const sidePane=(zBL,yBL,zBR,yBR,zTR,yTR,zTL,yTL,mat,o,nu=hi?10:4,nv=hi?6:3)=>{
    grid((u,t)=>sm(mix(mix(zBL,zTL,t),mix(zBR,zTR,t),u),mix(mix(yBL,yBR,u),mix(yTL,yTR,u),t),o),nu,nv,mat,dir);
   };
   const insetQuad=(q,p)=>{
    const [zBL,yBL,zBR,yBR,zTR,yTR,zTL,yTL]=q;
    const cz=(zBL+zBR+zTR+zTL)/4,cy=(yBL+yBR+yTR+yTL)/4;
    return [mix(cz,zBL,1-p),mix(cy,yBL,1-p),mix(cz,zBR,1-p),mix(cy,yBR,1-p),mix(cz,zTR,1-p),mix(cy,yTR,1-p),mix(cz,zTL,1-p),mix(cy,yTL,1-p)];
   };

   // (1) Front cab door window with slight forward beltline dip & steep A-pillar rake
   const w1Outer=[0.58,1.135, 1.49,1.080, 1.07,1.765, 0.58,1.765];
   const w1Inner=[0.615,1.160, 1.44,1.108, 1.045,1.738, 0.615,1.738];
   sidePane(...w1Outer,'pillar',0.010,hi?12:5,hi?7:3);
   sidePane(...w1Inner,'glassSwift',0.016,hi?10:4,hi?6:3);
   // Black mirror-base triangle gusset at front lower corner of cab window
   poly(sm,[[1.36,1.095],[1.49,1.080],[1.39,1.265],[1.32,1.205]],'c43Black',0.018,1,dir);

   // (2) Middle sliding door window (large square pane)
   const w2=[-0.62,1.135, 0.46,1.135, 0.46,1.765, -0.62,1.765];
   sidePane(...w2,'pillar',0.010,hi?12:5,hi?6:3);
   sidePane(...insetQuad(w2,0.06),'glassSwift',0.016,hi?10:4,hi?5:3);
   // Hand-crank sliding window vertical divider bar (authentic Taiwan Town Ace Van feature)
   if(hi)strip(sm,[[-0.08,1.155],[-0.08,1.745]],0.016,'pillar',0.020,dir);

   // (3) Rear quarter window (large square pane, slight upright rear slope)
   const w3=[-1.75,1.135, -0.74,1.135, -0.74,1.765, -1.71,1.765];
   sidePane(...w3,'pillar',0.010,hi?12:5,hi?6:3);
   sidePane(...insetQuad(w3,0.06),'glassSwift',0.016,hi?10:4,hi?5:3);

   // Recessed sliding-door track rail along rear quarter panel
   strip(sm,[[-1.82,1.042],[-0.68,1.042]],0.028,'black',0.011,dir);
   strip(sm,[[-1.80,1.042],[-0.70,1.042]],0.014,'rail',0.015,dir);
   strip(sm,[[-1.82,1.058],[-0.68,1.058]],0.007,'c43Seam',0.012,dir);
   strip(sm,[[-1.82,1.026],[-0.68,1.026]],0.007,'c43Seam',0.012,dir);

   // Crisp door shut lines (front cab door & sliding door)
   strip(sm,[[0.52,0.285],[0.52,1.815]],0.011,'c43Seam',0.014,dir);
   strip(sm,[[0.495,0.295],[0.495,1.805]],0.008,'c43Seam',0.014,dir);
   strip(sm,[[-0.68,0.295],[-0.68,1.805]],0.011,'c43Seam',0.014,dir);
   // Front cab door forward seam sweeping cleanly down over front wheel arch
   strip(sm,[[1.52,1.040],[1.66,0.920],[1.66,0.680],[1.57,0.530]],0.010,'c43Seam',0.014,dir);
   // Front bumper side parting line connecting corner seam to front wheel arch
   strip(sm,[[1.885,0.715],[1.60,0.610]],0.008,'c43Seam',0.012,dir);
   // Subtle lower sliding-door rail crease & body character line
   strip(sm,[[-0.68,0.300],[0.50,0.300]],0.008,'c43Seam',0.013,dir);
   strip(sm,[[0.52,0.295],[0.92,0.295]],0.008,'c43Seam',0.013,dir);
   // Side repeater indicator on front fender ahead of front door
   if(hi){
    poly(sm,[[1.55,0.825],[1.615,0.825],[1.615,0.855],[1.55,0.855]],'amberLamp',0.014,1,dir);
   }

   // Black utility horizontal pull handles (front door & sliding door)
   for(const [z0,z1] of [[0.60,0.73],[0.32,0.45]]){
    poly(sm,[[z0,0.935],[z1,0.935],[z1,0.992],[z0,0.992]],'c43Seam',0.012,1,dir);
    poly(sm,[[z0+0.012,0.952],[z1-0.012,0.952],[z1-0.012,0.980],[z0+0.012,0.980]],'black',0.023,1,dir);
   }
   // Fuel filler flap outline on left rear quarter (s===1 visible side in default front34 view)
   if(s===1){
    const fl=[[-0.94,0.650],[-0.78,0.650],[-0.78,0.820],[-0.94,0.820]];
    strip(sm,[...fl,fl[0]],0.008,'c43Seam',0.013,dir);
   }

   // Tall van-style side mirrors mounted on front door corner (body-colored cap + black arm/base + turn signal)
   const mx=s*0.955,mz=1.41,my=1.255;
   b.box(Math.min(s*0.79,mx-s*0.03),Math.max(s*0.79,mx-s*0.03),my-0.055,my-0.018,mz-0.032,mz+0.036,'pillar');
   // Two-piece rounded rectangular tall mirror housing
   const mRing=(z,k)=>Array.from({length:hi?16:8},(_,i)=>{
    const a=i*2*PI/(hi?16:8),sx=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**0.55,sy=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**0.55;
    return [mx+s*0.058*k*sx,my+0.095*k*sy,z];
   });
   b.ringMesh([mRing(mz-0.068,0.84),mRing(mz-0.035,1),mRing(mz+0.042,0.94),mRing(mz+0.072,0.60)],(j,i)=>j===0?'c43Black':'paint','mirror','paint');
   add(mRing(mz-0.071,0.78),'mirror',[0,0,-1]);
   // Black lower mirror base trim
   b.box(Math.min(mx-s*0.055,mx+s*0.055),Math.max(mx-s*0.055,mx+s*0.055),my-0.096,my-0.045,mz-0.058,mz+0.052,'c43Black');
   // Slim integrated side turn signal strip (5-seat TSS mirror)
   b.box(Math.min(mx+s*0.042,mx+s*0.062),Math.max(mx+s*0.042,mx+s*0.062),my-0.005,my+0.010,mz-0.012,mz+0.054,'amberLamp');
  }
 });

 // 5. Boxy upright rear tailgate, large window, vertical corner LED taillights & painted bumper
 group('townace-rear-fascia',()=>{
  const dir=[0,0,-1];
  // Large rectangular rear window
  const rwGrid=(u0,u1,y0,y1,mat,o)=>grid((u,t)=>rm(mix(u0,u1,u),mix(y0,y1,t),o),hi?12:5,hi?7:3,mat,dir);
  rwGrid(-0.86,0.86,1.150,1.775,'pillar',0.010);
  rwGrid(-0.82,0.82,1.178,1.746,'glassSwift',0.017);

  // High-mounted LED 3rd brake light above rear glass
  rwGrid(-0.15,0.15,1.805,1.845,'lampHousing',0.014);
  rwGrid(-0.125,0.125,1.814,1.836,'ledRed',0.022);

  // Rear windshield wiper parked along lower glass edge
  strip(rm,[[-0.04,1.186],[0.42,1.202]],0.012,'black',0.024,dir);
  poly(rm,[[-0.06,1.176],[-0.01,1.176],[-0.01,1.202],[-0.06,1.202]],'c43Black',0.024,1,dir);

  // Full-width upright tailgate shut lines routed cleanly inside the corner taillights
  strip(rm,[[-0.755,0.555],[0.755,0.555]],0.009,'c43Seam',0.013,dir);
  for(const s of [-1,1]){
   strip(rm,[[s*0.755,0.555],[s*0.755,1.000],[s*0.885,1.045],[s*0.885,1.790]],0.009,'c43Seam',0.013,dir);
  }

  // Centered Toyota oval emblem above plate garnish
  const rEmb=ellipse(0,1.015,0.088,0.036,hi?18:8);
  poly(rm,rEmb,'chrome',0.018,1,dir);
  poly(rm,inset(rEmb,0.78),'black',0.022,1,dir);
  strip(rm,[[-0.060,1.021],[0,1.032],[0.060,1.021]],0.007,'chrome',0.026,dir);
  const rvEmb=ellipse(0,1.015,0.019,0.027,hi?10:6);
  poly(rm,rvEmb,'chrome',0.025,1,dir);
  poly(rm,inset(rvEmb,0.62),'black',0.027,1,dir);

  // Body-colored recessed rear license plate pocket, horizontal black handle garnish & plate
  const pocket=[[-0.39,0.655],[0.39,0.655],[0.39,0.935],[-0.39,0.935]];
  poly(rm,pocket,'paint',0.006,hi?2:1,dir);
  strip(rm,[[-0.39,0.655],[0.39,0.655],[0.39,0.935],[-0.39,0.935],[-0.39,0.655]],0.008,'c43Seam',0.012,dir);
  // Subtle recessed shadow band directly under tailgate handle garnish
  poly(rm,[[-0.37,0.858],[0.37,0.858],[0.37,0.892],[-0.37,0.892]],'paintDark',0.010,1,dir);
  poly(rm,[[-0.37,0.892],[0.37,0.892],[0.37,0.935],[-0.37,0.935]],'c43Black',0.022,1,dir);
  poly(rm,[[-0.28,0.685],[0.28,0.685],[0.28,0.835],[-0.28,0.835]],'plateFrame',0.020,1,dir);
  poly(rm,[[-0.26,0.700],[0.26,0.700],[0.26,0.820],[-0.26,0.820]],'plate',0.026,1,dir);

  // Tall vertical corner LED taillights wrapping smoothly onto rear corner fillets
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o);
   poly(m,[[0.77,0.575],[1.00,0.575],[1.00,0.985],[0.77,0.985]],'lampHousing',0.011,hi?2:1,dir);
   // Upper red tail / LED C-bar brake lamp
   poly(m,[[0.79,0.770],[0.988,0.770],[0.988,0.968],[0.79,0.968]],'tail',0.019,hi?2:1,dir);
   strip(m,[[0.82,0.946],[0.955,0.946],[0.955,0.792],[0.82,0.792]],0.022,'ledRed',0.026,dir);
   // Middle split reverse & amber turn signal
   poly(m,[[0.79,0.660],[0.885,0.660],[0.885,0.762],[0.79,0.762]],'reverse',0.020,1,dir);
   poly(m,[[0.892,0.660],[0.988,0.660],[0.988,0.762],[0.892,0.762]],'amberLamp',0.020,1,dir);
   // Lower red reflector block
   poly(m,[[0.79,0.590],[0.988,0.590],[0.988,0.652],[0.79,0.652]],'reflector',0.019,1,dir);

   // Seamless corner fillet taillight wrap
   grid((u,t)=>corner(s,false,mix(PI/2,0.08,u),mix(0.575,0.985,t),0.010),hi?5:2,hi?4:2,'lampHousing',[s*0.65,0,-0.75]);
   grid((u,t)=>corner(s,false,mix(PI/2,0.16,u),mix(0.770,0.968,t),0.016),hi?4:2,hi?3:1,'tail',[s*0.65,0,-0.75]);
   grid((u,t)=>corner(s,false,mix(PI/2,0.22,u),mix(0.660,0.762,t),0.016),hi?4:2,1,'amberLamp',[s*0.65,0,-0.75]);
   grid((u,t)=>corner(s,false,mix(PI/2,0.22,u),mix(0.590,0.652,t),0.016),hi?4:2,1,'reflector',[s*0.65,0,-0.75]);
  }

  // Body-colored rear bumper top step seam, 4 parking sensors & lower corner reflectors
  strip(rm,[[-1.0,0.530],[1.0,0.530]],0.008,'c43Seam',0.013,dir);
  for(const s of [-1,1]){
   strip((a,y,o)=>corner(s,false,a,y,o),[[PI/2,0.530],[0,0.530]],0.008,'c43Seam',0.011,[s*0.7,0,-0.7]);
  }
  for(const x of [-0.72,-0.27,0.27,0.72]){
   poly(rm,ellipse(x,0.420,0.019,0.011,hi?10:6),'sensor',0.018,1,dir);
  }
  for(const s of [-1,1]){
   poly(rm,[[s*0.68,0.315],[s*0.90,0.315],[s*0.90,0.355],[s*0.68,0.355]],'reflector',0.017,1,dir);
  }
  // Subtle single exhaust pipe tucked below right-rear bumper
  const exX=-0.46,exY=0.205,exZ0=-1.80,exZ1=-1.98,exR=0.024,en=hi?12:8;
  for(let i=0;i<en;i++){
   const a=i*2*PI/en,c=(i+1)*2*PI/en;
   add([[exX+exR*Math.cos(a),exY+exR*Math.sin(a),exZ0],[exX+exR*Math.cos(c),exY+exR*Math.sin(c),exZ0],[exX+exR*Math.cos(c),exY+exR*Math.sin(c),exZ1],[exX+exR*Math.cos(a),exY+exR*Math.sin(a),exZ1]],'chromeDark');
  }
  add(Array.from({length:en},(_,i)=>[exX+exR*0.85*Math.cos(i*2*PI/en),exY+exR*0.85*Math.sin(i*2*PI/en),exZ1-0.002]),'exhaust',dir);
 },'rear');

 // 6. 14-inch bi-color 5-spoke alloy wheels (165 R14, thick van sidewall)
 group('townace-wheels',()=>{
  const n=ultra?56:hi?28:10;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const x=s*(i?trackFront:trackRear)/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r];
   const rings=[[-tireW*0.50,0.62],[-tireW*0.48,0.88],[-tireW*0.36,1.00],[tireW*0.36,1.00],[tireW*0.48,0.88],[tireW*0.50,0.62]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
    const [o1,r1]=rings[j],[o2,r2]=rings[j+1],a=k*2*PI/n,c=(k+1)*2*PI/n;
    add([pt(a,R*r1,o1),pt(c,R*r1,o1),pt(c,R*r2,o2),pt(a,R*r2,o2)],j===2?'tread':'rubber');
   }
   if(hi)for(let k=0;k<n;k++){
    const a=k*2*PI/n;
    add([pt(a,R*1.003,-tireW*0.30),pt(a+0.025,R*1.003,-tireW*0.30),pt(a+0.050,R*1.003,tireW*0.30),pt(a+0.025,R*1.003,tireW*0.30)],'treadGroove');
   }
   const disc=(r,o,m)=>add(Array.from({length:n},(_,j)=>pt(j*2*PI/n,r,o)),m,[s,0,0]);
   // Inner tire sidewall closure & outer 14" rim well (rimR = 0.59 * R ~ 0.180 m)
   const rimR=R*0.59;
   disc(R*0.63,-tireW*0.505,'rubber');
   disc(R*0.63,tireW*0.505,'rubber');
   disc(rimR,tireW*0.515,'rimDark');
   disc(rimR*0.89,tireW*0.522,'black');
   // Front disc brake / rear drum brake
   disc(rimR*0.74,tireW*0.528,i?'brakeDisc':'rimDark');
   // 5-spoke bi-color machined alloy design (dark pocket backing + bright silver face)
   for(let k=0;k<5;k++){
    const a=2*PI*k/5,sp=(r,t,o)=>pt(a+t,r,o);
    add([sp(rimR*0.24,-0.25,tireW*0.538),sp(rimR*0.95,-0.17,tireW*0.538),sp(rimR*0.95,0.17,tireW*0.538),sp(rimR*0.24,0.25,tireW*0.538)],'rimDark',[s,0,0]);
    add([sp(rimR*0.26,-0.18,tireW*0.550),sp(rimR*0.94,-0.10,tireW*0.550),sp(rimR*0.94,0.10,tireW*0.550),sp(rimR*0.26,0.18,tireW*0.550)],'rim',[s,0,0]);
   }
   // Outer machined rim lip ring
   for(let k=0;k<n;k++){
    const a=k*2*PI/n,c=(k+1)*2*PI/n;
    add([pt(a,rimR,tireW*0.548),pt(c,rimR,tireW*0.548),pt(c,rimR*0.92,tireW*0.548),pt(a,rimR*0.92,tireW*0.548)],'rim',[s,0,0]);
   }
   // Center hub cap & 5 chrome lug nuts
   disc(rimR*0.28,tireW*0.556,'rim');
   disc(rimR*0.14,tireW*0.562,'rimDark');
   for(let k=0;k<5;k++){
    const a=2*PI*k/5+PI/5,lr=rimR*0.205,nr=0.008;
    const lug=Array.from({length:hi?8:5},(_,j)=>[x+s*tireW*0.565,cy+lr*Math.cos(a)+nr*Math.cos(j*2*PI/(hi?8:5)),z+lr*Math.sin(a)+nr*Math.sin(j*2*PI/(hi?8:5))]);
    add(lug,'chrome',[s,0,0]);
   }
  }
 });

 return {faces:b.faces,precision:'TOYOTA TOWN ACE VAN R1',construction:'town-ace-van-tw-r1',axles,bt:1.125,R,plateFront:0.47,plateRear:0.76};
}
