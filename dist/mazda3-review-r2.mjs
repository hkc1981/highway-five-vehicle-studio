// Dedicated original 4th-gen Mazda3 5D Hatchback (BP, 2019-2025 Taiwan 20S Signature) — Candidate R2.
// Authored in metres (L=4.460, W=1.795, H=1.435, WB=2.725, FO=0.915, RO=0.820).
// Track widths: F=1.570, R=1.580; Tires: 215/45R18 (R=0.325, w=0.215).
// Key BP hatchback cues from Wikimedia Commons CC BY-SA 4.0 references:
// - Forward-leaning shark-nose with low pentagonal gloss-black mesh grille & Signature Wing
// - Razor-slim smoked LED headlights with signature white halo ring + round projector wrapping seamlessly onto fender
// - Fluid Kodo S-curve concave door flanks (no sharp shoulder crease) + plump sculpted rear haunches
// - Slim 2-window almond/crescent DLO ending forward of rear axle, NO quarter glass, huge unbroken painted C-pillar
// - Bright chrome lower window trim curling sharply up at the almond corner; gloss-black upper DLO & B-pillar
// - Sleek overhanging gloss-black roof spoiler + side aero fins flanking tapered rear hatch glass
// - Iconic 4-ring circular LED taillights (2 bold rings per side) wrapping seamlessly onto rear quarters
// - Full-width arched gloss-black rear valance, low rear license plate, reflectors & twin round chrome exhausts
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=Math.max(0,i-1),q=Math.min(rows.length-1,i+2),pa=rows[p],qa=rows[q],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-pa[j])/Math.max(1e-6,a[0]-pa[0]),d),n=s(d,(qa[j]-b[j])/Math.max(1e-6,qa[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}

export function mazda3ReviewR2(v,d,detail,b){
 d={
  ...d,
  length:4.460,width:1.795,height:1.435,wheelbase:2.725,frontOverhang:0.915,
  trackFront:1.570,trackRear:1.580,
  tire:0.325,tireRear:0.325,tireWidth:0.215,tireWidthRear:0.215,
  // Rear-to-front: [t, shoulderY, maxHalfWidth, deckCrown]
  // Rising Kodo beltline peaking over plump rear haunch (~0.992 at t=0.175), sleek plunging long bonnet (0.906 -> 0.705)
  body:[
   [0.000,0.968,0.755,0.000],
   [0.035,0.980,0.822,0.012],
   [0.090,0.988,0.870,0.018],
   [0.175,0.992,0.896,0.022],
   [0.275,0.978,0.894,0.020],
   [0.390,0.954,0.882,0.018],
   [0.520,0.930,0.878,0.020],
   [0.640,0.914,0.884,0.024],
   [0.720,0.906,0.890,0.028],
   [0.800,0.872,0.890,0.032],
   [0.880,0.834,0.876,0.026],
   [0.950,0.768,0.832,0.016],
   [0.982,0.730,0.794,0.008],
   [1.000,0.705,0.762,0.000]
  ],
  // Front fascia cross-section: [y, halfWidth, centerZ, cornerSweep]
  // Forward-leaning Mazda3 shark-nose (furthest forward at brow y=0.585..0.635, z=2.228)
  nose:[
   [0.145,0.700,2.132,0.220],
   [0.195,0.790,2.178,0.245],
   [0.280,0.844,2.202,0.262],
   [0.385,0.868,2.214,0.272],
   [0.495,0.872,2.222,0.272],
   [0.585,0.862,2.228,0.262],
   [0.635,0.842,2.228,0.246],
   [0.678,0.804,2.198,0.214],
   [0.705,0.762,2.150,0.180]
  ],
  // Rear fascia cross-section: [y, halfWidth, centerZ, cornerSweep]
  // Wider plump lower haunch rolling gracefully inward toward upper shoulder
  rear:[
   [0.160,0.715,-2.105,0.210],
   [0.225,0.808,-2.175,0.232],
   [0.335,0.868,-2.218,0.245],
   [0.450,0.888,-2.230,0.250],
   [0.540,0.890,-2.216,0.245],
   [0.680,0.870,-2.178,0.228],
   [0.790,0.842,-2.142,0.206],
   [0.885,0.808,-2.106,0.184],
   [0.935,0.782,-2.086,0.170],
   [0.968,0.755,-2.070,0.158]
  ],
  // Cabin cross-sections: [z, roofCrownY, lowerGlassHalfWidth, roofRailHalfWidth]
  // Coupe-like fastback roof arc peaking at z=-0.20 (H=1.435) with dramatic tumblehome & massive rear C-pillar
  cabin:[
   [-2.06,0.970,0.748,0.685],
   [-1.95,1.062,0.785,0.640],
   [-1.82,1.168,0.812,0.595],
   [-1.58,1.308,0.838,0.556],
   [-1.32,1.356,0.845,0.552],
   [-0.98,1.396,0.846,0.568],
   [-0.60,1.422,0.846,0.584],
   [-0.20,1.435,0.844,0.592],
   [ 0.12,1.404,0.834,0.592],
   [ 0.34,1.338,0.822,0.604],
   [ 0.56,1.224,0.808,0.634],
   [ 0.76,1.078,0.792,0.672],
   [ 0.94,0.916,0.762,0.706]
  ]
 };

 const hi=!!detail,ultra=detail==='ultra',R=d.tire,B=d.width/2,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F],radii=[d.tireRear,R];
 const nx=ultra?62:hi?18:7,ny=ultra?38:hi?10:4,nt=ultra?132:hi?28:10,ns=ultra?40:hi?10:3,gn=ultra?90:hi?28:9,gw=ultra?42:hi?12:4,gh=ultra?24:hi?7:3;
 let part='',fascia=null;
 const group=(name,fn,end=null)=>{part=name;fascia=end;fn();fascia=null;};
 const add=(p,m,dir=null)=>{
  if(dir){
   const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);
   if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();
  }
  const n=b.faces.length;b.add(p,m,true);
  if(b.faces.length>n){const f=b.faces.at(-1);f.part=part;if(fascia)f.fascia=fascia;}
 };
 const grid=(fn,nu,nv,m,dir)=>{
  let prev;
  for(let j=0;j<=nv;j++){
   const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));
   if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],m,dir);
   prev=row;
  }
 };
 const poly=(fn,pts,mat,o,sub=hi?2:1,dir=null)=>{
  if(!hi)sub=1;
  if(sub===1){add(pts.map(p=>fn(...p,o)),mat,dir);return;}
  const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  for(let k=0;k<pts.length;k++){
   const a=pts[k],z=pts[(k+1)%pts.length],p=(i,j)=>fn(c[0]+(a[0]-c[0])*i/sub+(z[0]-c[0])*j/sub,c[1]+(a[1]-c[1])*i/sub+(z[1]-c[1])*j/sub,o);
   for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){
    add([p(i,j),p(i+1,j),p(i,j+1)],mat,dir);
    if(i+j<sub-1)add([p(i+1,j),p(i+1,j+1),p(i,j+1)],mat,dir);
   }
  }
 };
 const strip=(fn,pts,w,m,o,dir=null)=>{
  for(let k=1;k<pts.length;k++){
   const a=pts[k-1],c=pts[k],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,x=-dy/l*w/2,y=dx/l*w/2,n=Math.max(1,Math.ceil(l*(hi?14:4)));
   let prev;
   for(let j=0;j<=n;j++){
    const t=j/n,p=mix(a[0],c[0],t),q=mix(a[1],c[1],t),row=[fn(p+x,q+y,o),fn(p-x,q-y,o)];
    if(prev)add([prev[0],row[0],row[1],prev[1]],m,dir);
    prev=row;
   }
  }
 };
 const inset=(p,k)=>{
  const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);
  return p.map(q=>[mix(c[0],q[0],k),mix(c[1],q[1],k)]);
 };
 const ellipse=(x,y,rx,ry,n)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n)]);

 const skin=(front,u,y,o=0)=>{
  const [w,z,r]=interp(front?d.nose:d.rear,y),s=front?1:-1;
  return [u*w,y,z-s*r*Math.abs(u)**2.35+s*o];
 };
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o);
 const body=t=>interp(d.body,clamp(t,0,1)),belt=t=>body(t)[0],bottom=0.155;

 const side=(s,t,y,o=0)=>{
  t=clamp(t,0,1);
  const [h,w]=body(t),a=clamp((y-bottom)/(h-bottom),0,1);
  const r=rm(1,mix(bottom,0.968,a)),f=fm(1,mix(0.145,0.705,a)),fade=Math.sin(PI*t)**.48;
  const edge=mix(r[0],f[0],t),delta=w-mix(0.755,0.762,t);
  // Fluid Kodo S-curve sculpted door panel (broad concave sweep — NO harsh sharp shoulder crease)
  const kodoDip=-0.044*Math.exp(-(((t-0.46)/0.24)**2))*Math.exp(-(((a-0.44)/0.25)**2));
  const rearHaunch=0.024*Math.exp(-(((t-0.18)/0.13)**2))*Math.exp(-(((a-0.66)/0.24)**2));
  const frontFlare=0.014*Math.exp(-(((t-0.78)/0.11)**2))*Math.exp(-(((a-0.62)/0.22)**2));
  const sill=-0.046*Math.exp(-(((a-0.06)/0.11)**2));
  const top=-0.052*Math.exp(-(((a-1.0)/0.16)**2));
  return [s*(Math.min(B,edge+delta+fade*(kodoDip+rearHaunch+frontFlare+sill+top))+o),y,mix(r[2],f[2],t)];
 };
 const deck=(u,t,o=0)=>{
  t=clamp(t,0,1);u=clamp(u,-1,1);
  const [y,,c]=body(t),r=rm(u,0.968),f=fm(u,0.705),w=side(1,t,y)[0];
  const hoodEdge=-0.014*(Math.abs(u)**2.8)*clamp((t-0.66)/0.34,0,1);
  return [u*w,y+c*(1-u*u)+hoodEdge+o,mix(r[2],f[2],t)];
 };
 const coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 const archR=R+0.030,cy=R+0.004;
 const arch=t=>{
  const values=(y,i)=>Math.hypot(coord(t,y)-axles[i],y-cy);
  const eligible=axles.map((_,i)=>i).filter(i=>values(cy,i)<archR);
  if(!eligible.length)return bottom;
  let h=bottom;
  for(const i of eligible){
   let l=cy,r=belt(t)-0.008;
   for(let k=0;k<15;k++){const m=(l+r)/2;if(values(m,i)<archR)l=m;else r=m;}
   h=Math.max(h,(l+r)/2);
  }
  return h;
 };

 // 1. Body shell (continuous Kodo flanks, plunging shark nose, plump rounded hatchback rear, sealed wheelhouses)
 group('mazda3-body-shell',()=>{
  for(const front of [false,true])
   grid((u,t)=>skin(front,mix(-1,1,u),mix(front?0.145:bottom,front?0.705:0.968,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?40:hi?16:5;
   for(const [i,z] of axles.entries())
    for(let k=0;k<=n;k++){const a=k*PI/n,y=cy+archR*Math.sin(a);ts.add(tsFor(z+archR*Math.cos(a),y));}
   let prev;
   for(const t of [...ts].sort((a,b)=>a-b)){
    const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));
    if(prev)for(let k=0;k<ns;k++)add([prev[k],row[k],row[k+1],prev[k+1]],'paint',[s,0,0]);
    prev=row;
   }
   for(const [i,z] of axles.entries()){
    // Deep wheelhouse liner extending inward 0.26m so no background leaks behind the wheels
    grid((u,t)=>{const a=u*PI,y=cy+archR*Math.sin(a),zz=z+archR*Math.cos(a),p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-0.26,Math.abs(p[0]),t),p[1],p[2]];},hi?26:9,1,'underbody',[s,0,0]);
    // Dark inner wheelhouse backing disc behind each wheel (clamped to y>=bottom so nothing protrudes below tire)
    const nDisc=hi?16:8,backDisc=[[s*0.64,bottom,z+archR-0.002],...Array.from({length:nDisc+1},(_,k)=>{const a=k*PI/nDisc;return [s*0.64,Math.max(bottom,cy+(archR-0.002)*Math.sin(a)),z+(archR-0.002)*Math.cos(a)];}),[s*0.64,bottom,z-archR+0.002]];
    add(backDisc,'underbody',[s,0,0]);
    // Subtle flush body-color arch lip
    grid((u,t)=>{const a=u*PI,r=archR+mix(0.002,0.026,t),y=cy+r*Math.sin(a);return side(s,tsFor(z+r*Math.cos(a),y),y,0.007+0.005*Math.sin(PI*t));},ultra?64:hi?24:9,hi?3:1,'paint',[s,0,0]);
   }
   // Slim gloss-black BP lower rocker sill trim between wheel arches
   grid((u,t)=>side(s,mix(0.265,0.755,u),mix(0.155,0.205,t),0.015),hi?18:6,hi?2:1,'c43Black',[s,0,0]);
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'paint',[0,1,0]);
  b.box(-0.67,0.67,0.135,0.170,-1.88,1.88,'underbody');
 });

 // 2. Front grille, hatchback gloss-black Signature Wing, Flying-M emblem & clean lower bumper
 group('mazda3-front-grille-and-apron',()=>{
  const dir=[0,0,1];
  // Low wide pentagonal Mazda3 BP grille (no top chrome bar — hood brow sits cleanly above)
  const outer=[
   [-0.355,0.242],[0.355,0.242],[0.485,0.345],[0.545,0.485],[0.520,0.576],
   [0.290,0.594],[0.000,0.598],[-0.290,0.594],[-0.520,0.576],[-0.545,0.485],[-0.485,0.345]
  ];
  const inner=inset(outer,0.94);
  // Gloss-black hatchback Signature Wing cradling the bottom and sides, flaring wide under both headlights
  const wingOuter=[
   [-0.995,0.606],[-0.565,0.524],[-0.505,0.335],[-0.370,0.228],[0.370,0.228],
   [0.505,0.335],[0.565,0.524],[0.995,0.606],[0.990,0.568],[0.585,0.488],
   [0.525,0.312],[0.390,0.205],[-0.390,0.205],[-0.525,0.312],[-0.585,0.488],[-0.990,0.568]
  ];
  poly(fm,wingOuter,'c43Black',0.020,2,dir);
  strip(fm,[[-0.975,0.572],[-0.580,0.494],[-0.520,0.318],[-0.382,0.212],[0.382,0.212],[0.520,0.318],[0.580,0.494],[0.975,0.572]],0.008,'c43Fin',0.028,dir);
  // Deep recessed gloss-black grille surround & piano-black mesh cavity
  poly(fm,outer,'c43Black',0.016,3,dir);
  poly(fm,inner,'black',0.024,3,dir);
  if(hi){
   for(let row=0,y=0.278;y<0.572;y+=0.042,row++){
    const hw=y<0.35?mix(0.32,0.44,(y-0.25)/0.10):y<0.50?mix(0.44,0.49,(y-0.35)/0.15):mix(0.49,0.45,(y-0.50)/0.09);
    for(let x=-hw+((row%2)*0.042);x<hw;x+=0.084){
     poly(fm,ellipse(x,y,0.031,0.014,6),'c43Fin',0.031,1,dir);
    }
   }
  }else{
   for(const y of [0.30,0.38,0.46,0.54])strip(fm,[[-0.38,y],[0.38,y]],0.008,'c43Fin',0.031,dir);
  }
  // Centered Mazda Flying-M emblem on gloss-black radar backing plate
  const eY=0.502,eRx=0.090,eRy=0.068;
  const eRing=ellipse(0,eY,eRx,eRy,hi?24:12);
  poly(fm,eRing,'c43Black',0.035,1,dir);
  poly(fm,inset(eRing,0.92),'chrome',0.040,1,dir);
  poly(fm,inset(eRing,0.78),'black',0.044,1,dir);
  strip(fm,[[-eRx*0.74,eY+eRy*0.18],[-eRx*0.36,eY+eRy*0.02],[0,eY-eRy*0.34],[eRx*0.36,eY+eRy*0.02],[eRx*0.74,eY+eRy*0.18]],0.013,'chrome',0.049,dir);
  strip(fm,[[-eRx*0.74,eY+eRy*0.18],[-eRx*0.56,eY-eRy*0.24],[0,eY-eRy*0.52],[eRx*0.56,eY-eRy*0.24],[eRx*0.74,eY+eRy*0.18]],0.008,'chrome',0.048,dir);
  // Front license plate inside lower-center grille
  const pY=0.345;
  poly(fm,[[-0.270,pY-0.058],[0.270,pY-0.058],[0.270,pY+0.058],[-0.270,pY+0.058]],'plateFrame',0.040,1,dir);
  poly(fm,[[-0.248,pY-0.046],[0.248,pY-0.046],[0.248,pY+0.046],[-0.248,pY+0.046]],'plate',0.047,1,dir);
  // Wide slim gloss-black lower air dam & chin splitter (clean smooth painted bumper cheeks)
  const chin=[[-0.78,0.160],[-0.48,0.150],[0,0.152],[0.48,0.150],[0.78,0.160],[0.70,0.205],[0.40,0.214],[-0.40,0.214],[-0.70,0.205]];
  poly(fm,chin,'c43Black',0.016,2,dir);
  poly(fm,[[-0.58,0.168],[0.58,0.168],[0.52,0.198],[-0.52,0.198]],'grille',0.025,1,dir);
  strip(fm,[[-0.90,0.175],[-0.62,0.156],[0,0.155],[0.62,0.156],[0.90,0.175]],0.014,'c43Black',0.032,dir);
  // Fine hood shutline tucked close behind the front brow (matching BP's clean nose cap seam)
  strip(deck,[[-0.86,0.725],[-0.84,0.855],[-0.76,0.942],[-0.50,0.960],[0,0.966],[0.50,0.960],[0.76,0.942],[0.84,0.855],[0.86,0.725]],0.0035,'c43Seam',0.009,[0,1,0]);
 },'front');

 // 3. Razor-slim swept-back BP LED headlights seamlessly wrapping onto front fender
 group('mazda3-led-headlights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1];
   const housing=[
    [0.515,0.566],[0.680,0.560],[0.865,0.575],[0.990,0.588],
    [0.990,0.668],[0.830,0.652],[0.640,0.626],[0.518,0.604]
   ];
   poly(m,housing,'lampHousing',0.020,2,dir);
   poly(m,inset(housing,0.91),'c43Lens',0.030,2,dir);
   // Signature circular Mazda3 white LED halo ring + round silver projector eye
   const hRing=ellipse(0.678,0.594,0.056,0.026,hi?18:10);
   poly(m,hRing,'ledWhite',0.039,1,dir);
   poly(m,inset(hRing,0.74),'c43Lens',0.044,1,dir);
   const proj=ellipse(0.678,0.594,0.030,0.017,hi?14:8);
   poly(m,proj,'lensSilver',0.048,1,dir);
   poly(m,inset(proj,0.58),'head',0.053,1,dir);
   // Sleek outer white DRL bar & amber corner tip
   strip(m,[[0.535,0.578],[0.618,0.575]],0.009,'ledWhite',0.043,dir);
   strip(m,[[0.742,0.588],[0.895,0.610]],0.010,'ledWhite',0.043,dir);
   poly(m,[[0.865,0.608],[0.968,0.626],[0.962,0.654],[0.860,0.638]],'amberLamp',0.042,1,dir);
   // Tight flush wrap onto front fender hugging contours cleanly
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0.905,0.708],[0.945,0.698],[0.992,0.678],[0.992,0.578],[0.960,0.618],[0.905,0.672]],'c43Lens',0.007,2,[s,0,0]);
   strip(sm,[[0.916,0.692],[0.962,0.670],[0.990,0.648]],0.008,'ledWhite',0.011,[s,0,0]);
   poly(sm,[[0.952,0.658],[0.990,0.635],[0.990,0.604],[0.954,0.634]],'amberLamp',0.010,1,[s,0,0]);
  }
 },'front');

 // 4. Fastback hatchback greenhouse with curved plan-view bows, slim 2-window almond DLO & massive painted C-pillar
 const cmin=d.cabin[0][0],cmax=d.cabin.at(-1)[0],cs=z=>interp(d.cabin,z);
 const roof=(u,z,o=0)=>{
  u=clamp(u,-1,1);
  const [y,,w]=cs(z),fade=clamp((z-cmin)/0.22,0,1)*clamp((cmax-z)/0.22,0,1);
  // Plan-view corner sweep matching rm(u,0.968) at rear (0.158) and curved windshield base at front
  const rearBow=z<-1.52?0.155*clamp((-1.52-z)/0.54,0,1)*(u*u):0;
  const frontBow=z>0.25?-0.085*clamp((z-0.25)/0.69,0,1)*(u*u):0;
  return [u*w,y-0.040*fade*u*u+o,z+rearBow+frontBow];
 };
 const base=z=>{
  const rz=roof(1,z)[2],t=tsFor(rz,0.95);
  return Math.min(belt(t)-0.014,roof(1,z)[1]-0.006);
 };
 const win=(s,z,a,o=0)=>{
  a=clamp(a,0,1);
  const [,bw,rw]=cs(z),r=roof(s,z),y=base(z);
  return [s*(mix(bw,rw,a)+0.018*Math.sin(PI*a)+o),mix(y,r[1],a),r[2]];
 };

 group('mazda3-greenhouse',()=>{
  // Continuous sculpted painted roof-to-C-pillar-to-hatch shell
  grid((u,t)=>roof(mix(-1,1,u),mix(cmin,cmax,t)),gw,gn,'paint',[0,1,0]);
  const screen=(za,zb,w0,w1,m,o=0.009)=>{
   grid((u,t)=>{const z=mix(za,zb,t),f=mix(w0,w1,t);return roof(mix(-f,f,u),z,o);},gw,Math.max(8,Math.round(gn*(zb-za)/(cmax-cmin))),m,[0,1,0]);
  };
  // Wide realistic front windshield (slimmer A-pillars)
  screen(0.24,0.90,0.91,0.95,'glassSwift',0.009);
  for(const s of [-1,1])strip(roof,[[s*0.95,0.90],[s*0.91,0.24]],0.016,'c43Black',0.012,[0,1,0]);
  for(const s of [-1,1])strip(roof,[[s*0.06,0.87],[s*0.44,0.858],[s*0.76,0.832]],0.009,'black',0.017,[0,1,0]);

  // Expanded tapered rear hatch glass (z=-2.03..-1.60)
  screen(-2.03,-1.60,0.85,0.82,'glassSwift',0.011);
  for(const s of [-1,1])strip(roof,[[s*0.85,-2.03],[s*0.82,-1.60]],0.020,'c43Black',0.014,[0,1,-1]);
  strip(roof,[[-0.85,-2.03],[0.85,-2.03]],0.020,'c43Black',0.014,[0,1,-1]);
  // Parked single rear wiper at lower-left of hatch glass
  strip(roof,[[-0.08,-1.985],[-0.34,-1.975],[-0.54,-1.955]],0.011,'black',0.019,[0,1,-1]);
  strip(roof,[[-0.06,-2.005],[-0.08,-1.980]],0.018,'c43Black',0.019,[0,1,-1]);

  // Authentic sleek overhanging gloss-black roof spoiler cap (z=-1.75..-1.48)
  grid((u,t)=>{
   const f=mix(-0.86,0.86,u),z=mix(-1.75,-1.48,t),p=roof(f,z,0.012);
   p[1]+=mix(0.036,0.004,t);
   return p;
  },hi?18:6,hi?4:2,'c43Black',[0,1,-1]);
  grid((u,t)=>{
   const f=mix(-0.86,0.86,u),p=roof(f,-1.75,0.012);
   p[1]+=mix(0.018,0.036,t);
   return p;
  },hi?18:6,1,'c43Black',[0,0,-1]);
  strip((u,_,o)=>{const p=roof(u,-1.75,o);p[1]+=0.028;return p;},[[-0.28,0],[0.28,0]],0.010,'ledRed',0.020,[0,0,-1]);
  // Slim gloss-black side aero fins flanking rear hatch glass
  for(const s of [-1,1]){
   grid((u,t)=>{
    const z=mix(-1.98,-1.62,t),f=mix(0.82,0.89,u),p=roof(s*f,z,0.014);
    p[1]+=mix(0.006,0.022,t);
    return p;
   },2,hi?6:2,'c43Black',[s,1,-1]);
  }

  // Painted side upper cabin shell + SIGNATURE slim 2-window almond DLO (NO quarter glass!)
  // Rear rounded almond tip stops at z=-1.22 (forward of rear axle -1.410) leaving plump unbroken C-pillar
  for(const s of [-1,1]){
   const dir=[s,0,0];
   grid((u,t)=>win(s,mix(cmin,cmax,t),u),gh,gn,'paint',dir);
   const dloSpan=(z)=>{
    const rearKick=clamp((-0.78-z)/0.44,0,1);
    const aLow=0.065+0.34*(rearKick**2.0);
    const frontDrop=clamp((z-0.22)/0.56,0,1);
    const rearDrop=clamp((-0.68-z)/0.54,0,1);
    const aHigh=0.80-0.71*(frontDrop**1.65)-0.385*(rearDrop**1.6);
    return [aLow,Math.max(aLow+0.010,aHigh)];
   };
   const dloGrid=(z0,z1,pad,mat,off)=>{
    const nu=hi?22:9,nv=hi?6:3;
    grid((u,t)=>{
     const z=mix(z0,z1,u),[a0,a1]=dloSpan(z);
     return win(s,z,mix(a0+pad,a1-pad,t),off);
    },nu,nv,mat,dir);
   };
   dloGrid(-1.22,0.78,0,'c43Black',0.009);
   dloGrid(-1.19,0.73,0.028,'glassSwift',0.015);
   // Gloss-black flush B-pillar dividing front and rear door glass
   strip((z,a,o)=>win(s,z,a,o),[[-0.14,0.055],[-0.16,0.805]],0.054,'c43Black',0.020,dir);
   // Bright chrome lower window trim curling sharply up around the rear almond corner
   const lowPts=[];
   for(let i=0;i<=18;i++){const z=mix(-1.22,0.78,i/18);lowPts.push([z,dloSpan(z)[0]]);}
   strip((z,a,o)=>win(s,z,a,o),lowPts,0.016,'c43Chrome',0.021,dir);
   const rearTip=[];
   for(let i=0;i<=6;i++){const z=mix(-1.22,-1.05,i/6);rearTip.push([z,dloSpan(z)[1]]);}
   strip((z,a,o)=>win(s,z,a,o),rearTip,0.013,'c43Chrome',0.021,dir);
   // Gloss-black upper DLO arch moulding
   const upPts=[];
   for(let i=0;i<=16;i++){const z=mix(-1.05,0.78,i/16);upPts.push([z,dloSpan(z)[1]]);}
   strip((z,a,o)=>win(s,z,a,o),upPts,0.014,'c43Black',0.020,dir);
  }
 });

 // 5. Iconic Mazda3 BP 4-ring circular LED taillights seamlessly wrapping onto rear quarter panel
 group('mazda3-four-ring-taillights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1];
   // End cleanly at u=0.990 (y=0.795..0.890) so corners hug rear quarters flush
   const housing=[
    [0.295,0.842],[0.455,0.800],[0.680,0.786],[0.900,0.792],
    [0.990,0.795],[0.990,0.890],[0.710,0.898],[0.455,0.880]
   ];
   poly(m,housing,'lampHousing',0.016,3,dir);
   poly(m,inset(housing,0.92),'c43Lens',0.025,3,dir);
   // Bolder twin glowing circular red LED rings (outer larger, inner smaller)
   for(const [cx,cy2,rx,ry] of [[0.735,0.842,0.098,0.046],[0.495,0.842,0.075,0.038]]){
    const ring=ellipse(cx,cy2,rx,ry,hi?22:10);
    poly(m,ring,'ledRed',0.035,1,dir);
    poly(m,inset(ring,0.58),'c43Lens',0.042,1,dir);
    poly(m,inset(ring,0.34),'tail',0.046,1,dir);
   }
   strip(m,[[0.828,0.842],[0.970,0.848]],0.013,'ledRed',0.038,dir);
   strip(m,[[0.335,0.842],[0.415,0.842]],0.011,'reverse',0.038,dir);
   strip(m,[[0.618,0.786],[0.618,0.896]],0.005,'c43Seam',0.049,dir);
   // Tight flush wrap-around smoked quarter-panel taillight
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0.006,0.795],[0.062,0.816],[0.096,0.858],[0.068,0.896],[0.014,0.894],[0.006,0.890]],'c43Lens',0.007,2,[s,0,0]);
   strip(sm,[[0.008,0.848],[0.064,0.858],[0.088,0.860]],0.014,'ledRed',0.011,[s,0,0]);
  }
 },'rear');

 // 6. Full-width arched gloss-black rear bumper valance, reflectors & twin round chrome exhausts
 group('mazda3-rear-valance',()=>{
  const dir=[0,0,-1];
  const valance=[
   [-0.95,0.230],[-0.82,0.174],[-0.45,0.168],[0,0.165],[0.45,0.168],[0.82,0.174],[0.95,0.230],
   [0.92,0.348],[0.70,0.408],[0.40,0.438],[0,0.445],[-0.40,0.438],[-0.70,0.408],[-0.92,0.348]
  ];
  poly(rm,valance,'c43Black',0.016,3,dir);
  poly(rm,[[-0.44,0.176],[0.44,0.176],[0.48,0.268],[-0.48,0.268]],'diffuser',0.025,2,dir);
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o);
   const ring=ellipse(0.615,0.240,0.072,0.048,hi?22:10);
   if(hi){
    const inner=inset(ring,0.78);
    for(let k=0;k<ring.length;k++){
     const j=(k+1)%ring.length;
     add([m(...ring[k],0.028),m(...ring[j],0.028),m(...ring[j],0.056),m(...ring[k],0.056)],'c43Black',dir);
     add([m(...ring[k],0.056),m(...ring[j],0.056),m(...inner[j],0.056),m(...inner[k],0.056)],'c43Chrome',dir);
     add([m(...inner[k],0.056),m(...inner[j],0.056),m(...inner[j],0.028),m(...inner[k],0.028)],'exhaust',dir);
    }
    poly(m,inner,'black',0.030,1,dir);
   }else{
    poly(m,ring,'c43Chrome',0.044,1,dir);
    poly(m,inset(ring,0.76),'exhaust',0.052,1,dir);
   }
   poly(m,[[0.655,0.322],[0.880,0.320],[0.895,0.342],[0.670,0.344]],'reflector',0.028,1,dir);
  }
 },'rear');

 // 7. Sculpted tailgate, gloss-black-backed Flying-M emblem & low-mounted rear plate (y=0.465)
 group('mazda3-tailgate-and-plates',()=>{
  const dir=[0,0,-1];
  for(const s of [-1,1])
   strip(rm,[[s*0.618,0.925],[s*0.618,0.786],[s*0.695,0.680],[s*0.600,0.605],[s*0.320,0.588]],0.004,'c43Seam',0.012,dir);
  strip(rm,[[-0.320,0.588],[0.320,0.588]],0.004,'c43Seam',0.012,dir);
  // Centered round Mazda Flying-M emblem on authentic gloss-black pad
  const eY=0.835,eRx=0.068,eRy=0.054;
  const eRing=ellipse(0,eY,eRx,eRy,hi?22:10);
  poly(rm,eRing,'c43Black',0.020,1,dir);
  poly(rm,inset(eRing,0.90),'chrome',0.025,1,dir);
  poly(rm,inset(eRing,0.74),'c43Black',0.029,1,dir);
  strip(rm,[[-eRx*0.72,eY+eRy*0.18],[-eRx*0.34,eY+eRy*0.02],[0,eY-eRy*0.34],[eRx*0.34,eY+eRy*0.02],[eRx*0.72,eY+eRy*0.18]],0.010,'chrome',0.034,dir);
  strip(rm,[[-eRx*0.72,eY+eRy*0.18],[-eRx*0.54,eY-eRy*0.24],[0,eY-eRy*0.50],[eRx*0.54,eY-eRy*0.24],[eRx*0.72,eY+eRy*0.18]],0.006,'chrome',0.033,dir);
  // Low-mounted rear license plate at y=0.465 matching real BP hatchback
  const pY=0.465;
  poly(rm,[[-0.270,pY-0.058],[0.270,pY-0.058],[0.270,pY+0.058],[-0.270,pY+0.058]],'plateFrame',0.034,1,dir);
  poly(rm,[[-0.248,pY-0.046],[0.248,pY-0.046],[0.248,pY+0.046],[-0.248,pY+0.046]],'plate',0.042,1,dir);
 });

 // 8. Subtle door shutlines, flush body-color handles, fuel flap & lower door-mounted wing mirrors
 group('mazda3-doors-and-mirrors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   // Finer front & curved rear door shutlines (avoiding rear wheel arch lip)
   for(const p of [
    [[0.245,0.975],[0.240,0.820],[0.265,0.620],[0.305,0.420],[0.335,0.230],[0.485,0.228],[0.485,0.935]],
    [[0.485,0.935],[0.485,0.228],[0.680,0.230],[0.715,0.285],[0.725,0.520],[0.722,0.725],[0.715,0.906]]
   ])strip(m,p,0.003,'c43Seam',0.011,dir);
   // Subtle body-color flush handles
   for(const [t,yh] of [[0.355,0.865],[0.545,0.845]]){
    const p=[[t-0.025,yh-0.015],[t-0.024,yh+0.014],[t+0.028,yh+0.016],[t+0.040,yh+0.002],[t+0.026,yh-0.017]];
    poly(m,p,'c43Seam',0.012,2,dir);
    poly(m,inset(p,0.76),'paint',0.022,2,dir);
   }
   // Fuel filler door on left rear quarter (s=1)
   if(s===1){
    const p=[[0.095,0.865],[0.155,0.865],[0.158,0.916],[0.095,0.916]];
    strip(m,[...p,p[0]],0.003,'c43Seam',0.011,dir);
   }
   // Lower flush door-mounted wing mirrors on angled gloss-black stalks
   const cx=s*0.928,cz=0.560,yy=0.975;
   b.box(Math.min(s*0.79,cx),Math.max(s*0.79,cx),0.905,0.942,cz-0.036,cz+0.032,'c43Black');
   const n=hi?18:8,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+0.068*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**0.72,yy+0.048*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-0.072,0.76),ring(cz-0.036,1),ring(cz+0.042,0.92),ring(cz+0.082,0.34)],()=>'paint','mirror','paint');
   add(ring(cz-0.076,0.74),'mirror',[0,0,-1]);
   b.box(cx-0.044,cx+0.044,yy-0.010,yy-0.002,cz+0.052,cz+0.062,'ledWhite');
  }
 });

 // 9. 18" 10-spoke gunmetal alloy wheels (215/45R18) with crisper spoke highlights
 group('mazda3-10spoke-wheels',()=>{
  const n=ultra?64:hi?28:12;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const rr=radii[i],wh=i?d.tireWidth:d.tireWidthRear,x=s*(i?d.trackFront:d.trackRear)/2,
    pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],
    rings=hi?[[-wh*0.5,0.82],[-wh*0.46,0.94],[-wh*0.30,1],[wh*0.30,1],[wh*0.46,0.94],[wh*0.5,0.82]]:[[-wh*0.5,0.84],[-wh*0.30,1],[wh*0.30,1],[wh*0.5,0.84]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
    const [a,ra]=rings[j],[c,rc]=rings[j+1],q=k*2*PI/n,w=(k+1)*2*PI/n;
    add([pt(q,rr*ra,a),pt(w,rr*ra,a),pt(w,rr*rc,c),pt(q,rr*rc,c)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');
   }
   const disc=(r,o,m)=>add(Array.from({length:n},(_,j)=>pt(j*2*PI/n,r,o)),m,[s,0,0]);
   disc(0.242,-wh*0.51,'rubber');disc(0.242,wh*0.51,'rubber');
   disc(0.232,wh*0.526,'black');disc(0.220,wh*0.540,'black');disc(0.180,wh*0.548,'brakeDisc');
   // 10 crisp sculpted gunmetal spokes with bright machined rim highlight strip
   for(let k=0;k<10;k++){
    const a=2*PI*k/10,p=(r,da,o=wh*0.562)=>pt(a+da,r,o);
    add([p(0.056,-0.115),p(0.224,-0.074),p(0.224,0.074),p(0.056,0.115)],'model3WheelEdge',[s,0,0]);
    add([p(0.062,-0.042,wh*0.571),p(0.218,-0.022,wh*0.571),p(0.218,0.022,wh*0.571),p(0.062,0.042,wh*0.571)],'rim',[s,0,0]);
   }
   for(let k=0;k<n;k++){const a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,0.232,wh*0.570),pt(c,0.232,wh*0.570),pt(c,0.218,wh*0.570),pt(a,0.218,wh*0.570)],'model3WheelEdge',[s,0,0]);}
   disc(0.052,wh*0.586,'rimDark');disc(0.028,wh*0.598,'chrome');
   if(hi)for(let k=0;k<5;k++){const a=2*PI*k/5;add([pt(a-0.11,0.036,wh*0.594),pt(a+0.11,0.036,wh*0.594),pt(a+0.08,0.050,wh*0.594),pt(a-0.08,0.050,wh*0.594)],'chrome',[s,0,0]);}
  }
 });

 return {faces:b.faces,precision:'MAZDA MAZDA3 5D',construction:'mazda3-bp-r2',axles,bt:0.94,R,plateFront:0.345,plateRear:0.465,badgeFront:0.502,badgeRear:0.835};
}
