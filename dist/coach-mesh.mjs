// Crafted high-detail 3D geometry for three Taiwan Highway 5 coaches:
// - kamalan  (葛瑪蘭客運): dual-windshield super high-decker, brow mirror, stepped glazing, Guishan Island + birds
// - capital  (首都之星): swept curved windshield, wave beltline, golden 5-point star + crescent, smiling chrome bar
// - kuokuang (國光客運): sculpted roof A/C fairing with fans, split sliding side windows, middle door, purple/navy waves
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

export function coachMesh(v,variant,detail,b){
 const hi=!!detail;
 const B=v.width/2,H=v.height,L=v.length,r=-L/2,f=L/2,R=0.495,cy=R+0.015;
 const axles=[r+L*0.235,f-L*0.215];
 const ar=R+0.068; // wheel arch cutout radius
 let part='';
 const group=(name,fn)=>{part=name;fn();};
 const add=(pts,mat,dir=null)=>{
  if(dir&&pts.length>=3){
   const a=pts[0],x=pts[1].map((n,i)=>n-a[i]),y=pts[2].map((n,i)=>n-a[i]);
   if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)pts=[...pts].reverse();
  }
  const n=b.faces.length;b.add(pts,mat,true);if(b.faces.length>n)b.faces.at(-1).part=part;
 };
 const quad=(a,b0,c,d,mat,dir=null)=>add([a,b0,c,d],mat,dir);
 const grid=(fn,nu,nv,mat,dir=null)=>{
  let prev;
  for(let j=0;j<=nv;j++){
   const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));
   if(prev)for(let i=0;i<nu;i++)quad(prev[i],prev[i+1],row[i+1],row[i],mat,dir);
   prev=row;
  }
 };
 const box=(x1,x2,y1,y2,z1,z2,mat,top=mat)=>{
  const n=b.faces.length;b.box(x1,x2,y1,y2,z1,z2,mat,top);
  for(let i=n;i<b.faces.length;i++)b.faces[i].part=part;
 };
 const tube=(pts,rad,sides,mat)=>{
  const rings=[];
  for(let k=0;k<pts.length;k++){
   const p=pts[k],prev=pts[Math.max(0,k-1)],next=pts[Math.min(pts.length-1,k+1)];
   let tx=next[0]-prev[0],ty=next[1]-prev[1],tz=next[2]-prev[2],tl=Math.hypot(tx,ty,tz)||1;
   tx/=tl;ty/=tl;tz/=tl;
   let ux=Math.abs(ty)<0.9?0:1,uy=Math.abs(ty)<0.9?1:0,uz=0;
   let bx=ty*uz-tz*uy,by=tz*ux-tx*uz,bz=tx*uy-ty*ux,bl=Math.hypot(bx,by,bz)||1;
   bx/=bl;by/=bl;bz/=bl;
   ux=by*tz-bz*ty;uy=bz*tx-bx*tz;uz=bx*ty-by*tx;
   rings.push(Array.from({length:sides},(_,i)=>{
    const a=2*PI*i/sides,ca=Math.cos(a)*rad,sa=Math.sin(a)*rad;
    return [p[0]+bx*ca+ux*sa,p[1]+by*ca+uy*sa,p[2]+bz*ca+uz*sa];
   }));
  }
  const n0=b.faces.length;b.ringMesh(rings,()=>mat,mat,mat);
  for(let i=n0;i<b.faces.length;i++)b.faces[i].part=part;
 };
 const disc3=(cx,cy0,cz,rx,ry,seg,mat,axis='z',sign=1)=>{
  const pts=Array.from({length:seg},(_,i)=>{
   const a=2*PI*i/seg,c=Math.cos(a),s=Math.sin(a);
   if(axis==='z')return [cx+rx*c,cy0+ry*s,cz];
   if(axis==='x')return [cx,cy0+ry*s,cz+rx*c];
   return [cx+rx*c,cy0,cz+ry*s];
  });
  add(pts,mat,axis==='z'?[0,0,sign]:axis==='x'?[sign,0,0]:[0,sign,0]);
 };

 const baseMat=variant==='kuokuang'?'paint':variant==='capital'?'coachBlue':'coachSky';
 const skirtMat=variant==='kuokuang'?'paint':'coachDeep';
 const roofMat=variant==='kuokuang'?'paintHi':baseMat;

 // Parametric curved front/rear surface functions (true wrap-around curvature!)
 const frontRake=variant==='capital'?0.42:variant==='kamalan'?0.24:0.15;
 const frontCorner=variant==='capital'?0.34:variant==='kamalan'?0.26:0.22;
 const fm=(u,y,o=0)=>{
  // u in [-1, 1], y in [0.42, H]
  const t=clamp((y-0.42)/(H-0.42),0,1);
  const w=(B-0.01)*(1-0.065*t*t);
  const sweep=frontCorner*Math.pow(Math.abs(u),2.6);
  const rake=frontRake*Math.pow(t,1.35);
  const belly=0.055*Math.sin(PI*clamp((y-0.45)/0.85,0,1));
  return [u*w,y,f-rake-sweep+belly+o];
 };
 const rm=(u,y,o=0)=>{
  const t=clamp((y-0.42)/(H-0.42),0,1);
  const w=(B-0.01)*(1-0.05*t*t);
  const sweep=0.18*Math.pow(Math.abs(u),2.8);
  const rake=0.10*Math.pow(t,1.5);
  return [u*w,y,r+rake+sweep-o];
 };
 const sideX=(s,y,o=0)=>{
  const t=clamp((y-0.42)/(H-0.42),0,1);
  const tumble=t>0.82?0.065*Math.pow((t-0.82)/0.18,1.8):0;
  const skirtTuck=t<0.12?0.03*Math.pow((0.12-t)/0.12,1.6):0;
  return s*(B-tumble-skirtTuck+o);
 };

 // Wheel arch cutout height for a given z
 const archY=z=>{
  let best=0.42;
  for(const az of axles){
   const dz=z-az;
   if(Math.abs(dz)<ar){
    const y=cy+Math.sqrt(Math.max(0,ar*ar-dz*dz));
    if(y>best)best=y;
   }
  }
  return best;
 };

 // Side window beltline height y(z) per coach variant
 const beltY=z=>{
  const t=clamp((z-r)/L,0,1);
  if(variant==='kamalan'){
   if(t<0.66)return 1.98;
   if(t<0.82)return mix(1.98,1.18,(t-0.66)/0.16);
   return 1.18;
  }
  if(variant==='capital'){
   if(t<0.34)return 2.04;
   const u=clamp((t-0.34)/0.54,0,1);
   return 2.04-0.84*(3*u*u-2*u*u*u);
  }
  return 1.92; // kuokuang flat beltline
 };

 // =========================================================================
 // 1. SCULPTED BODY SHELL WITH REAL WHEEL-ARCH CUTOUTS, ROOF CROWN & ESCAPE HATCHES
 // =========================================================================
 group('coach-body-shell',()=>{
  const zMin=r+0.18,zMax=f-frontCorner;
  // Build side lower body panels WITH real arch cutouts!
  const zsSet=new Set();
  const nBodyZ=hi?24:10;
  for(let i=0;i<=nBodyZ;i++)zsSet.add(mix(zMin,zMax,i/nBodyZ));
  for(const az of axles){
   const nA=hi?16:6;
   for(let i=0;i<=nA;i++)zsSet.add(clamp(az+ar*Math.cos(PI*i/nA),zMin,zMax));
  }
  const zs=[...zsSet].sort((a,b0)=>a-b0);

  for(const s of [-1,1]){
   // Lower body wall from archY(z) up to beltY(z)
   for(let i=0;i<zs.length-1;i++){
    const z0=zs[i],z1=zs[i+1];
    const yLo0=archY(z0),yLo1=archY(z1);
    const yHi0=beltY(z0),yHi1=beltY(z1);
    const nV=3;
    for(let j=0;j<nV;j++){
     const v0=j/nV,v1=(j+1)/nV;
     const ya0=mix(yLo0,yHi0,v0),yb0=mix(yLo0,yHi0,v1);
     const ya1=mix(yLo1,yHi1,v0),yb1=mix(yLo1,yHi1,v1);
     const mat=(yb0+yb1)*0.5<1.02?skirtMat:baseMat;
     quad([sideX(s,ya0),ya0,z0],[sideX(s,ya1),ya1,z1],[sideX(s,yb1),yb1,z1],[sideX(s,yb0),yb0,z0],mat,[s,0,0]);
    }
   }
   // Upper roof rail cantrail above windows (H-0.25 to H-0.06)
   grid((u,v0)=>{
    const z=mix(zMin,zMax,u),y=mix(H-0.25,H-0.05,v0);
    return [sideX(s,y),y,z];
   },hi?14:6,3,roofMat,[s,0,0]);

   // Front & rear corner wrap panels connecting side to curved front/rear
   grid((u,v0)=>{
    const y=mix(0.45,H-0.08,v0);
    const pSide=[sideX(s,y),y,zMax],pFront=fm(s*0.92,y);
    const a=u*PI/2;
    return [mix(pSide[0],pFront[0],1-Math.cos(a)),y,mix(pSide[2],pFront[2],Math.sin(a))];
   },hi?6:3,hi?10:4,baseMat,[s,0,1]);

   grid((u,v0)=>{
    const y=mix(0.45,H-0.08,v0);
    const pSide=[sideX(s,y),y,zMin],pRear=rm(s*0.92,y);
    const a=u*PI/2;
    return [mix(pSide[0],pRear[0],1-Math.cos(a)),y,mix(pSide[2],pRear[2],Math.sin(a))];
   },hi?5:3,hi?8:4,baseMat,[s,0,-1]);

   // Recessed dark window backing wall (recessed 4cm inside body so pillars & glazing have real 3D depth!)
   for(let i=0;i<zs.length-1;i++){
    const z0=zs[i],z1=zs[i+1];
    quad([sideX(s,beltY(z0),-0.045),beltY(z0),z0],[sideX(s,beltY(z1),-0.045),beltY(z1),z1],
         [sideX(s,H-0.25,-0.045),H-0.25,z1],[sideX(s,H-0.25,-0.045),H-0.25,z0],'black',[s,0,0]);
    // 3D window sill ledge connecting outer body to recessed glass
    quad([sideX(s,beltY(z0)),beltY(z0),z0],[sideX(s,beltY(z1)),beltY(z1),z1],
         [sideX(s,beltY(z1),-0.045),beltY(z1),z1],[sideX(s,beltY(z0),-0.045),beltY(z0),z0],'black',[0,1,0]);
   }
  }

  // Curved Front Skin WITH real windshield cutout (lower panel + upper header + left/right A-pillars)
  const fwLo=variant==='kuokuang'?1.24:variant==='capital'?1.18:1.16;
  const fwHi=variant==='kamalan'?H-0.20:H-0.18;
  grid((u,v0)=>fm(mix(-0.92,0.92,u),mix(0.45,fwLo,v0)),hi?14:6,hi?5:3,baseMat,[0,0,1]);
  grid((u,v0)=>fm(mix(-0.92,0.92,u),mix(fwHi,H-0.08,v0)),hi?14:6,2,roofMat,[0,0,1]);
  for(const s of [-1,1]){
   // Left & right sculpted A-pillars framing the curved windshield
   grid((u,v0)=>fm(s*mix(0.85,0.92,u),mix(fwLo,fwHi,v0)),2,hi?8:4,baseMat,[0,0,1]);
   // Black rubber windshield gasket along A-pillars
   grid((u,v0)=>fm(s*mix(0.82,0.855,u),mix(fwLo,fwHi,v0),0.008),1,hi?8:4,'black',[0,0,1]);
  }
  // Upper & lower black rubber gasket + recessed sill around front windshield
  grid((u,v0)=>fm(mix(-0.85,0.85,u),mix(fwLo,fwLo+0.04,v0),0.008),hi?12:6,1,'black',[0,0,1]);
  grid((u,v0)=>fm(mix(-0.85,0.85,u),mix(fwHi-0.04,fwHi,v0),0.008),hi?12:6,1,'black',[0,0,1]);
  // Dark cockpit interior ceiling & rear bulkhead so looking through the windshield has real dark depth
  box(-B*0.86,B*0.86,H-0.22,H-0.16,r+0.35,f-frontRake-0.18,'bumper');
  box(-B*0.84,B*0.84,1.20,H-0.22,r+0.38,r+0.46,'black');

  // Curved Rear Skin WITH real rear window cutout
  const rwLo=1.92,rwHi=H-0.28;
  grid((u,v0)=>rm(mix(-0.92,0.92,u),mix(0.45,rwLo,v0)),hi?12:6,hi?6:3,baseMat,[0,0,-1]);
  grid((u,v0)=>rm(mix(-0.92,0.92,u),mix(rwHi,H-0.08,v0)),hi?12:6,2,roofMat,[0,0,-1]);
  for(const s of [-1,1]){
   grid((u,v0)=>rm(s*mix(0.76,0.92,u),mix(rwLo,rwHi,v0)),2,hi?4:2,baseMat,[0,0,-1]);
   grid((u,v0)=>rm(s*mix(0.73,0.765,u),mix(rwLo,rwHi,v0),0.008),1,hi?4:2,'black',[0,0,-1]);
  }
  grid((u,v0)=>rm(mix(-0.76,0.76,u),mix(rwLo,rwLo+0.04,v0),0.008),hi?10:5,1,'black',[0,0,-1]);
  grid((u,v0)=>rm(mix(-0.76,0.76,u),mix(rwHi-0.04,rwHi,v0),0.008),hi?10:5,1,'black',[0,0,-1]);

  // Crowned Roof Panel
  grid((u,v0)=>{
   const ux=mix(-1,1,u),z=mix(r+0.12,f-frontRake-0.12,v0);
   const rw=B*0.92,crown=0.055*(1-ux*ux);
   return [ux*rw,H-0.05+crown,z];
  },hi?10:4,hi?12:6,roofMat,[0,1,0]);

  // Underbody chassis floor + steel side rails
  box(-B*0.82,B*0.82,0.36,0.44,r+0.35,f-0.35,'underbody');

  // Sculpted 3D Wheel Arch Flares + Deep Inner Wheelhouse Wells
  const archSeg=hi?22:10;
  for(const s of [-1,1])for(const az of axles){
   for(let k=0;k<archSeg;k++){
    const a0=PI*k/archSeg,a1=PI*(k+1)/archSeg;
    const y0=Math.max(0.42,cy+ar*Math.sin(a0)),z0=az+ar*Math.cos(a0);
    const y1=Math.max(0.42,cy+ar*Math.sin(a1)),z1=az+ar*Math.cos(a1);
    const y0o=Math.max(0.42,cy+(ar+0.055)*Math.sin(a0)),z0o=az+(ar+0.055)*Math.cos(a0);
    const y1o=Math.max(0.42,cy+(ar+0.055)*Math.sin(a1)),z1o=az+(ar+0.055)*Math.cos(a1);
    const xBody=sideX(s,y0),xLip=sideX(s,y0,0.028),xDeep=s*(B-0.42);
    // Deep wheelhouse ceiling & back wall
    quad([xDeep,y0,z0],[xDeep,y1,z1],[xBody,y1,z1],[xBody,y0,z0],'underbody',[0,-1,0]);
    quad([xDeep,0.42,z0],[xDeep,0.42,z1],[xDeep,y1,z1],[xDeep,y0,z0],'underbody',[s,0,0]);
    // Extruded 3D wheel arch flare lip
    const flareMat=variant==='kuokuang'?'paintHi':'black';
    quad([xBody,y0,z0],[xBody,y1,z1],[xLip,y1,z1],[xLip,y0,z0],flareMat,[0,-1,0]);
    quad([xLip,y0,z0],[xLip,y1,z1],[xLip,y1o,z1o],[xLip,y0o,z0o],flareMat,[s,0,0]);
    quad([xLip,y0o,z0o],[xLip,y1o,z1o],[xBody,y1o,z1o],[xBody,y0o,z0o],flareMat,[0,1,0]);
   }
  }
 });

 // =========================================================================
 // 2. SCULPTED ROOF A/C FAIRING, FANS, ESCAPE HATCHES & MARKER LAMPS
 // =========================================================================
 group('coach-roof-equipment',()=>{
  // Two roof emergency escape hatches (front & rear)
  for(const hz of [-3.3,2.9]){
   box(-0.38,0.38,H,H+0.045,hz-0.36,hz+0.36,roofMat);
   box(-0.34,0.34,H+0.045,H+0.06,hz-0.32,hz+0.32,'seam');
  }
  // Sculpted aerodynamic roof A/C pod with sloped fairings + recessed circular condenser fans
  const acZ0=variant==='kuokuang'?-2.35:-1.95,acZ1=variant==='kuokuang'?2.25:1.65;
  const acH=variant==='kuokuang'?0.22:0.13,acW=variant==='kuokuang'?0.82:0.74;
  const acRing=(z,w,h)=>[[ -w,H-0.01,z],[w,H-0.01,z],[w*0.92,H+h*0.75,z],[w*0.72,H+h,z],[-w*0.72,H+h,z],[-w*0.92,H+h*0.75,z]];
  const n0=b.faces.length;
  b.ringMesh([
   acRing(acZ0-0.45,acW*0.70,0.02),
   acRing(acZ0,acW,acH),
   acRing(acZ1,acW,acH),
   acRing(acZ1+0.45,acW*0.70,0.02)
  ],(j,i)=>i===3?roofMat:variant==='kuokuang'?'paintHi':baseMat,roofMat,roofMat);
  for(let k=n0;k<b.faces.length;k++)b.faces[k].part=part;

  // 4 recessed circular condenser fan grilles on top of A/C pod + angled side intake louvers
  for(let k=0;k<4;k++){
   const fz=mix(acZ0+0.45,acZ1-0.45,k/3);
   disc3(0,H+acH+0.008,fz,0.28,0.28,hi?16:8,'grille','y',1);
   disc3(0,H+acH+0.012,fz,0.07,0.07,8,'chromeDark','y',1);
   for(let b0=0;b0<4;b0++){
    const a=b0*PI/2;
    quad([-0.03*Math.sin(a),H+acH+0.011,fz+0.03*Math.cos(a)],[0.24*Math.cos(a),H+acH+0.011,fz+0.24*Math.sin(a)],
         [0.24*Math.cos(a+0.22),H+acH+0.011,fz+0.24*Math.sin(a+0.22)],[0.03*Math.sin(a),H+acH+0.011,fz-0.03*Math.cos(a)],'black',[0,1,0]);
   }
  }
  for(const s of [-1,1])for(let k=0;k<6;k++){
   const lz=mix(acZ0+0.25,acZ1-0.25,k/5);
   box(s*acW*0.91,s*acW*0.97,H+0.03,H+acH*0.65,lz-0.18,lz+0.18,'grille');
  }

  // Front & rear roof clearance marker lights + rear backup camera pod
  for(const s of [-1,1]){
   box(s*0.86-0.05,s*0.86+0.05,H-0.02,H+0.045,f-frontRake-0.22,f-frontRake-0.10,'amberLamp');
   box(s*0.86-0.05,s*0.86+0.05,H-0.02,H+0.045,r+0.18,r+0.28,'ledRed');
  }
  box(-0.18,0.18,H-0.02,H+0.06,r+0.06,r+0.26,'black');
  box(-0.14,0.14,H,H+0.035,r+0.04,r+0.08,'ledRed');
  // GPS / TV fin antenna at front roof
  box(-0.02,0.02,H+0.02,H+0.14,f-1.15,f-0.95,'black');
 });

 // =========================================================================
 // 3. REAL 3D INTERIOR CABIN (SEATS, DASHBOARD, STEERING WHEEL, CURTAINS)
 // =========================================================================
 group('coach-interior',()=>{
  // 10 rows of 3D seats on both sides (seat base + backrest + headrest visible through windows!)
  const rows=hi?10:5;
  for(let k=0;k<rows;k++){
   const sz=mix(r+0.95,f-2.15,k/(rows-1));
   for(const s of [-1,1]){
    const x0=s*(B-0.12),x1=s*(B-0.58),xa=Math.min(x0,x1),xb=Math.max(x0,x1);
    const seatMat=variant==='capital'?'coachWhite':variant==='kamalan'?'coachBlue':'kuoNavy';
    // Backrest + headrest pillow
    box(xa,xb,1.98,2.52,sz-0.14,sz-0.04,seatMat);
    box(xa+0.04,xb-0.04,2.52,2.68,sz-0.12,sz-0.05,'coachWhite');
   }
  }
  // Driver cockpit: dashboard + steering wheel
  box(-B*0.82,B*0.82,1.15,1.38,f-1.05,f-0.42,'black');
  disc3(-0.62,1.52,f-1.12,0.20,0.20,12,'pillar','z',-1);
  // Interior pleated curtains along side windows
  for(const s of [-1,1]){
   const xC=sideX(s,2.5,-0.028);
   const nW=variant==='kuokuang'?7:6;
   const zS=r+0.55,zE=variant==='kuokuang'?f-0.55:f-1.55;
   for(let k=0;k<nW;k++){
    const z0=mix(zS,zE,k/nW)+0.06,z1=mix(zS,zE,(k+1)/nW)-0.06;
    const yLo=beltY((z0+z1)/2)+0.06,yHi=H-0.29;
    if(variant==='kamalan'){
     // Scalloped light-blue & white lace valance + side tie-back curtain
     for(let p=0;p<3;p++){
      const pz0=mix(z0,z1,p/3),pz1=mix(z0,z1,(p+1)/3);
      add([[xC,yHi-0.22,pz0],[xC,yHi-0.28,(pz0+pz1)/2],[xC,yHi-0.22,pz1],[xC,yHi,pz1],[xC,yHi,pz0]],'coachWhite',[s,0,0]);
     }
     quad([xC,yLo,z0],[xC,yLo,z0+0.20],[xC,yHi,z0+0.16],[xC,yHi,z0],'coachSky',[s,0,0]);
    }else if(variant==='capital'){
     // Tall pleated dark-green tie-back curtains
     quad([xC,yLo,z0],[xC,yLo,z0+0.22],[xC,yHi,z0+0.15],[xC,yHi,z0],'kamGreen',[s,0,0]);
     quad([xC,yLo,z1-0.18],[xC,yLo,z1],[xC,yHi,z1],[xC,yHi,z1-0.14],'kamGreen',[s,0,0]);
    }
   }
  }
 });

 // =========================================================================
 // 4. REAL 3D SIDE GLAZING, PILLARS, DOORS, LUGGAGE BAYS, VENTS & LIVERIES
 // =========================================================================
 group('coach-side-details-and-livery',()=>{
  const zS=r+0.52,zE=variant==='kuokuang'?f-0.52:f-1.52;
  for(const s of [-1,1]){
   // Extruded 3D window pillars & rubber seals
   const nW=variant==='kuokuang'?7:6;
   for(let k=0;k<=nW;k++){
    const pz=mix(zS,zE,k/nW),y0=beltY(pz),y1=H-0.24;
    box(sideX(s,y0,-0.042),sideX(s,y0,0.008),y0,y1,pz-0.032,pz+0.032,'pillar');
   }
   // Horizontal upper/lower 3D window trim bars
   for(let k=0;k<nW;k++){
    const z0=mix(zS,zE,k/nW)+0.032,z1=mix(zS,zE,(k+1)/nW)-0.032;
    const y0=beltY(z0)+0.02,y1=beltY(z1)+0.02,yTop=H-0.27;
    // Recessed glass pane (2cm inward)
    quad([sideX(s,y0,-0.018),y0,z0],[sideX(s,y1,-0.018),y1,z1],[sideX(s,yTop,-0.018),yTop,z1],[sideX(s,yTop,-0.018),yTop,z0],'glassSwift',[s,0,0]);
    // Kuo-Kuang upper sliding window horizontal rail + latch
    if(variant==='kuokuang'){
     box(sideX(s,yTop,-0.022),sideX(s,yTop,0.006),H-0.64,H-0.60,z0,z1,'black');
     box(sideX(s,yTop,-0.020),sideX(s,yTop,0.004),H-0.60,yTop,(z0+z1)/2-0.015,(z0+z1)/2+0.015,'black');
    }
   }

   // Front door / driver side window (3D framed with swing-out passenger door on right side s=1)
   if(variant!=='kuokuang'){
    const dz0=f-1.48,dz1=f-0.44;
    box(sideX(s,1.2,-0.04),sideX(s,1.2,0.012),1.16,H-0.24,dz0-0.03,dz0+0.03,'pillar');
    box(sideX(s,1.2,-0.04),sideX(s,1.2,0.012),1.16,H-0.24,dz1-0.03,dz1+0.03,'pillar');
    quad([sideX(s,1.2,-0.016),1.22,dz0+0.03],[sideX(s,1.2,-0.016),1.22,dz1-0.03],[sideX(s,H-0.27,-0.016),H-0.27,dz1-0.03],[sideX(s,H-0.27,-0.016),H-0.27,dz0+0.03],'glassSwift',[s,0,0]);
    // Passenger entry door lower glass observation window on right side (Capital & Kamalan)
    if(s===1){
     box(sideX(s,0.8,0.002),sideX(s,0.8,0.014),0.56,1.12,dz0+0.12,dz1-0.12,'black');
     quad([sideX(s,0.8,0.016),0.60,dz0+0.16],[sideX(s,0.8,0.016),0.60,dz1-0.16],[sideX(s,0.8,0.016),1.08,dz1-0.16],[sideX(s,0.8,0.016),1.08,dz0+0.16],'glass',[s,0,0]);
    }
   }else{
    // Kuo-Kuang middle passenger door with extruded white 3D frame, upper/lower glass, handle
    const mz0=-1.18,mz1=-0.32;
    box(sideX(s,1.5,0.002),sideX(s,1.5,0.022),0.52,2.72,mz0,mz0+0.07,'paintHi');
    box(sideX(s,1.5,0.002),sideX(s,1.5,0.022),0.52,2.72,mz1-0.07,mz1,'paintHi');
    box(sideX(s,1.5,0.002),sideX(s,1.5,0.022),2.62,2.72,mz0,mz1,'paintHi');
    box(sideX(s,1.5,0.002),sideX(s,1.5,0.022),1.24,1.34,mz0,mz1,'paintHi');
    quad([sideX(s,2.0,0.015),1.34,mz0+0.07],[sideX(s,2.0,0.015),1.34,mz1-0.07],[sideX(s,2.0,0.015),2.62,mz1-0.07],[sideX(s,2.0,0.015),2.62,mz0+0.07],'glass',[s,0,0]);
    quad([sideX(s,0.9,0.015),0.62,mz0+0.07],[sideX(s,0.9,0.015),0.62,mz1-0.07],[sideX(s,0.9,0.015),1.24,mz1-0.07],[sideX(s,0.9,0.015),1.24,mz0+0.07],'glass',[s,0,0]);
    box(sideX(s,1.3,0.018),sideX(s,1.3,0.032),1.26,1.32,mz0+0.12,mz0+0.26,'black');
   }

   // 5 Sculpted Luggage Bay Doors (3D beveled seams + recessed handle pockets + rubber rub-rail)
   const bay0=axles[0]+ar+0.12,bay1=axles[1]-ar-0.12,nBays=4;
   for(let k=0;k<=nBays;k++){
    const bz=mix(bay0,bay1,k/nBays);
    box(sideX(s,0.9,0.002),sideX(s,0.9,0.010),0.48,1.38,bz-0.008,bz+0.008,'seam');
    if(k<nBays){
     const mid=mix(bay0,bay1,(k+0.5)/nBays);
     // Recessed black handle pocket + chrome latch bar
     box(sideX(s,0.65,0.002),sideX(s,0.65,0.016),0.60,0.68,mid-0.08,mid+0.08,'black');
     box(sideX(s,0.65,0.014),sideX(s,0.65,0.022),0.63,0.66,mid-0.06,mid+0.06,'chrome');
    }
   }
   box(sideX(s,1.38,0.002),sideX(s,1.38,0.010),1.37,1.39,bay0,bay1,'seam');
   // Lower rubber side rub strip & 3D amber side marker lamps
   box(sideX(s,0.50,0.004),sideX(s,0.50,0.018),0.48,0.53,bay0,bay1,'black');
   for(const mz of [r+0.95,-1.8,0.2,2.2,f-0.85]){
    box(sideX(s,0.58,0.004),sideX(s,0.58,0.022),0.56,0.62,mz-0.06,mz+0.06,'amberLamp');
   }

   // True 3D Angled Rear Engine Louver Vents (8 extruded slanted blades!)
   box(sideX(s,0.95,0.002),sideX(s,0.95,0.010),0.60,1.26,r+0.42,r+1.22,'black');
   for(let k=0;k<8;k++){
    const vy=0.64+k*0.075;
    quad([sideX(s,vy,0.008),vy,r+0.45],[sideX(s,vy,0.008),vy,r+1.19],
         [sideX(s,vy,0.028),vy-0.025,r+1.19],[sideX(s,vy,0.028),vy-0.025,r+0.45],baseMat,[s,0,0]);
   }

   // Specific Livery Graphics (crisp layered 3D decals offset cleanly from body)
   const xD1=sideX(s,1.3,0.013),xD2=sideX(s,1.3,0.018);
   if(variant==='kamalan'){
    // White circle + Guishan Island mountain + sea reflection + 2 birds
    const cxZ=-0.35,cyY=1.22,rad=0.72;
    disc3(xD1,cyY,cxZ,rad,rad,hi?32:14,'coachWhite','x',s);
    add([[xD2,cyY-0.02,cxZ-0.56],[xD2,cyY+0.13,cxZ-0.24],[xD2,cyY+0.30,cxZ+0.06],[xD2,cyY+0.09,cxZ+0.36],[xD2,cyY-0.02,cxZ+0.56]],'kamGreen',[s,0,0]);
    add([[xD2,cyY-0.04,cxZ-0.56],[xD2,cyY-0.23,cxZ-0.20],[xD2,cyY-0.26,cxZ+0.16],[xD2,cyY-0.04,cxZ+0.56]],'coachDeep',[s,0,0]);
    for(const [bz,by,bs] of [[cxZ+0.12,cyY+0.43,0.14],[cxZ+0.34,cyY+0.27,0.09]]){
     add([[xD2,by,bz],[xD2,by+bs*0.65,bz-bs],[xD2,by+bs*0.2,bz],[xD2,by+bs*0.72,bz+bs]],'coachDeep',[s,0,0]);
    }
    // Red/green indigenous triangle strip + golden KAMALAN badge bar
    for(let k=0;k<8;k++){
     const z0=r+1.30+k*0.36;
     add([[xD1,1.16,z0],[xD1,1.16,z0+0.28],[xD1,1.34,z0+0.14]],k%2===0?'kamRed':'kamGreen',[s,0,0]);
    }
    quad([xD1,1.42,r+1.32],[xD1,1.42,r+3.22],[xD1,1.59,r+3.22],[xD1,1.59,r+1.32],'capGold',[s,0,0]);
   }else if(variant==='capital'){
    // Golden 5-point star + dark outline + smooth crescent arc
    const sz=0.58,sy=1.34,oR=0.56,iR=0.23;
    for(let k=0;k<5;k++){
     const a0=PI/2+k*2*PI/5,a1=a0+PI/5,a2=a0+2*PI/5;
     add([[xD1,sy,sz],[xD1,sy+(oR+0.03)*Math.sin(a0),sz+(oR+0.03)*Math.cos(a0)],[xD1,sy+(iR+0.02)*Math.sin(a1),sz+(iR+0.02)*Math.cos(a1)]],'black',[s,0,0]);
     add([[xD1,sy,sz],[xD1,sy+(iR+0.02)*Math.sin(a1),sz+(iR+0.02)*Math.cos(a1)],[xD1,sy+(oR+0.03)*Math.sin(a2),sz+(oR+0.03)*Math.cos(a2)]],'black',[s,0,0]);
     add([[xD2,sy,sz],[xD2,sy+oR*Math.sin(a0),sz+oR*Math.cos(a0)],[xD2,sy+iR*Math.sin(a1),sz+iR*Math.cos(a1)]],'capGold',[s,0,0]);
     add([[xD2,sy,sz],[xD2,sy+iR*Math.sin(a1),sz+iR*Math.cos(a1)],[xD2,sy+oR*Math.sin(a2),sz+oR*Math.cos(a2)]],'capGold',[s,0,0]);
    }
    for(let k=0;k<16;k++){
     const t0=k/16,t1=(k+1)/16,az0=mix(sz-0.25,sz-3.35,t0),az1=mix(sz-0.25,sz-3.35,t1);
     const ay0=1.42-0.50*Math.sin(PI*t0*0.86),ay1=1.42-0.50*Math.sin(PI*t1*0.86),w0=0.035+0.13*Math.sin(PI*t0),w1=0.035+0.13*Math.sin(PI*t1);
     quad([xD1,ay0,az0],[xD1,ay1,az1],[xD1,ay1+w1,az1],[xD1,ay0+w0,az0],'capGold',[s,0,0]);
    }
   }else{
    // Kuo-Kuang smooth sweeping magenta-purple + deep navy waves
    for(let k=0;k<20;k++){
     const t0=k/20,t1=(k+1)/20,z0=mix(f-1.85,r+1.25,t0),z1=mix(f-1.85,r+1.25,t1);
     const yLo0=1.10+0.34*Math.sin(t0*PI*1.35)+0.36*t0,yLo1=1.10+0.34*Math.sin(t1*PI*1.35)+0.36*t1;
     const yHi0=yLo0+0.12+0.32*Math.sin(PI*t0),yHi1=yLo1+0.12+0.32*Math.sin(PI*t1);
     quad([xD1,yLo0,z0],[xD1,yLo1,z1],[xD1,yHi1,z1],[xD1,yHi0,z0],'kuoPurple',[s,0,0]);
     if(k>=6){
      const yN0=yLo0-0.20*Math.sin(PI*(t0-0.28)),yN1=yLo1-0.20*Math.sin(PI*(t1-0.28));
      quad([xD2,yN0,z0],[xD2,yN1,z1],[xD2,yLo1,z1],[xD2,yLo0,z0],'kuoNavy',[s,0,0]);
     }
    }
   }
  }
 });

 // =========================================================================
 // 5. SCULPTED 3D FRONT FASCIA, BUMPERS, LAMPS, WIPERS, MIRRORS & REAR
 // =========================================================================
 group('coach-front-and-rear',()=>{
  // --- Wrap-around 3D Front Bumper (extruded forward with lower air intake) ---
  const bumpMat=variant==='kuokuang'?'crossSkid':variant==='kamalan'?'coachDeep':baseMat;
  const bY0=0.43,bY1=variant==='kuokuang'?0.76:0.70;
  grid((u,v0)=>fm(mix(-0.95,0.95,u),mix(bY0,bY1,v0),0.045*Math.sin(PI*v0)+0.025),hi?14:6,3,bumpMat,[0,0,1]);
  // Lower front air intake grille + tow eye covers
  grid((u,v0)=>fm(mix(-0.46,0.46,u),mix(0.47,0.58,v0),0.072),6,2,'grille',[0,0,1]);

  // --- Curved Windshields + LED Route Boards + 3D Wipers + Variant Headlamps ---
  if(variant==='kamalan'){
   // Upper curved windshield seated cleanly in the cutout
   grid((u,v0)=>fm(mix(-0.83,0.83,u),mix(2.38,H-0.23,v0),-0.006),hi?12:6,4,'glassSwift',[0,0,1]);
   // Protruding 3D sky-blue brow bar separating upper & lower windshields!
   grid((u,v0)=>fm(mix(-0.92,0.92,u),mix(2.12,2.38,v0),0.095*Math.sin(PI*v0)+0.03),hi?12:6,3,'coachSky',[0,0,1]);
   // Lower driver windshield seated inside black rubber frame (open to 3D dashboard/steering wheel)
   grid((u,v0)=>fm(mix(-0.82,0.82,u),mix(1.20,2.12,v0),-0.006),hi?10:5,3,'glass',[0,0,1]);
   // Recessed 3D headlamp buckets (dual projector + amber turn signal + fog)
   for(const s of [-1,1]){
    grid((u,v0)=>fm(s*mix(0.54,0.88,u),mix(0.72,0.94,v0),0.035),4,2,'lampHousing',[0,0,1]);
    const p1=fm(s*0.64,0.83,0.048),p2=fm(s*0.79,0.83,0.048);
    disc3(p1[0],p1[1],p1[2],0.065,0.065,12,'head','z',1);
    disc3(p2[0],p2[1],p2[2],0.055,0.055,12,'amberLamp','z',1);
   }
   // Brow-mounted 3D tubular mirror arms & sculpted mirror housings!
   tube([[-B*0.86,2.24,f-0.16],[-B-0.18,2.24,f+0.12],[-B-0.20,2.10,f+0.34]],0.026,8,'coachSky');
   box(-B-0.26,-B-0.12,1.72,2.12,f+0.28,f+0.40,'black');
   tube([[B*0.86,2.24,f-0.16],[B+0.16,2.20,f+0.08],[B+0.18,2.06,f+0.24]],0.024,8,'black');
   box(B+0.10,B+0.24,1.72,2.08,f+0.18,f+0.30,'black');
  }else if(variant==='capital'){
   // Large sweeping single curved windshield + top LED route display + sun-visor
   grid((u,v0)=>fm(mix(-0.86,0.86,u),mix(1.18,H-0.18,v0),0.014),hi?14:6,6,'glassSwift',[0,0,1]);
   grid((u,v0)=>fm(mix(-0.70,0.70,u),mix(H-0.52,H-0.22,v0),0.022),8,2,'black',[0,0,1]);
   grid((u,v0)=>fm(mix(-0.56,0.56,u),mix(H-0.46,H-0.28,v0),0.028),6,2,'ledRed',[0,0,1]);
   // Signature smiling chrome V-bar + upswept 3D eagle-eye headlamps + lower fog bezels
   grid((u,v0)=>{
    const uu=mix(-0.50,0.50,u),yBase=0.72+0.06*uu*uu;
    return fm(uu,yBase+v0*0.075,0.045);
   },10,2,'chrome',[0,0,1]);
   for(const s of [-1,1]){
    grid((u,v0)=>{
     const uu=s*mix(0.46,0.92,u),yLo=mix(0.73,0.84,u),yHi=mix(0.84,0.99,u);
     return fm(uu,mix(yLo,yHi,v0),0.042);
    },5,2,'lampHousing',[0,0,1]);
    grid((u,v0)=>{
     const uu=s*mix(0.49,0.89,u),yLo=mix(0.75,0.85,u),yHi=mix(0.82,0.96,u);
     return fm(uu,mix(yLo,yHi,v0),0.052);
    },5,2,'head',[0,0,1]);
    // Recessed round fog lamp in bumper
    const fp=fm(s*0.72,0.56,0.075);
    disc3(fp[0],fp[1],fp[2],0.062,0.055,12,'black','z',1);
    disc3(fp[0],fp[1],fp[2]+0.008,0.040,0.036,12,'head','z',1);
    // Rabbit-ear dual-tube black mirrors
    tube([[s*B*0.84,2.52,f-0.22],[s*(B+0.18),2.56,f+0.08],[s*(B+0.20),2.42,f+0.28]],0.025,8,'black');
    box(s<0?-B-0.26:B+0.12,s<0?-B-0.12:B+0.26,2.04,2.44,f+0.20,f+0.34,'black');
   }
  }else{
   // Kuo-Kuang: upright curved windshield + top LED board + twin round projector headlamps in silver bezel
   grid((u,v0)=>fm(mix(-0.86,0.86,u),mix(1.24,H-0.18,v0),0.014),hi?12:6,5,'glassSwift',[0,0,1]);
   grid((u,v0)=>fm(mix(-0.72,0.72,u),mix(H-0.50,H-0.22,v0),0.022),8,2,'black',[0,0,1]);
   grid((u,v0)=>fm(mix(-0.58,0.58,u),mix(H-0.44,H-0.28,v0),0.028),6,2,'ledRed',[0,0,1]);
   for(const s of [-1,1]){
    grid((u,v0)=>fm(s*mix(0.48,0.90,u),mix(0.82,1.06,v0),0.034),5,2,'crossSkid',[0,0,1]);
    for(const [lu,ly,rad,mat] of [[0.60,0.93,0.064,'head'],[0.76,0.95,0.064,'head'],[0.86,0.96,0.036,'amberLamp']]){
     const lp=fm(s*lu,ly,0.044);
     disc3(lp[0],lp[1],lp[2],rad*1.18,rad*1.18,14,'lampHousing','z',1);
     disc3(lp[0],lp[1],lp[2]+0.008,rad,rad,14,mat,'z',1);
    }
    // White & purple rabbit-ear mirrors
    tube([[s*B*0.84,2.50,f-0.15],[s*(B+0.16),2.54,f+0.10],[s*(B+0.18),2.40,f+0.26]],0.024,8,'paintHi');
    box(s<0?-B-0.24:B+0.10,s<0?-B-0.10:B+0.24,2.06,2.42,f+0.18,f+0.30,'paintHi','kuoPurple');
   }
  }

  // True 3D Dual Windshield Wiper Arms + Blades
  for(const s of [-1,1]){
   const w0=fm(s*0.42,1.22,0.028),w1=fm(s*0.08,1.54,0.028),w2=fm(s*0.58,1.58,0.026);
   tube([w0,w1],0.012,6,'black');
   tube([fm(s*0.02,1.42,0.026),w2],0.014,6,'black');
  }

  // Front & Rear License Plates with 3D Frames
  const pf=fm(0,0.61,0.072),pr=rm(0,0.64,0.045);
  box(pf[0]-0.26,pf[0]+0.26,pf[1]-0.075,pf[1]+0.075,pf[2]-0.01,pf[2]+0.01,'plateFrame');
  quad([pf[0]-0.24,pf[1]-0.06,pf[2]+0.012],[pf[0]+0.24,pf[1]-0.06,pf[2]+0.012],[pf[0]+0.24,pf[1]+0.06,pf[2]+0.012],[pf[0]-0.24,pf[1]+0.06,pf[2]+0.012],'plate',[0,0,1]);

  // --- Sculpted 3D Rear Fascia: Curved Window, Engine Hatch, 3D Multi-Element Tail Lamps, Bumper & Exhaust ---
  grid((u,v0)=>rm(mix(-0.94,0.94,u),mix(0.43,0.72,v0),0.04*Math.sin(PI*v0)+0.02),hi?12:6,3,bumpMat,[0,0,-1]);
  grid((u,v0)=>rm(mix(-0.76,0.76,u),mix(1.92,H-0.28,v0),0.014),hi?10:5,3,'glass',[0,0,-1]);
  // Engine hatch 3D outline & chrome handle
  grid((u,v0)=>rm(mix(-0.62,0.62,u),mix(0.76,1.62,v0),0.012),6,2,'seam',[0,0,-1]);
  grid((u,v0)=>rm(mix(-0.60,0.60,u),mix(0.78,1.60,v0),0.016),6,2,baseMat,[0,0,-1]);
  box(-0.12,0.12,0.82,0.86,r-0.025,r+0.02,'chrome');
  // Rear plate
  box(pr[0]-0.26,pr[0]+0.26,pr[1]-0.075,pr[1]+0.075,pr[2]-0.01,pr[2]+0.01,'plateFrame');
  quad([pr[0]-0.24,pr[1]-0.06,pr[2]-0.012],[pr[0]+0.24,pr[1]-0.06,pr[2]-0.012],[pr[0]+0.24,pr[1]+0.06,pr[2]-0.012],[pr[0]-0.24,pr[1]+0.06,pr[2]-0.012],'plate',[0,0,-1]);
  // Multi-element 3D vertical/stacked tail lamps + reflectors
  for(const s of [-1,1]){
   grid((u,v0)=>rm(s*mix(0.66,0.91,u),mix(0.78,1.32,v0),0.026),3,2,'lampHousing',[0,0,-1]);
   grid((u,v0)=>rm(s*mix(0.69,0.88,u),mix(1.06,1.28,v0),0.036),3,1,'tail',[0,0,-1]);
   grid((u,v0)=>rm(s*mix(0.69,0.88,u),mix(0.92,1.04,v0),0.036),3,1,'amberLamp',[0,0,-1]);
   grid((u,v0)=>rm(s*mix(0.69,0.88,u),mix(0.81,0.90,v0),0.036),3,1,'reverse',[0,0,-1]);
   grid((u,v0)=>rm(s*mix(0.68,0.88,u),mix(0.50,0.56,v0),0.056),2,1,'reflector',[0,0,-1]);
  }
  // Dual tubular chrome exhaust outlets under rear left bumper
  for(const ex of [-0.66,-0.52]){
   tube([[ex,0.38,r+0.35],[ex,0.38,r-0.06]],0.042,10,'chrome');
   disc3(ex,0.38,r-0.062,0.032,0.032,10,'black','z',-1);
  }
 });

 // =========================================================================
 // 6. REALISTIC COMMERCIAL BUS WHEELS (CONVEX FRONT STEER HUB vs DEEP-DISH REAR DRIVE HUB)
 // =========================================================================
 group('coach-wheels',()=>{
  const n=hi?36:14,w=0.29;
  for(const [ai,z] of axles.entries())for(const s of [-1,1]){
   const isFront=ai===1,x=s*(B-0.19);
   // Tire carcass (smooth rounded sidewall profile)
   const prof=[[-0.50,0.62],[-0.52,0.78],[-0.48,0.93],[-0.34,1.00],[0.34,1.00],[0.48,0.93],[0.52,0.78],[0.50,0.62]];
   const rings=prof.map(([off,k])=>Array.from({length:n},(_,j)=>{
    const t=j*2*PI/n;return [x+s*off*w,cy+Math.cos(t)*R*k,z+Math.sin(t)*R*k];
   }));
   for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){
    quad(rings[k][j],rings[k][(j+1)%n],rings[k+1][(j+1)%n],rings[k+1][j],k===3?'tread':'rubber');
   }
   // Rim dish: front steer wheel is convex outwards; rear drive wheel is deep-dish concave!
   const rimProf=isFront
    ?[[0.50,0.62],[0.52,0.54],[0.58,0.30],[0.62,0.18],[0.62,0.0]]
    :[[0.50,0.62],[0.45,0.56],[0.18,0.46],[0.18,0.22],[0.46,0.17],[0.48,0.0]];
   const rRings=rimProf.map(([off,k])=>Array.from({length:n},(_,j)=>{
    const t=j*2*PI/n;return [x+s*off*w,cy+Math.cos(t)*R*k,z+Math.sin(t)*R*k];
   }));
   const rimMat=variant==='kuokuang'?'chrome':'rim';
   for(let k=0;k<rRings.length-1;k++)for(let j=0;j<n;j++){
    quad(rRings[k][j],rRings[k][(j+1)%n],rRings[k+1][(j+1)%n],rRings[k+1][j],k===2&&!isFront?'rimDark':rimMat);
   }
   // 10 cooling ventilation holes + 10 3D chrome lug nuts around the hub!
   const lugX=x+s*(isFront?0.57:0.20)*w,holeX=x+s*(isFront?0.54:0.32)*w;
   for(let k=0;k<10;k++){
    const a=2*PI*k/10;
    disc3(holeX,cy+Math.cos(a)*R*0.44,z+Math.sin(a)*R*0.44,0.036,0.036,8,'black','x',s);
    const ly=cy+Math.cos(a)*R*0.24,lz=z+Math.sin(a)*R*0.24;
    box(lugX-0.012,lugX+0.012,ly-0.015,ly+0.015,lz-0.015,lz+0.015,'chrome');
   }
  }
 });

 return {faces:b.faces,bt:H*0.58,R,plateFront:0.61,plateRear:0.64};
}
