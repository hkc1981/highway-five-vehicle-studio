// Dedicated original Taiwan National Highway Police Bureau "紅斑馬" Patrol Car — Candidate R1.
// Base vehicle: BMW 520i Sedan (G60, 8th Generation, 2024–present, Non-M Sport Police Spec).
// Authored in metres from BMW official G60 specs & licensed Wikimedia Commons references:
//   L = 5.060, W = 1.900 (2.156 incl. mirrors), H = 1.515 (roof), WB = 2.995, FO = 0.945, RO = 1.120,
//   Track F/R = 1.623 / 1.616, Ground clearance = 0.154, Tires = 225/55 R18 (R = 0.348, w = 0.225).
// Livery matched to real NHPB "紅斑馬" photos (Wikimedia Commons CC BY 2.0 / CC BY-SA 2.0 / 4.0):
//   - Alpine White base body with signal crimson red diagonal zebra chevrons on hood (V pointing forward),
//     front fenders (sloping upper-front to lower-rear), trunk decklid + rear upper trunk face (inverted V),
//     and rear quarter panels (sloping upper-front to lower-rear).
//   - Clean white doors with gold ROC Police pigeon emblem + dark navy sun crest on front doors,
//     stencil unit number "981" on rear doors (Highway 5 / 9th Brigade) and large red "981" on roof.
//   - Aerodynamic roof LED lightbar: driver-left (+X) RED, passenger-right (-X) BLUE, center silver/white
//     strobe & takedown pod, rear amber directional warning LEDs, shark-fin + police radio whip antenna.
//   - Non-M Sport G60 exterior: octagonal twin kidney grille with chrome surround & 7 vertical slats,
//     swept headlights with twin angled LED DRL blades, clean trapezoidal lower intake with center blade &
//     narrow vertical corner air curtains, flush door handles, G60 C-pillar Hofmeister kink badge plate,
//     ultra-slim twin-bar horizontal LED taillights, clean rear valance with NO visible exhaust tips,
//     and 18" non-M Sport 5 twin-spoke alloy wheels.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-p[j])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[j]-b[j])/Math.max(1e-6,q[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}

// Sutherland-Hodgman 2D polygon clip against half-plane: a*p[0] + b*p[1] >= c
function clipHalf(poly,a,b,c){
 if(!poly.length)return [];
 const out=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length];
  const dp=a*p[0]+b*p[1]-c,dq=a*q[0]+b*q[1]-c;
  const ip=dp>=-1e-9,iq=dq>=-1e-9;
  if(ip)out.push(p);
  if(ip!==iq){const t=dp/(dp-dq);out.push([mix(p[0],q[0],t),mix(p[1],q[1],t)]);}
 }
 return out;
}
function clipBand(poly,a,b,lo,hi){
 return clipHalf(clipHalf(poly,a,b,lo),-a,-b,-hi);
}
// Subdivide a 2D polygon into triangles/quads mapped onto a 3D surface for smooth curvature hugging.
function fanPoly(fn,pts,mat,o,sub,add,dir){
 if(pts.length<3)return;
 const c=pts.reduce((acc,p)=>[acc[0]+p[0]/pts.length,acc[1]+p[1]/pts.length],[0,0]);
 if(sub<=1){add(pts.map(p=>fn(p[0],p[1],o)),mat,dir);return;}
 for(let k=0;k<pts.length;k++){
  const a=pts[k],z=pts[(k+1)%pts.length];
  const p=(i,j)=>fn(c[0]+(a[0]-c[0])*i/sub+(z[0]-c[0])*j/sub,c[1]+(a[1]-c[1])*i/sub+(z[1]-c[1])*j/sub,o);
  for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){
   add([p(i,j),p(i+1,j),p(i,j+1)],mat,dir);
   if(i+j<sub-1)add([p(i+1,j),p(i+1,j+1),p(i,j+1)],mat,dir);
  }
 }
}

// Clean 7-segment stencil digit strokes in local (0..1, 0..1) box -> list of [x0,y0,x1,y1] quads
const DIGIT_SEGS={
 '9':[[0.08,0.84,0.92,1.00],[0.08,0.44,0.92,0.60],[0.08,0.00,0.92,0.16],[0.04,0.46,0.28,0.98],[0.72,0.02,0.96,0.98]],
 '8':[[0.08,0.84,0.92,1.00],[0.08,0.43,0.92,0.57],[0.08,0.00,0.92,0.16],[0.04,0.54,0.28,0.98],[0.72,0.54,0.96,0.98],[0.04,0.02,0.28,0.46],[0.72,0.02,0.96,0.46]],
 '1':[[0.46,0.00,0.74,1.00],[0.24,0.76,0.52,0.96],[0.26,0.00,0.90,0.15]]
};

export function highwayPoliceBmw5R1(v,origDesign,detail,b){
 const d=origDesign;
 const hi=!!detail,ultra=detail==='ultra';
 const L=d.length,B=d.width/2,R=d.tire,F=L/2-d.frontOverhang,axles=[F-d.wheelbase,F];
 const bottom=0.165,archR=R+0.042,cyWheel=R+0.005;
 const nx=ultra?56:hi?22:8,ny=ultra?32:hi?12:5,nt=ultra?120:hi?38:12,ns=ultra?36:hi?10:4;
 const gn=ultra?84:hi?36:10,gw=ultra?40:hi?14:5,gh=ultra?22:hi?10:3;

 let part='',fascia=null;
 const group=(name,fn,end=null)=>{part=name;fascia=end;fn();fascia=null;};
 const add=(p,m,dir=null)=>{
  if(dir&&p.length>=3){
   const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);
   if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p=[...p].reverse();
  }
  const n=b.faces.length;b.add(p,m,true);if(b.faces.length>n){const f=b.faces.at(-1);f.part=part;if(fascia)f.fascia=fascia;}
 };
 const grid=(fn,nu,nv,m,dir)=>{
  let prev;for(let j=0;j<=nv;j++){
   const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));
   if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],m,dir);
   prev=row;
  }
 };
 const poly=(fn,pts,mat,o,sub=hi?2:1,dir=null)=>fanPoly(fn,pts,mat,o,hi?sub:1,add,dir);
 const strip=(fn,pts,w,m,o,dir=null)=>{
  for(let k=1;k<pts.length;k++){
   const a=pts[k-1],c=pts[k],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,x=-dy/l*w/2,y=dx/l*w/2;
   const n=Math.max(1,Math.ceil(l*(hi?14:5)));let prev;
   for(let j=0;j<=n;j++){
    const t=j/n,p=mix(a[0],c[0],t),q=mix(a[1],c[1],t);
    const row=[fn(p+x,q+y,o),fn(p-x,q-y,o)];
    if(prev)add([prev[0],row[0],row[1],prev[1]],m,dir);
    prev=row;
   }
  }
 };
 const inset=(p,k)=>{const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);return p.map(q=>[mix(c[0],q[0],k),mix(c[1],q[1],k)]);};
 const ellipse=(x,y,rx,ry,n)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n)]);

 // ---- G60 520i Surface Parameterizations ----
 const skin=(front,u,y,o=0)=>{
  const [w,z,r]=interp(front?d.nose:d.rear,y),s=front?1:-1;
  return [u*w,y,z-s*r*Math.abs(u)**3.1+s*o];
 };
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o);
 const body=t=>interp(d.body,clamp(t,0,1)),belt=t=>body(t)[0];
 const side=(s,t,y,o=0)=>{
  t=clamp(t,0,1);
  const [h,w]=body(t),a=clamp((y-bottom)/(h-bottom),0,1);
  const r=rm(1,mix(bottom,0.968,a)),f=fm(1,mix(0.165,0.788,a)),fade=Math.sin(PI*t)**0.5;
  const edge=mix(r[0],f[0],t),delta=w-mix(0.822,0.838,t);
  // Taut modern G60 flank: subtle smooth surface, crisp upper shoulder edge & rising lower rocker crease
  const doorDip=-0.032*Math.exp(-(((t-0.48)/0.28)**2))*Math.exp(-(((a-0.40)/0.26)**2));
  const upperCrease=0.014*Math.exp(-(((a-0.84)/0.075)**2));
  const lowerCrease=0.011*Math.exp(-(((a-(0.18+0.09*(1-t)))/0.068)**2))*Math.exp(-(((t-0.48)/0.28)**2));
  const sill=-0.034*Math.exp(-(((a-0.06)/0.10)**2));
  const top=-0.028*Math.exp(-(((a-1)/0.10)**2));
  return [s*(Math.min(B,edge+delta+fade*(doorDip+upperCrease+lowerCrease+sill+top))+o),y,mix(r[2],f[2],t)];
 };
 const deck=(u,t,o=0)=>{
  t=clamp(t,0,1);u=clamp(u,-1,1);
  const [y,,c]=body(t),r=rm(u,0.968),f=fm(u,0.788),w=side(1,t,y)[0];
  // Authentic G60 bonnet sculpting: central subtle power-dome + twin V-creases to outer kidney shoulders
  const vPos=mix(0.56,0.22,clamp((t-0.71)/0.28,0,1));
  const vCrease=0.012*Math.exp(-(((Math.abs(u)-vPos)/0.09)**2))*Math.exp(-(((t-0.85)/0.13)**2))*Math.sin(PI*t)**0.25;
  const dome=0.010*Math.exp(-((u/0.30)**2))*Math.exp(-(((t-0.82)/0.15)**2));
  return [u*w,y+c*(1-u*u)+vCrease+dome+o,mix(r[2],f[2],t)];
 };
 const coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 const arch=t=>{
  const values=(y,i)=>Math.hypot(coord(t,y)-axles[i],y-cyWheel);
  const eligible=axles.map((_,i)=>i).filter(i=>values(cyWheel,i)<archR);
  if(!eligible.length)return bottom;
  let h=bottom;
  for(const i of eligible){
   let lo=cyWheel,hiY=belt(t)-0.012;
   for(let k=0;k<16;k++){const m=(lo+hiY)/2;if(values(m,i)<archR)lo=m;else hiY=m;}
   h=Math.max(h,(lo+hiY)/2);
  }
  return h;
 };

 // ---- 1. Alpine White Body Shell ----
 group('nhpb-body-shell',()=>{
  for(const front of [false,true])grid((u,t)=>skin(front,mix(-1,1,u),mix(front?0.165:bottom,front?0.788:0.968,t)),nx,ny,'nhpbWhite',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?40:hi?16:6;
   for(const z of axles)for(let k=0;k<=n;k++){const a=k*PI/n,y=cyWheel+archR*Math.sin(a);ts.add(tsFor(z+archR*Math.cos(a),y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){
    const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));
    if(prev)for(let k=0;k<ns;k++)add([prev[k],row[k],row[k+1],prev[k+1]],'nhpbWhite',[s,0,0]);
    prev=row;
   }
   for(const z of axles){
    // Inner dark wheelhouse arch liner + backing strictly clamped >= bottom (prevents minY < 0!)
    grid((u,t)=>{
     const a=u*PI,y=Math.max(bottom,cyWheel+archR*Math.sin(a)),zz=z+archR*Math.cos(a),p=side(s,tsFor(zz,y),y);
     return [s*mix(Math.abs(p[0])-0.17,Math.abs(p[0]),t),p[1],p[2]];
    },hi?28:10,1,'underbody',[s,0,0]);
    const backN=hi?24:10;
    const backPts=Array.from({length:backN+1},(_,k)=>{
     const a=k*PI/backN,y=Math.max(bottom,cyWheel+(archR-0.01)*Math.sin(a)),zz=z+(archR-0.01)*Math.cos(a);
     return [s*(Math.abs(side(s,tsFor(zz,y),y)[0])-0.17),y,zz];
    });
    add(backPts,'underbody',[s,0,0]);
    // Crisp sculpted fender lip flare
    grid((u,t)=>{
     const a=u*PI,r=archR+mix(0.002,0.032,t),y=Math.max(bottom,cyWheel+r*Math.sin(a));
     return side(s,tsFor(z+r*Math.cos(a),y),y,0.007+0.006*Math.sin(PI*t));
    },ultra?64:hi?28:10,hi?3:1,'nhpbWhite',[s,0,0]);
   }
   // Subtle gloss-black G60 lower rocker side sill between wheel arches
   grid((u,t)=>side(s,mix(0.300,0.734,u),mix(0.165,0.232,t),0.014+0.006*Math.sin(PI*t)),hi?20:8,hi?3:1,'c43Black',[s,0,0]);
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'nhpbWhite',[0,1,0]);
  // Underbody floor pan cleanly above ground
  b.box(-0.74,0.74,0.162,0.205,-2.18,2.18,'underbody');
 });

 // ---- 2. Iconic G60 Twin Kidney Grille (Non-M Sport Satin Chrome + Vertical Slats) ----
 group('nhpb-kidney-grille',()=>{
  const dir=[0,0,1];
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   // Wide sculptural G60 octagonal twin nostrils
   const outer=[
    [0.016,0.525],[0.092,0.472],[0.388,0.470],[0.526,0.556],[0.538,0.678],
    [0.468,0.768],[0.278,0.790],[0.092,0.778],[0.016,0.728]
   ];
   const inner=[
    [0.056,0.542],[0.118,0.498],[0.370,0.498],[0.484,0.568],[0.494,0.670],
    [0.432,0.742],[0.268,0.760],[0.116,0.750],[0.056,0.712]
   ];
   for(let k=0;k<outer.length;k++){
    const j=(k+1)%outer.length;
    add([m(...outer[k],0.014),m(...outer[j],0.014),m(...outer[j],0.054),m(...outer[k],0.054)],'chrome',dir);
    add([m(...outer[k],0.054),m(...outer[j],0.054),m(...inner[j],0.050),m(...inner[k],0.050)],'chrome',dir);
    add([m(...inner[k],0.050),m(...inner[j],0.050),m(...inner[j],0.026),m(...inner[k],0.026)],'c43Black',dir);
   }
   poly(m,inner,'black',0.026,3,dir);
   // 7 crisp vertical BMW G60 slats with chrome front edge
   for(let k=0;k<7;k++){
    const frac=k/6,u=mix(0.106,0.436,frac);
    const low=frac<0.16?mix(0.532,0.502,frac/0.16):frac>0.78?mix(0.502,0.560,(frac-0.78)/0.22):0.502;
    const top=frac<0.16?mix(0.718,0.748,frac/0.16):frac>0.78?mix(0.744,0.680,(frac-0.78)/0.22):0.754;
    strip(m,[[u,low],[u+0.004,top]],0.020,'c43Black',0.039,dir);
    strip(m,[[u,low+0.008],[u+0.004,top-0.008]],0.008,'c43Chrome',0.050,dir);
   }
   // Concealed front grille police LED strobe pod (left/+X = RED, right/-X = BLUE)
   poly(m,[[0.220,0.598],[0.352,0.598],[0.352,0.642],[0.220,0.642]],'c43Black',0.044,1,dir);
   poly(m,[[0.232,0.606],[0.340,0.606],[0.340,0.634],[0.232,0.634]],s===1?'nhpbRedGlow':'nhpbBlueGlow',0.052,1,dir);
  }
  // Satin-chrome center kidney bridge + lower gloss radar panel
  poly(fm,[[-0.032,0.532],[0.032,0.532],[0.028,0.722],[-0.028,0.722]],'chrome',0.054,1,dir);
  poly(fm,[[-0.068,0.510],[0.068,0.510],[0.068,0.625],[-0.068,0.625]],'c43Black',0.048,1,dir);
  // BMW nose roundel above kidney notch (white/blue/chrome)
  const rOut=ellipse(0,0.794,0.046,0.019,hi?20:8);
  poly(fm,rOut,'chrome',0.028,1,dir);
  poly(fm,inset(rOut,0.80),'black',0.033,1,dir);
  poly(fm,inset(rOut,0.54),'nhpbBlue',0.037,1,dir);
  poly(fm,[[0,0.794],[0.022,0.794],[0.016,0.802],[0,0.804]],'nhpbWhite',0.040,1,dir);
  poly(fm,[[0,0.794],[-0.022,0.794],[-0.016,0.786],[0,0.784]],'nhpbWhite',0.040,1,dir);
 },'front');

 // ---- 3. Non-M Sport G60 Front Bumper Apron (Clean Trapezoidal Intake + Narrow Vertical Air Curtains) ----
 group('nhpb-front-apron',()=>{
  const dir=[0,0,1];
  // Wide non-M Sport lower satin-black intake trapezoid
  const intake=[[-0.78,0.200],[0.78,0.200],[0.64,0.312],[-0.64,0.312]];
  poly(fm,intake,'c43Black',0.022,3,dir);
  poly(fm,inset(intake,0.94),'grille',0.034,2,dir);
  for(const y of [0.242,0.280])strip(fm,[[-0.60,y],[0.60,y]],0.009,'c43Fin',0.042,dir);
  // Signature crisp white/silver center lower blade across bottom chin (seen in g60_white_10.jpg!)
  poly(fm,[[-0.64,0.184],[0.64,0.184],[0.55,0.214],[-0.55,0.214]],'nhpbWhite',0.042,2,dir);
  // Lower outer gloss-black edge corners
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   poly(m,[[0.64,0.184],[0.94,0.212],[0.88,0.236],[0.62,0.208]],'c43Black',0.034,1,dir);
   // Signature tall, narrow vertical air-curtain slits (Non-M Sport G60!)
   poly(m,[[0.865,0.295],[0.905,0.298],[0.892,0.478],[0.855,0.472]],'c43Black',0.028,2,dir);
   poly(m,[[0.873,0.312],[0.897,0.315],[0.886,0.460],[0.864,0.456]],'grille',0.038,1,dir);
  }
 },'front');

 // ---- 4. G60 Sleek Angular LED Headlights with Twin Angled Arrow DRL Blades ----
 group('nhpb-g60-headlights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1];
   const p=[[0.552,0.630],[0.76,0.624],[0.928,0.650],[0.990,0.735],[0.946,0.768],[0.755,0.744],[0.558,0.720]];
   poly(m,p,'lampHousing',0.022,3,dir);
   poly(m,inset(p,0.92),'c43Lens',0.036,3,dir);
   // Twin recessed projector modules
   for(const [x,y,rx,ry] of [[0.692,0.678,0.044,0.024],[0.842,0.694,0.046,0.025]]){
    const lens=ellipse(x,y,rx,ry,hi?14:7);
    poly(m,lens,'lensSilver',0.048,1,dir);
    poly(m,inset(lens,0.58),'head',0.056,1,dir);
   }
   // Iconic G60 twin almost-vertical angled arrow LED DRL blades
   strip(m,[[0.615,0.638],[0.602,0.718],[0.648,0.726]],0.011,'ledWhite',0.058,dir);
   strip(m,[[0.778,0.644],[0.762,0.732],[0.808,0.740]],0.011,'ledWhite',0.058,dir);
   // Subtle wrap-around corner lens on fender
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0.930,0.775],[0.968,0.760],[0.996,0.736],[1.000,0.680],[0.966,0.674],[0.935,0.722]],'c43Lens',0.010,2,[s,0,0]);
   strip(sm,[[0.942,0.748],[0.972,0.734],[0.995,0.712]],0.008,'amberLamp',0.017,[s,0,0]);
  }
 },'front');

 // ---- 5. G60 Greenhouse, Flush C-Pillar Hofmeister Kink, Glass & Shark-Fin ----
 const cmin=d.cabin[0][0],cmax=d.cabin.at(-1)[0],cs=z=>interp(d.cabin,z);
 const roof=(u,z,o=0)=>{u=clamp(u,-1,1);const [y,,w]=cs(z),fade=clamp((z-cmin)/0.30,0,1)*clamp((cmax-z)/0.28,0,1);return [u*w,y-0.048*fade*u*u+o,z];};
 const base=z=>{const p=cs(z),t=clamp((z+2.426)/4.808,0,1),q=deck(clamp(p[1]/Math.max(0.1,side(1,t,belt(t))[0]),0,1),t);return Math.min(q[1]-0.010,roof(1,z)[1]-0.006);};
 const win=(s,z,a,o=0)=>{a=clamp(a,0,1);const [,bw,rw]=cs(z),r=roof(s,z),y=base(z);return [s*(mix(bw,rw,a)+0.014*Math.sin(PI*a)+o),mix(y,r[1],a),z];};

 group('nhpb-greenhouse',()=>{
  // White painted roof + glass front/rear windshields (NO panoramic black roof on standard police 520i!)
  grid((u,t)=>roof(mix(-1,1,u),mix(cmin,cmax,t)),gw,gn,'nhpbWhite',[0,1,0]);
  const screen=(za,zb,w0,w1,m)=>{
   grid((u,t)=>{const z=mix(za,zb,t),f=mix(w0,w1,t);return roof(mix(-f,f,u),z,0.008);},gw,Math.max(8,Math.round(gn*(zb-za)/(cmax-cmin))),m,[0,1,0]);
  };
  screen(-1.74,-0.96,0.93,0.82,'glassSwift');
  screen(0.32,1.02,0.83,0.93,'glassSwift');
  // Subtle rear high-mount brake strip inside top rear glass
  strip(roof,[[-0.46,-1.68],[0.46,-1.68]],0.009,'ledRed',0.017,[0,1,-1]);
  // Rear-deck internal police red/blue warning bar behind rear glass (seen in NHPB highway sedans)
  strip(roof,[[-0.44,-1.06],[-0.06,-1.06]],0.016,'nhpbRedGlow',0.017,[0,1,-1]);
  strip(roof,[[0.06,-1.06],[0.44,-1.06]],0.016,'nhpbBlueGlow',0.017,[0,1,-1]);
  // Windshield wipers
  for(const s of [-1,1])strip(roof,[[s*0.08,0.95],[s*0.50,0.94],[s*0.84,0.91]],0.009,'black',0.017,[0,1,0]);

  for(const s of [-1,1]){
   const dir=[s,0,0];
   // Continuous Alpine White painted side greenhouse pillars & wide G60 C-pillar
   grid((u,t)=>win(s,mix(cmin,cmax,t),u),gh,gn,'nhpbWhite',dir);
   // Front door glass
   const frontPane=(zlo,zhi,tlo,thi,o,mat)=>{
    grid((u,t)=>{const a=mix(0.08,0.91,t),l=mix(zlo,tlo,t),r=mix(zhi,thi,t);return win(s,mix(l,r,u),a,o);},Math.max(12,Math.floor(gn*0.5)),gh,mat,dir);
   };
   frontPane(0.04,0.92,0.04,0.46,0.010,'c43Black');
   frontPane(0.07,0.87,0.07,0.44,0.015,'glassSwift');
   // Rear door + signature G60 thick Hofmeister kink badge plate!
   const rearPane=(o,mat,pad=0)=>{
    grid((u,t)=>{
     const a=mix(0.08+pad,0.91-pad,t);
     const kink=t<0.28?mix(-1.38+pad*0.4,-1.22+pad*0.4,t/0.28):mix(-1.22+pad*0.4,-0.98+pad*0.4,(t-0.28)/0.72);
     const rEdge=-0.02-pad*0.35;
     return win(s,mix(kink,rEdge,u),a,o);
    },Math.max(14,Math.floor(gn*0.55)),gh,mat,dir);
   };
   rearPane(0.010,'c43Black',0);
   rearPane(0.015,'glassSwift',0.032);
   // Signature G60 C-pillar Hofmeister kink black badge panel (where the embossed "5" sits)
   poly((z,a,o)=>win(s,z,a,o),[[-1.41,0.080],[-1.23,0.080],[-1.15,0.44],[-1.28,0.52],[-1.44,0.19]],'c43Black',0.018,2,dir);
   strip((z,a,o)=>win(s,z,a,o),[[-1.30,0.20],[-1.24,0.34],[-1.30,0.42]],0.008,'c43Chrome',0.024,dir);
   // Satin-black / chrome surround trim + B-pillar + rear quarter divider
   strip((z,a,o)=>win(s,z,a,o),[[-1.40,0.085],[-0.02,0.085],[0.92,0.085]],0.015,'c43Black',0.021,dir);
   strip((z,a,o)=>win(s,z,a,o),[[-0.98,0.91],[-0.02,0.91],[0.46,0.91],[0.92,0.085]],0.013,'c43Black',0.021,dir);
   strip((z,a,o)=>win(s,z,a,o),[[0.01,0.08],[0.01,0.92]],0.052,'c43Black',0.023,dir);
   strip((z,a,o)=>win(s,z,a,o),[[-0.86,0.085],[-0.82,0.89]],0.015,'c43Black',0.021,dir);
  }

  // BMW roof shark-fin antenna seated flush behind roof markings
  const fy0=roof(0,-0.88)[1]-0.008,fy1=roof(0,-0.71)[1]-0.008;
  const fBase=[[-0.016,fy0,-0.88],[0.016,fy0,-0.88],[0.010,fy1,-0.71],[-0.010,fy1,-0.71]];
  const fTop=[[-0.004,fy0+0.048,-0.87],[0.004,fy0+0.048,-0.87],[0.002,fy1+0.012,-0.73],[-0.002,fy1+0.012,-0.73]];
  for(let k=0;k<4;k++){const j=(k+1)%4;add([fBase[k],fBase[j],fTop[j],fTop[k]],'nhpbWhite');}
  add(fTop,'nhpbWhite',[0,1,0]);

  // Slim police radio whip antenna seated flush off to driver-left of shark-fin (clears roof 981!)
  const ax=0.28,az=-0.79,ay=roof(ax/0.72,az)[1]-0.006;
  b.box(ax-0.015,ax+0.015,ay,ay+0.024,az-0.015,az+0.015,'c43Black');
  b.box(ax-0.0035,ax+0.0035,ay+0.020,ay+0.340,az-0.0035,az+0.0035,'c43Black');
 });

 // ---- 6. G60 Rear Fascia: Ultra-Slim Twin-Bar Horizontal LED Taillights + Non-M Sport Bumper ----
 group('nhpb-g60-taillights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1];
   // Sleek narrow G60 horizontal taillight cluster wrapping slightly onto rear quarter
   const p=[[0.24,0.790],[0.955,0.796],[0.980,0.874],[0.56,0.884],[0.24,0.866]];
   poly(m,p,'lampHousing',0.020,3,dir);
   poly(m,inset(p,0.93),'c43Lens',0.032,3,dir);
   // Signature twin parallel glowing red horizontal LED strips separated by thin dark/chrome bar!
   strip(m,[[0.265,0.816],[0.942,0.822]],0.014,'ledRed',0.044,dir);
   strip(m,[[0.290,0.838],[0.948,0.844]],0.007,'chrome',0.048,dir);
   strip(m,[[0.265,0.858],[0.945,0.864]],0.013,'ledRed',0.044,dir);
   // Inner reverse slit
   poly(m,[[0.30,0.832],[0.48,0.834],[0.48,0.846],[0.30,0.844]],'reverse',0.050,1,dir);
   // Subtle wrap-around corner blade on rear quarter panel
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0.000,0.798],[0.072,0.816],[0.095,0.878],[0.012,0.882],[0.000,0.866]],'c43Lens',0.010,2,[s,0,0]);
   strip(sm,[[0.002,0.824],[0.076,0.840]],0.012,'ledRed',0.019,[s,0,0]);
   strip(sm,[[0.002,0.856],[0.080,0.868]],0.011,'ledRed',0.019,[s,0,0]);
  }
 },'rear');

 group('nhpb-rear-bumper-and-plates',()=>{
  const dir=[0,0,-1];
  // Clean Non-M Sport G60 gloss-black lower rear valance strip (NO visible exhaust tips!)
  const valance=[[-0.90,0.195],[0.90,0.195],[0.86,0.292],[-0.86,0.292]];
  poly(rm,valance,'c43Black',0.022,3,dir);
  // Subtle satin-silver accent strip spanning the bottom valance center
  strip(rm,[[-0.64,0.214],[0.64,0.214]],0.018,'c43Chrome',0.036,dir);
  // Outer slim horizontal red bumper reflectors
  for(const s of [-1,1])poly(rm,[[s*0.72,0.340],[s*0.90,0.352],[s*0.905,0.376],[s*0.725,0.364]],'reflector',0.026,1,dir);
  // Rear BMW roundel emblem centered above license plate pocket
  const bOut=ellipse(0,0.855,0.044,0.040,hi?20:8);
  poly(rm,bOut,'chrome',0.028,1,dir);
  poly(rm,inset(bOut,0.80),'black',0.033,1,dir);
  poly(rm,inset(bOut,0.54),'nhpbBlue',0.037,1,dir);
  poly(rm,[[0,0.855],[0.020,0.855],[0.014,0.870],[0,0.872]],'nhpbWhite',0.040,1,dir);
  poly(rm,[[0,0.855],[-0.020,0.855],[-0.014,0.840],[0,0.838]],'nhpbWhite',0.040,1,dir);
  // Crisp Taiwan license plates front & rear (3 + dash + 4 character rhythm)
  for(const front of [true,false]){
   const m=front?fm:rm,d0=[0,0,front?1:-1],y=front?0.365:0.630;
   poly(m,[[-0.255,y-0.068],[0.255,y-0.068],[0.255,y+0.068],[-0.255,y+0.068]],'plateFrame',0.048,1,d0);
   poly(m,[[-0.232,y-0.055],[0.232,y-0.055],[0.232,y+0.055],[-0.232,y+0.055]],'plate',0.058,1,d0);
   const xs=front?1:-1;
   for(const cx of [-0.168,-0.120,-0.072,0.022,0.068,0.114,0.160]){
    const x=xs*cx;
    poly(m,[[x-0.013,y-0.028],[x+0.013,y-0.028],[x+0.013,y+0.028],[x-0.013,y+0.028]],'c43Black',0.063,1,d0);
   }
   const dx0=xs*-0.036,dx1=xs*-0.010;
   poly(m,[[Math.min(dx0,dx1),y-0.006],[Math.max(dx0,dx1),y-0.006],[Math.max(dx0,dx1),y+0.006],[Math.min(dx0,dx1),y+0.006]],'c43Black',0.063,1,d0);
  }
 });

 // ---- 7. Authentic Taiwan NHPB "紅斑馬" Red & White Chevron Livery ----
 group('nhpb-red-zebra-livery',()=>{
  // 7a. Front Hood Forward-Pointing V Chevrons (apex points forward toward kidney grille!)
  const hoodZ0=1.08,hoodZ1=2.36,hoodW=0.87;
  const hoodSlope=0.86; // crisp forward chevron angle (~41 deg)
  const pitch=0.255,stripeW=0.125;
  const mapHood=(x,z,o)=>{
   const t=clamp((z-(-2.426))/(2.382-(-2.426)),0.715,0.994);
   const w=Math.max(0.2,side(1,t,belt(t))[0]);
   const u=clamp(x/w,-0.985,0.985);
   return deck(u,t,o);
  };
  for(const s of [-1,1]){
   const halfRect=s===1?[[0,hoodZ0],[hoodW,hoodZ0],[hoodW,hoodZ1],[0,hoodZ1]]:[[-hoodW,hoodZ0],[0,hoodZ0],[0,hoodZ1],[-hoodW,hoodZ1]];
   for(let c=0.90;c<=2.75;c+=pitch){
    const clipped=clipBand(halfRect,s*hoodSlope,1,c,c+stripeW);
    if(clipped.length>=3)fanPoly(mapHood,clipped,'nhpbRed',0.007,hi?4:2,add,[0,1,0]);
   }
  }

  // 7b. Front Fenders diagonal stripes (matching nhpb_e90_front34.jpg — clean white front bumper!)
  const fZone=[[1.10,0.22],[2.28,0.22],[2.28,0.97],[1.10,0.97]];
  for(const s of [-1,1]){
   const mapF=(z,y,o)=>{
    const t=tsFor(z,y);
    const yc=clamp(y,arch(t)+0.008,belt(t)+0.002);
    return side(s,t,yc,o);
   };
   for(let c=0.65;c<=2.45;c+=0.265){
    let clipped=clipBand(fZone,1,-0.62,c,c+0.128);
    // Keep strictly ahead of front door seam AND behind front bumper-to-fender seam (white bumper!)
    clipped=clipHalf(clipped,1,0,1.115);
    clipped=clipHalf(clipped,-1,0.22,-2.01);
    if(clipped.length<3)continue;
    const zMin=Math.min(...clipped.map(p=>p[0])),zMax=Math.max(...clipped.map(p=>p[0]));
    const steps=hi?14:6;
    for(let k=0;k<steps;k++){
     const za=mix(zMin,zMax,k/steps),zb=mix(zMin,zMax,(k+1)/steps);
     let sl=clipBand(clipped,1,0,za,zb);
     if(sl.length<3)continue;
     const zm=(za+zb)/2,tm=tsFor(zm,0.65),yBot=Math.max(bottom+0.025,arch(tm)+0.010),yTop=belt(tm)+0.002;
     if(yTop<=yBot+0.015)continue;
     const yCap=zm>2.12?Math.min(yTop,0.672):yTop;
     if(yCap<=yBot+0.015)continue;
     sl=clipBand(sl,0,1,yBot,yCap);
     if(sl.length>=3)fanPoly(mapF,sl,'nhpbRed',0.007,hi?2:1,add,[s,0,0]);
    }
   }
  }

  // 7c. Rear Trunk Decklid Forward-Pointing Chevrons (matching nhpb_model_c.jpg!)
  const trunkZ0=-2.41,trunkZ1=-1.84,trunkW=0.83;
  const mapTrunk=(x,z,o)=>{
   const t=clamp((z-(-2.426))/(2.382-(-2.426)),0.006,0.128);
   const w=Math.max(0.2,side(1,t,belt(t))[0]);
   const u=clamp(x/w,-0.985,0.985);
   return deck(u,t,o);
  };
  for(const s of [-1,1]){
   const halfRect=s===1?[[0,trunkZ0],[trunkW,trunkZ0],[trunkW,trunkZ1],[0,trunkZ1]]:[[-trunkW,trunkZ0],[0,trunkZ0],[0,trunkZ1],[-trunkW,trunkZ1]];
   for(let c=-2.48;c<=-1.45;c+=0.245){
    const clipped=clipBand(halfRect,s*0.76,1,c,c+0.120);
    if(clipped.length>=3)fanPoly(mapTrunk,clipped,'nhpbRed',0.007,hi?3:2,add,[0,1,0]);
   }
  }

  // 7d. Rear Trunk Vertical Face Inverted-V Chevrons (matching nhpb_baoshan_rear34.jpg!)
  const rZone=[[0.0,0.565],[0.94,0.565],[0.94,0.955],[0.0,0.955]];
  for(const s of [-1,1]){
   const mapR=(uAbs,y,o)=>rm(s*uAbs,y,o);
   for(let c=0.58;c<=1.56;c+=0.235){
    // y + 0.68*uAbs in [c, c+0.112] -> at center u=0, apex is UP; moving outward, stripes drop down!
    let clipped=clipBand(rZone,0.68,1,c,c+0.112);
    // Keep clear of taillights (y in [0.786, 0.892] for u >= 0.235) by splitting below/above
    const below=clipHalf(clipped,0,-1,-0.782);
    if(below.length>=3)fanPoly(mapR,below,'nhpbRed',0.009,hi?2:1,add,[0,0,-1]);
    const inner=clipHalf(clipBand(clipped,0,1,0.780,0.900),-1,0,-0.228);
    if(inner.length>=3)fanPoly(mapR,inner,'nhpbRed',0.009,hi?2:1,add,[0,0,-1]);
    const above=clipHalf(clipped,0,1,0.898);
    if(above.length>=3)fanPoly(mapR,above,'nhpbRed',0.009,hi?2:1,add,[0,0,-1]);
   }
  }

  // 7e. Rear Quarter Panels diagonal stripes (sloping upper-front -> lower-rear, matching E90 & F30 photos!)
  const qZone=[[-2.44,0.28],[-1.12,0.28],[-1.12,0.99],[-2.44,0.99]];
  for(const s of [-1,1]){
   const mapQ=(z,y,o)=>{
    const t=tsFor(z,y);
    const yc=clamp(y,arch(t)+0.008,belt(t)+0.002);
    return side(s,t,yc,o);
   };
   for(let c=-3.10;c<=-1.40;c+=0.260){
    let clipped=clipBand(qZone,1,-0.60,c,c+0.125);
    // Stay behind rear door seam (z <= -1.16)
    clipped=clipHalf(clipped,-1,0,1.16);
    if(clipped.length<3)continue;
    const zMin=Math.min(...clipped.map(p=>p[0])),zMax=Math.max(...clipped.map(p=>p[0]));
    const steps=hi?14:6;
    for(let k=0;k<steps;k++){
     const za=mix(zMin,zMax,k/steps),zb=mix(zMin,zMax,(k+1)/steps);
     let sl=clipBand(clipped,1,0,za,zb);
     if(sl.length<3)continue;
     const zm=(za+zb)/2,tm=tsFor(zm,0.70);
     // Behind rear axle keep lower stripe edge cleanly above rear bumper line (0.565m)
     const yBot=Math.max(zm<-1.55?0.565:bottom+0.04,arch(tm)+0.010);
     // Clear wrap-around taillight on far rear edge
     const yTop=zm<-2.04?Math.min(belt(tm)+0.002,0.794):belt(tm)+0.002;
     if(yTop<=yBot+0.015)continue;
     sl=clipBand(sl,0,1,yBot,yTop);
     if(sl.length>=3)fanPoly(mapQ,sl,'nhpbRed',0.007,hi?2:1,add,[s,0,0]);
    }
   }
  }
 });

 // ---- 8. Door Shut Lines, Flush G60 Door Handles, Side Mirrors, Police Emblem & "981" Stencil ----
 group('nhpb-doors-emblems-mirrors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   // Front & rear door shut lines (defining the clean white center doors!)
   for(const p of [
    [[0.268,0.985],[0.278,0.890],[0.312,0.585],[0.318,0.295],[0.338,0.240],[0.506,0.238],[0.506,0.960]],
    [[0.506,0.960],[0.506,0.238],[0.692,0.242],[0.718,0.285],[0.728,0.520],[0.724,0.765],[0.712,0.955]]
   ])strip(m,p,0.004,'c43Seam',0.012,dir);

   // Authentic G60 FLUSH recessed door handles (flat horizontal paddle pockets!)
   for(const t of [0.352,0.562]){
    const p=[[t-0.024,0.838],[t+0.024,0.838],[t+0.026,0.868],[t-0.026,0.868]];
    poly(m,p,'c43Seam',0.012,1,dir);
    poly(m,inset(p,0.80),'nhpbWhite',0.014,1,dir);
   }

   // Gold ROC Police Pigeon Crest + Dark Navy Sun Emblem on front doors!
   // Center at t=0.608, y=0.625
   const ct=0.608,cy=0.625,dt=0.018,dy=0.095;
   // Subtle navy circular top (national emblem silhouette)
   poly(m,ellipse(ct,cy+dy*0.86,dt*0.76,dy*0.30,hi?16:8),'nhpbNavy',0.011,1,dir);
   poly(m,ellipse(ct,cy+dy*0.86,dt*0.38,dy*0.15,hi?10:6),'nhpbWhite',0.013,1,dir);
   // Sweeping gold pigeon wings & central shield body
   poly(m,[[ct,cy-dy*0.62],[ct+dt*0.58,cy-dy*0.35],[ct+dt*0.52,cy+dy*0.38],[ct,cy+dy*0.48],[ct-dt*0.52,cy+dy*0.38],[ct-dt*0.58,cy-dy*0.35]],'nhpbGold',0.012,1,dir);
   for(const ws of [-1,1]){
    poly(m,[[ct+ws*dt*0.48,cy-dy*0.05],[ct+ws*dt*1.95,cy+dy*0.55],[ct+ws*dt*1.62,cy+dy*0.78],[ct+ws*dt*0.52,cy+dy*0.24]],'nhpbGold',0.012,1,dir);
    poly(m,[[ct+ws*dt*0.50,cy-dy*0.28],[ct+ws*dt*1.60,cy+dy*0.20],[ct+ws*dt*1.42,cy+dy*0.40],[ct+ws*dt*0.48,cy-dy*0.08]],'nhpbGold',0.012,1,dir);
   }
   // Arched agency lettering marks ("國道公路警察局" silhouette above crest)
   for(let k=-3;k<=3;k++){
    const a=k*0.26,lt=ct+Math.sin(a)*dt*2.45,ly=cy+dy*1.12+Math.cos(a)*dy*0.36;
    poly(m,[[lt-0.0024,ly-0.014],[lt+0.0024,ly-0.014],[lt+0.0024,ly+0.014],[lt-0.0024,ly+0.014]],'c43Black',0.012,1,dir);
   }

   // Crisp black stencil patrol unit number "981" on rear doors (reads forward on BOTH sides!)
   // Left side (s=+1): front is LEFT in viewer eyes -> decreasing t goes left-to-right!
   // Right side (s=-1): front is RIGHT in viewer eyes -> increasing t goes left-to-right!
   const numT=0.402,numY=0.560,digW=0.022,digGap=0.007,digH=0.145;
   const digits=['9','8','1'];
   for(let di=0;di<digits.length;di++){
    const baseOffset=(di-1)*(digW+digGap)-digW/2;
    for(const [x0,y0,x1,y1] of DIGIT_SEGS[digits[di]]){
     const t0=numT-s*(baseOffset+x0*digW);
     const t1=numT-s*(baseOffset+x1*digW);
     const tl=Math.min(t0,t1),tr=Math.max(t0,t1);
     poly(m,[[tl,numY+y0*digH],[tr,numY+y0*digH],[tr,numY+y1*digH],[tl,numY+y1*digH]],'black',0.012,1,dir);
    }
   }

   // Right rear fuel filler door seam
   if(s===1){
    const p=[[0.112,0.865],[0.168,0.865],[0.170,0.922],[0.112,0.922]];
    strip(m,[...p,p[0]],0.0035,'c43Seam',0.014,dir);
   }

   // Aerodynamic G60 Alpine White side mirrors (seated cleanly at A-pillar triangle)
   const cx=s*0.955,cz=0.730,yy=1.085;
   b.box(Math.min(s*0.78,cx),Math.max(s*0.78,cx),1.015,1.050,cz-0.044,cz+0.038,'c43Black');
   const n=hi?18:8;
   const ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+0.068*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**0.75,yy+0.048*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-0.078,0.78),ring(cz-0.038,1),ring(cz+0.046,0.92),ring(cz+0.090,0.36)],()=>'nhpbWhite','mirror','nhpbWhite');
   add(ring(cz-0.081,0.75),'mirror',[0,0,-1]);
   b.box(cx-0.048,cx+0.048,yy-0.012,yy-0.004,cz+0.058,cz+0.068,'reverse');
  }

  // Hood & trunk shut lines (lifted cleanly above red zebra chevrons)
  strip(deck,[[-0.89,0.708],[-0.88,0.848],[-0.84,0.932],[-0.68,0.968],[-0.34,0.985],[0,0.988],[0.34,0.985],[0.68,0.968],[0.84,0.932],[0.88,0.848],[0.89,0.708]],0.0045,'c43Seam',0.013,[0,1,0]);
  strip(deck,[[-0.80,0.132],[-0.80,0.082],[-0.64,0.035],[-0.34,0.022],[0,0.018],[0.34,0.022],[0.64,0.035],[0.80,0.082],[0.80,0.132]],0.0045,'c43Seam',0.013,[0,1,0]);

  // Large red roof unit number "981" behind the LED lightbar (matching nhpb_model_a.jpg!)
  const rxW=0.145,rxGap=0.045,rzH=0.310,rzBase=-0.640;
  const rDigits=['9','8','1'];
  for(let di=0;di<rDigits.length;di++){
   // From above looking forward (+Z up), left is +X, right is -X
   const xStart=(1-di)*(rxW+rxGap)-rxW/2;
   for(const [x0,y0,x1,y1] of DIGIT_SEGS[rDigits[di]]){
    const xa=xStart+(1-x1)*rxW,xb=xStart+(1-x0)*rxW;
    const za=rzBase+y0*rzH,zb=rzBase+y1*rzH;
    const ua=xa/0.715,ub=xb/0.715;
    add([roof(ua,za,0.010),roof(ub,za,0.010),roof(ub,zb,0.010),roof(ua,zb,0.010)],'nhpbRed',[0,1,0]);
   }
  }
 });

 // ---- 9. Aerodynamic Roof LED Lightbar (Driver-Left +X = RED, Passenger-Right -X = BLUE!) ----
 group('nhpb-roof-lightbar',()=>{
  const zBar=-0.06,halfLen=0.650,zHalf=0.142;
  const yBaseAt=x=>roof(clamp(x/0.72,-1,1),zBar)[1];
  const yBarBot=yBaseAt(0.28)+0.032; // sleek low-profile clearance over roof crown
  const yBarTop=yBarBot+0.064;

  // Twin gloss-black mounting feet + rubber gaskets seated FLUSH into curved roof skin (zero gap!)
  for(const s of [-1,1]){
   const xIn=s*0.415,xOut=s*0.545;
   const xMin=Math.min(xIn,xOut),xMax=Math.max(xIn,xOut);
   const ySink=Math.min(yBaseAt(xIn),yBaseAt(xOut))-0.016;
   b.box(xMin,xMax,ySink,yBarBot+0.008,zBar-0.115,zBar+0.115,'c43Black');
   // Low-profile horizontal crossbar rail under lightbar
   b.box(Math.min(0,s*0.56),Math.max(0,s*0.56),yBarBot-0.010,yBarBot+0.006,zBar-0.075,zBar+0.075,'c43Black');
  }

  // Build sculpted aerodynamic beveled lightbar segments along X
  const segs=[
   [-halfLen,-0.525,'c43Black'],      // Passenger right end cap (black aerodynamic tip)
   [-0.525,  -0.115,'nhpbBlueGlow'],  // Passenger right (-X) BLUE LED lens array
   [-0.115,   0.115,'chrome'],        // Center speaker / silver housing pod
   [ 0.115,   0.525,'nhpbRedGlow'],   // Driver left (+X) RED LED lens array
   [ 0.525,  halfLen,'c43Black']      // Driver left end cap
  ];
  for(const [x0,x1,mat] of segs){
   const rEnd0=Math.abs(x0)>0.58?0.68:1,rEnd1=Math.abs(x1)>0.58?0.68:1;
   const ring=(x,k)=>[
    [x,yBarBot,zBar-zHalf*k],
    [x,yBarBot+0.012,zBar-zHalf*1.04*k],
    [x,yBarTop-0.012,zBar-zHalf*0.86*k],
    [x,yBarTop,zBar-zHalf*0.52*k],
    [x,yBarTop,zBar+zHalf*0.52*k],
    [x,yBarTop-0.012,zBar+zHalf*0.86*k],
    [x,yBarBot+0.012,zBar+zHalf*1.04*k],
    [x,yBarBot,zBar+zHalf*k]
   ];
   const a=ring(x0,rEnd0),c=ring(x1,rEnd1);
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;
    add([a[i],c[i],c[j],a[j]],mat);
   }
   if(x0===-halfLen)add(a,'c43Black',[-1,0,0]);
   if(x1===halfLen)add(c,'c43Black',[1,0,0]);
  }
  // White front takedown LED windows & center speaker louver strip
  b.box(-0.105,0.105,yBarBot+0.016,yBarTop-0.016,zBar+zHalf*0.88,zBar+zHalf*1.06,'c43Black');
  b.box(-0.088,-0.022,yBarBot+0.024,yBarTop-0.024,zBar+zHalf*0.95,zBar+zHalf*1.08,'ledWhite');
  b.box(0.022,0.088,yBarBot+0.024,yBarTop-0.024,zBar+zHalf*0.95,zBar+zHalf*1.08,'ledWhite');
  // Rear-facing amber directional LED bar (signature highway safety warning strip!)
  b.box(-0.28,0.28,yBarBot+0.016,yBarTop-0.016,zBar-zHalf*1.08,zBar-zHalf*0.86,'c43Black');
  for(let k=-2;k<=2;k++){
   const xc=k*0.095;
   b.box(xc-0.036,xc+0.036,yBarBot+0.024,yBarTop-0.024,zBar-zHalf*1.10,zBar-zHalf*0.95,'nhpbAmberGlow');
  }
  // Internal thin vertical chrome diffuser dividers inside red & blue pods
  for(const x of [-0.39,-0.255,0.255,0.39]){
   b.box(x-0.006,x+0.006,yBarBot+0.004,yBarTop-0.004,zBar-zHalf*1.06,zBar+zHalf*1.06,'c43Black');
  }
 });

 // ---- 10. 18-inch Non-M Sport 5 Twin-Spoke Alloy Wheels (225/55 R18) ----
 group('nhpb-wheels-18in',()=>{
  const n=ultra?72:hi?28:12,wh=d.tireWidth;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const x=s*(i?d.trackFront:d.trackRear)/2;
   const pt=(a,r,o)=>[x+s*o,cyWheel+Math.cos(a)*r,z+Math.sin(a)*r];
   const rings=hi?[[-wh*0.5,0.82],[-wh*0.46,0.94],[-wh*0.32,1],[wh*0.32,1],[wh*0.46,0.94],[wh*0.5,0.82]]:[[-wh*0.5,0.84],[-wh*0.32,1],[wh*0.32,1],[wh*0.5,0.84]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
    const [a,ra]=rings[j],[c,rc]=rings[j+1],q=k*2*PI/n,w=(k+1)*2*PI/n;
    add([pt(q,R*ra,a),pt(w,R*ra,a),pt(w,R*rc,c),pt(q,R*rc,c)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');
   }
   const disc=(r,o,m)=>add(Array.from({length:n},(_,j)=>pt(j*2*PI/n,r,o)),m,[s,0,0]);
   disc(0.280,-wh*0.51,'rubber');disc(0.280,wh*0.51,'rubber');
   disc(0.252,wh*0.528,'rimDark');disc(0.240,wh*0.542,'black');disc(0.198,wh*0.550,'brakeDisc');
   // Non-M Sport 5 twin-spoke alloy face (matching 7Car G60 police spec description!)
   for(let k=0;k<5;k++){
    const a=2*PI*k/5,p=(r,t,o=wh*0.562)=>pt(a+t,r,o);
    for(const h of [-1,1]){
     add([p(0.060,h*0.13),p(0.145,h*0.17),p(0.244,h*0.26),p(0.246,h*0.15),p(0.145,h*0.06),p(0.062,h*0.045)],'rim',[s,0,0]);
    }
   }
   for(let k=0;k<n;k++){const a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,0.252,wh*0.568),pt(c,0.252,wh*0.568),pt(c,0.238,wh*0.568),pt(a,0.238,wh*0.568)],'rim',[s,0,0]);}
   disc(0.056,wh*0.586,'rim');disc(0.030,wh*0.598,'nhpbBlue');
  }
 });

 return {faces:b.faces,precision:'BMW 520I NHPB',construction:'highway-police-bmw5-r1',axles,bt:0.966,R,plateFront:0.365,plateRear:0.630,badgeFront:0.794,badgeRear:0.855};
}
