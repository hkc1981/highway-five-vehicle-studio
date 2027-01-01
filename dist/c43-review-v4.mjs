// Dedicated original W206 Mercedes-AMG C 43 4MATIC Sedan (Candidate R4).
// Authored in metres (L=4.791, W=1.824, H=1.450, WB=2.865, FO=0.835).
// Rebuilt from W206 proportions: high rising beltline, sleek wide-shouldered
// greenhouse with proper tumblehome, sweeping C-pillar, A-shape Panamericana
// grille, sharp swept LED headlights with L-DRL, and W206 horizontal wedge
// two-piece taillights with AMG diffuser and quad round exhausts.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=Math.max(0,i-1),q=Math.min(rows.length-1,i+2),pa=rows[p],qa=rows[q],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-pa[j])/Math.max(1e-6,a[0]-pa[0]),d),n=s(d,(qa[j]-b[j])/Math.max(1e-6,qa[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}

export function c43ReviewV4(v,d,detail,b){
 d={
  ...d,
  length:4.791,width:1.824,height:1.450,wheelbase:2.865,frontOverhang:0.835,
  trackFront:1.591,trackRear:1.602,
  tire:0.339,tireRear:0.334,tireWidth:0.245,tireWidthRear:0.265,
  // Rear-to-front: [t, shoulderY, maxHalfWidth, deckCrown]
  // High sleek W206 beltline (0.962 rear -> 0.904 cowl -> 0.760 nose)
  body:[
   [0.000,0.962,0.785,0.000],
   [0.035,0.974,0.845,0.016],
   [0.085,0.982,0.886,0.022],
   [0.150,0.986,0.912,0.024],
   [0.230,0.978,0.912,0.024],
   [0.320,0.960,0.898,0.022],
   [0.440,0.938,0.890,0.022],
   [0.560,0.920,0.892,0.024],
   [0.670,0.904,0.900,0.028],
   [0.760,0.894,0.908,0.032],
   [0.840,0.874,0.904,0.030],
   [0.910,0.842,0.878,0.024],
   [0.960,0.800,0.832,0.014],
   [0.986,0.774,0.796,0.006],
   [1.000,0.760,0.770,0.000]
  ],
  // Front fascia cross-section: [y, halfWidth, centerZ, cornerSweep]
  // W206 forward-leaning shark-nose with sleek undercut AMG front splitter
  nose:[
   [0.145,0.710,2.248,0.205],
   [0.195,0.805,2.332,0.225],
   [0.280,0.858,2.374,0.235],
   [0.380,0.884,2.3955,0.242],
   [0.485,0.888,2.395,0.238],
   [0.585,0.875,2.382,0.220],
   [0.670,0.850,2.354,0.195],
   [0.725,0.812,2.316,0.165],
   [0.760,0.770,2.275,0.140]
  ],
  // Rear fascia cross-section: [y, halfWidth, centerZ, cornerSweep]
  // Tall, sculpted W206 rear bumper & trunk face
  rear:[
   [0.155,0.730,-2.225,0.195],
   [0.215,0.820,-2.305,0.215],
   [0.310,0.868,-2.360,0.225],
   [0.430,0.894,-2.3955,0.230],
   [0.560,0.902,-2.392,0.222],
   [0.690,0.894,-2.376,0.205],
   [0.805,0.872,-2.354,0.182],
   [0.890,0.838,-2.332,0.155],
   [0.935,0.810,-2.316,0.138],
   [0.962,0.785,-2.302,0.125]
  ],
  // Cabin cross-sections: [z, roofCrownY, lowerGlassHalfWidth, roofRailHalfWidth]
  // Wide flush shoulders (bw ~0.84) with graceful 20cm tumblehome (rw ~0.635),
  // smooth monotonic C-pillar taper without hourglass pinch.
  cabin:[
   [-1.84,0.988,0.750,0.618],
   [-1.68,1.072,0.790,0.608],
   [-1.48,1.178,0.818,0.606],
   [-1.24,1.292,0.836,0.614],
   [-0.98,1.380,0.845,0.624],
   [-0.70,1.428,0.850,0.632],
   [-0.42,1.448,0.852,0.636],
   [-0.16,1.450,0.850,0.636],
   [ 0.08,1.434,0.844,0.630],
   [ 0.28,1.392,0.834,0.616],
   [ 0.46,1.318,0.822,0.610],
   [ 0.64,1.212,0.810,0.622],
   [ 0.80,1.095,0.798,0.652],
   [ 0.94,0.980,0.785,0.692],
   [ 1.02,0.922,0.768,0.715]
  ]
 };

 const hi=!!detail,ultra=detail==='ultra',R=d.tire,B=d.width/2,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F],radii=[d.tireRear,R];
 const nx=ultra?64:hi?18:7,ny=ultra?39:hi?10:4,nt=ultra?137:hi?28:10,ns=ultra?42:hi?7:3,gn=ultra?92:hi?26:8,gw=ultra?44:hi?12:4,gh=ultra?25:hi?6:2;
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
  return [u*w,y,z-s*r*Math.abs(u)**2.55+s*o];
 };
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o);
 const body=t=>interp(d.body,clamp(t,0,1)),belt=t=>body(t)[0],bottom=0.155;

 const side=(s,t,y,o=0)=>{
  t=clamp(t,0,1);
  const [h,w]=body(t),a=clamp((y-bottom)/(h-bottom),0,1);
  const r=rm(1,mix(bottom,0.962,a)),f=fm(1,mix(0.145,0.760,a)),fade=Math.sin(PI*t)**.48;
  const edge=mix(r[0],f[0],t),delta=w-mix(0.785,0.770,t);
  // Subtle W206 "catwalk" sculpted flank + upper shoulder crease + tucked lower sill
  const doorDip=-0.028*Math.exp(-(((t-0.46)/0.25)**2))*Math.exp(-(((a-0.38)/0.25)**2));
  const crease=0.014*Math.exp(-(((a-0.84)/0.075)**2));
  const sill=-0.048*Math.exp(-(((a-0.06)/0.11)**2));
  const top=-0.046*Math.exp(-(((a-1.0)/0.12)**2));
  return [s*(Math.min(B,edge+delta+fade*(doorDip+crease+sill+top))+o),y,mix(r[2],f[2],t)];
 };
 const deck=(u,t,o=0)=>{
  t=clamp(t,0,1);u=clamp(u,-1,1);
  const [y,,c]=body(t),r=rm(u,0.962),f=fm(u,0.760),w=side(1,t,y)[0];
  // Twin AMG power domes on the long bonnet
  const dome=0.020*Math.exp(-(((Math.abs(u)-0.36)/0.14)**2))*Math.exp(-(((t-0.80)/0.13)**2))*Math.sin(PI*t)**.25;
  return [u*w,y+c*(1-u*u)+dome+o,mix(r[2],f[2],t)];
 };
 const coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 const arch=t=>{
  const yOf=i=>radii[i]+0.004,values=(y,i)=>Math.hypot(coord(t,y)-axles[i],y-yOf(i));
  const eligible=axles.map((_,i)=>i).filter(i=>values(yOf(i),i)<radii[i]+0.028);
  if(!eligible.length)return bottom;
  let h=bottom;
  for(const i of eligible){
   let l=yOf(i),r=belt(t)-0.008;
   for(let k=0;k<15;k++){const m=(l+r)/2;if(values(m,i)<radii[i]+0.028)l=m;else r=m;}
   h=Math.max(h,(l+r)/2);
  }
  return h;
 };

 // 1. Body shell
 group('c43-body-shell',()=>{
  for(const front of [false,true])
   grid((u,t)=>skin(front,mix(-1,1,u),mix(front?0.145:bottom,front?0.760:0.962,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?40:hi?16:5;
   for(const [i,z] of axles.entries())
    for(let k=0;k<=n;k++){const a=k*PI/n,r=radii[i]+0.028,y=radii[i]+0.004+r*Math.sin(a);ts.add(tsFor(z+r*Math.cos(a),y));}
   let prev;
   for(const t of [...ts].sort((a,b)=>a-b)){
    const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));
    if(prev)for(let k=0;k<ns;k++)add([prev[k],row[k],row[k+1],prev[k+1]],'paint',[s,0,0]);
    prev=row;
   }
   for(const [i,z] of axles.entries()){
    const ar=radii[i]+0.028,cy=radii[i]+0.004;
    grid((u,t)=>{const a=u*PI,y=cy+ar*Math.sin(a),zz=z+ar*Math.cos(a),p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-0.14,Math.abs(p[0]),t),p[1],p[2]];},hi?26:9,1,'underbody',[s,0,0]);
    grid((u,t)=>{const a=u*PI,r=ar+mix(0.002,0.030,t),y=cy+r*Math.sin(a);return side(s,tsFor(z+r*Math.cos(a),y),y,0.008+0.006*Math.sin(PI*t));},ultra?70:hi?26:9,hi?3:1,'paint',[s,0,0]);
   }
   // Sculpted AMG side skirt + gloss-black lower aero blade
   grid((u,t)=>side(s,mix(0.24,0.75,u),mix(0.160,0.275,t),0.022+0.008*Math.sin(PI*t)),hi?22:7,hi?4:1,'paint',[s,0,0]);
   strip((t,y,o)=>side(s,t,y,o),[[0.245,0.180],[0.50,0.174],[0.745,0.180]],0.020,'c43Black',0.032,[s,0,0]);
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'paint',[0,1,0]);
  b.box(-0.68,0.68,0.135,0.170,-1.98,1.98,'underbody');
 });

 // 2. AMG Panamericana A-shape vertical-slat grille
 group('c43-vertical-grille',()=>{
  const dir=[0,0,1];
  // Authentic W206 AMG A-shape: wider at bottom (u=±0.48), narrower at top (u=±0.39)
  const p=[
   [-0.38,0.450],[-0.478,0.472],[-0.492,0.530],[-0.448,0.658],[-0.385,0.710],[-0.23,0.722],
   [ 0.23,0.722],[ 0.385,0.710],[ 0.448,0.658],[ 0.492,0.530],[ 0.478,0.472],[ 0.38,0.450]
  ];
  poly(fm,p,'c43Chrome',0.016,3,dir);
  poly(fm,inset(p,0.935),'c43Black',0.028,3,dir);
  // 15 crisp vertical chrome Panamericana slats
  for(let k=-7;k<=7;k++){
   const u=k*0.059,a=Math.abs(u);
   const top=0.710-0.036*(a/0.42)**2,low=0.462+0.016*(a/0.42)**2;
   strip(fm,[[u*1.08,low],[u*1.01,mix(low,top,0.52)],[u*0.92,top]],0.0085,'c43Chrome',0.037,dir);
  }
  // Centered circular star emblem with three-pointed geometric spokes
  const cx=0,cy=0.590,rx=0.098,ry=0.084;
  const ring=ellipse(cx,cy,rx,ry,hi?28:14);
  poly(fm,ring,'c43Chrome',0.040,1,dir);
  poly(fm,inset(ring,0.82),'c43Black',0.047,1,dir);
  for(const ang of [PI/2,PI/2+2*PI/3,PI/2+4*PI/3]){
   const tx=cx+rx*0.80*Math.cos(ang),ty=cy+ry*0.80*Math.sin(ang);
   const lx=cx+rx*0.16*Math.cos(ang+PI/2),ly=cy+ry*0.16*Math.sin(ang+PI/2);
   const rx2=cx+rx*0.16*Math.cos(ang-PI/2),ry2=cy+ry*0.16*Math.sin(ang-PI/2);
   poly(fm,[[lx,ly],[tx,ty],[rx2,ry2]],'c43Chrome',0.052,1,dir);
  }
 },'front');

 // 3. W206 AMG front apron, A-wing & side air intakes
 group('c43-amg-front-apron',()=>{
  const dir=[0,0,1];
  // Wide central lower intake
  const center=[[-0.36,0.195],[0.36,0.195],[0.44,0.255],[0.41,0.368],[0.28,0.392],[-0.28,0.392],[-0.41,0.368],[-0.44,0.255]];
  poly(fm,center,'c43Black',0.018,2,dir);
  for(const y of [0.245,0.295,0.345])strip(fm,[[-0.38,y],[0.38,y]],0.009,'c43Fin',0.028,dir);
  // Sweeping side intakes with sculpted satin-silver/dark-grey horizontal flics & body-color A-wing
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   const p=[[0.47,0.228],[0.74,0.218],[0.90,0.248],[0.945,0.335],[0.915,0.445],[0.77,0.468],[0.55,0.428],[0.49,0.348]];
   poly(m,p,'c43Black',0.020,3,dir);
   poly(m,inset(p,0.88),'grille',0.030,2,dir);
   // Crisp contrasting AMG horizontal flics inside corner air intakes
   for(const y of [0.282,0.352]){
    strip(m,[[0.55,y],[0.90,y+0.020]],0.018,'c43Fin',0.042,dir);
    strip(m,[[0.57,y+0.003],[0.88,y+0.022]],0.006,'c43Chrome',0.046,dir);
   }
   // Sculpted body-color A-wing bridge separating lower lip and corner intake
   poly(m,[[0.38,0.190],[0.54,0.205],[0.60,0.262],[0.52,0.378],[0.44,0.378],[0.49,0.268]],'paint',0.044,2,dir);
  }
  // Gloss-black front splitter lip with subtle chrome accent
  strip(fm,[[-0.92,0.200],[-0.68,0.168],[-0.36,0.165],[0,0.170],[0.36,0.165],[0.68,0.168],[0.92,0.200]],0.022,'c43Black',0.044,dir);
  strip(fm,[[-0.44,0.176],[0,0.180],[0.44,0.176]],0.008,'c43Chrome',0.048,dir);
 },'front');

 // 4. W206 sharp angular LED headlights with upper L-DRL eyebrow
 group('c43-led-headlights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1];
   // Razor-sharp slim swept-back W206 DIGITAL LIGHT headlamp cleanly flanking the grille
   const p=[[0.480,0.618],[0.555,0.688],[0.755,0.720],[0.945,0.735],[0.948,0.678],[0.855,0.615],[0.660,0.598],[0.520,0.596]];
   poly(m,p,'lampHousing',0.015,3,dir);
   poly(m,inset(p,0.92),'c43Lens',0.024,3,dir);
   // Signature W206 upper L-shaped LED DRL eyebrow
   strip(m,[[0.500,0.620],[0.558,0.678],[0.755,0.710],[0.922,0.722]],0.014,'ledWhite',0.036,dir);
   // Crisp lower chrome accent line
   strip(m,[[0.555,0.612],[0.745,0.616],[0.865,0.635]],0.007,'lensSilver',0.034,dir);
   // Twin LED projector optics
   for(const [x,y,rx,ry] of [[0.648,0.648,0.048,0.024],[0.788,0.664,0.046,0.024]]){
    const lens=ellipse(x,y,rx,ry,hi?14:7);
    poly(m,lens,'lensSilver',0.036,1,dir);
    poly(m,inset(lens,0.62),'head',0.043,1,dir);
   }
   // Slim flush side-fender headlight wrap (aligned to y=0.68..0.77)
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0.928,0.782],[0.968,0.768],[1.000,0.740],[0.992,0.682],[0.952,0.712]],'c43Lens',0.010,2,[s,0,0]);
   strip(sm,[[0.938,0.772],[0.972,0.758],[0.996,0.732]],0.009,'ledWhite',0.017,[s,0,0]);
  }
 },'front');

 // 5. Bonnet & trunk panel seams
 group('c43-power-domes-and-trunk-seams',()=>{
  strip(deck,[[-0.90,0.690],[-0.88,0.83],[-0.84,0.92],[-0.70,0.965],[-0.38,0.985],[0,0.988],[0.38,0.985],[0.70,0.965],[0.84,0.92],[0.88,0.83],[0.90,0.690]],0.004,'c43Seam',0.008,[0,1,0]);
  strip(deck,[[-0.78,0.145],[-0.76,0.088],[-0.62,0.042],[-0.34,0.028],[0,0.024],[0.34,0.028],[0.62,0.042],[0.76,0.088],[0.78,0.145]],0.004,'c43Seam',0.008,[0,1,0]);
 });

 // 6. Wide-shouldered W206 sleek greenhouse & panoramic roof
 const cmin=d.cabin[0][0],cmax=d.cabin.at(-1)[0],cs=z=>interp(d.cabin,z);
 const roof=(u,z,o=0)=>{
  u=clamp(u,-1,1);
  const [y,,w]=cs(z),fade=clamp((z-cmin)/0.25,0,1)*clamp((cmax-z)/0.25,0,1);
  return [u*w,y-0.042*fade*u*u+o,z];
 };
 const base=z=>{
  const p=cs(z),t=clamp((z+2.28)/4.52,0,1),q=deck(clamp(p[1]/Math.max(0.1,side(1,t,belt(t))[0]),0,1),t);
  return Math.min(q[1]-0.008,roof(1,z)[1]-0.006);
 };
 const window=(s,z,a,o=0)=>{
  a=clamp(a,0,1);
  const [,bw,rw]=cs(z),r=roof(s,z),y=base(z);
  return [s*(mix(bw,rw,a)+0.018*Math.sin(PI*a)+o),mix(y,r[1],a),z];
 };

 group('c43-r4-greenhouse',()=>{
  // Painted roof shell
  grid((u,t)=>roof(mix(-1,1,u),mix(cmin,cmax,t)),gw,gn,'paint',[0,1,0]);
  // Wide realistic front windshield, panoramic glass roof, and rear backlight
  // (slim ~5cm A/C-pillar borders instead of thick white side walls!)
  const screen=(za,zb,w0,w1,m)=>{
   grid((u,t)=>{const z=mix(za,zb,t),f=mix(w0,w1,t);return roof(mix(-f,f,u),z,0.008);},gw,Math.max(8,Math.round(gn*(zb-za)/(cmax-cmin))),m,[0,1,0]);
  };
  screen(-1.79,-1.00,0.92,0.88,'glassSwift'); // Rear backlight
  screen(0.28,0.97,0.88,0.93,'glassSwift');   // Front windshield
  screen(-0.88,0.22,0.86,0.86,'glassRoof');   // Panoramic glass roof
  // Subtle dark rubber gasket borders around windshield & rear glass
  for(const s of [-1,1]){
   strip(roof,[[s*0.93,0.97],[s*0.88,0.28]],0.018,'c43Black',0.010,[0,1,0]);
   strip(roof,[[s*0.88,-1.00],[s*0.92,-1.79]],0.018,'c43Black',0.010,[0,1,0]);
  }
  for(const s of [-1,1]){
   const dir=[s,0,0];
   // Painted side upper cabin shell
   grid((u,t)=>window(s,mix(cmin,cmax,t),u),gh,gn,'paint',dir);
   // Sleek W206 daylight opening (DLO): raked A-pillar, gloss-black B-pillar,
   // rounded rear quarter window kick-up & sculpted painted C-pillar
   const pane=(zlo,zhi,tlo,thi,o,mat)=>{
    grid((u,t)=>{const a=mix(0.06,0.90,t),l=mix(zlo,tlo,t),r=mix(zhi,thi,t);return window(s,mix(l,r,u),a,o);},Math.max(14,Math.floor(gn*0.55)),gh,mat,dir);
   };
   // Rear door + quarter window (rounded back kick-up)
   pane(-1.44,-0.24,-1.02,-0.25,0.008,'c43Black');
   pane(-1.40,-0.27,-1.00,-0.28,0.013,'glassSwift');
   // Front door window following raked A-pillar
   pane(-0.19,0.86,-0.20,0.34,0.008,'c43Black');
   pane(-0.16,0.81,-0.17,0.32,0.013,'glassSwift');
   // Slim chrome beltline moulding & classic curved DLO arch trim
   strip((z,a,o)=>window(s,z,a,o),[[-1.44,0.065],[-0.24,0.065],[0.86,0.065]],0.013,'c43Chrome',0.017,dir);
   strip((z,a,o)=>window(s,z,a,o),[[-1.44,0.065],[-1.36,0.28],[-1.20,0.62],[-1.02,0.90],[-0.25,0.90],[0.34,0.90],[0.86,0.065]],0.012,'c43Chrome',0.017,dir);
   // Gloss-black B-pillar & slim rear quarter-glass divider
   strip((z,a,o)=>window(s,z,a,o),[[-0.22,0.055],[-0.23,0.91]],0.052,'c43Black',0.018,dir);
   strip((z,a,o)=>window(s,z,a,o),[[-1.08,0.065],[-0.96,0.90]],0.016,'c43Black',0.018,dir);
  }
  // Windshield wipers & high-mount 3rd brake light
  for(const s of [-1,1])strip(roof,[[s*0.08,0.935],[s*0.48,0.922],[s*0.80,0.895]],0.008,'black',0.015,[0,1,0]);
  strip(roof,[[-0.38,-1.72],[0.38,-1.72]],0.010,'ledRed',0.015,[0,1,-1]);
 });

 // 7. Subtle AMG gloss-black trunk lip spoiler
 group('c43-trunk-lip',()=>{
  grid((u,t)=>{
   const p=deck(mix(-0.84,0.84,u),mix(0.006,0.042,t));
   p[1]+=0.010+0.018*Math.sin(PI*t);
   return p;
  },hi?18:6,hi?4:1,'c43Black',[0,1,-1]);
 });

 // 8. Iconic W206 two-piece horizontal wedge taillights
 group('c43-split-tail-lamps',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1];
   // Taller on outer fender (y=0.77..0.89), tapering sharply inward to a point on trunk lid (u=0.29, y=0.83)
   const p=[[0.295,0.832],[0.455,0.798],[0.715,0.768],[0.905,0.772],[0.960,0.822],[0.925,0.885],[0.735,0.898],[0.465,0.868]];
   poly(m,p,'lampHousing',0.016,3,dir);
   poly(m,inset(p,0.92),'c43Lens',0.025,3,dir);
   poly(m,[[0.315,0.833],[0.465,0.805],[0.718,0.778],[0.898,0.782],[0.942,0.825],[0.912,0.875],[0.732,0.886],[0.470,0.860]],'tail',0.034,2,dir);
   // Crisp W206 horizontal upper & lower LED light signatures
   strip(m,[[0.330,0.836],[0.520,0.850],[0.745,0.868],[0.905,0.862]],0.014,'ledRed',0.044,dir);
   strip(m,[[0.465,0.812],[0.720,0.792],[0.895,0.796],[0.928,0.824]],0.012,'ledRed',0.044,dir);
   // Inner reverse/indicator crystalline light strip
   strip(m,[[0.485,0.826],[0.625,0.824],[0.765,0.828]],0.010,'reverse',0.046,dir);
   // Trunk lid split seam through taillight
   strip(m,[[0.610,0.772],[0.610,0.895]],0.005,'c43Seam',0.049,dir);
   // Clean, well-proportioned side quarter-panel wrap (y=0.775..0.890)
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0.000,0.785],[0.048,0.796],[0.088,0.848],[0.068,0.892],[0.016,0.892],[0.000,0.868]],'c43Lens',0.012,2,[s,0,0]);
   poly(sm,[[0.002,0.798],[0.046,0.808],[0.076,0.850],[0.058,0.882],[0.018,0.882],[0.002,0.860]],'tail',0.020,2,[s,0,0]);
   strip(sm,[[0.005,0.852],[0.052,0.864],[0.072,0.858]],0.012,'ledRed',0.028,[s,0,0]);
  }
 },'rear');

 // 9. AMG rear diffuser, quad round exhausts & vertical bumper vents
 group('c43-diffuser-and-quad-exhausts',()=>{
  const dir=[0,0,-1];
  const p=[[-0.95,0.220],[-0.82,0.175],[-0.44,0.180],[0,0.176],[0.44,0.180],[0.82,0.175],[0.95,0.220],[0.91,0.365],[0.70,0.405],[0.44,0.375],[-0.44,0.375],[-0.70,0.405],[-0.91,0.365]];
  poly(rm,p,'c43Black',0.016,3,dir);
  const diffuser=[[-0.43,0.186],[0.43,0.186],[0.49,0.320],[0.42,0.345],[-0.42,0.345],[-0.49,0.320]];
  poly(rm,diffuser,'diffuser',0.028,2,dir);
  for(let k=-2;k<=2;k++){
   const u=k*0.155;
   poly(rm,[[u-0.012,0.184],[u+0.012,0.184],[u+0.022,0.332],[u-0.022,0.332]],'c43Fin',0.044,1,dir);
  }
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o);
   // Twin round AMG C43 exhaust tips on each side (quad round outlets)
   for(const x of [0.585,0.755]){
    const ring=ellipse(x,0.275,0.072,0.056,hi?24:12);
    if(hi){
     const inner=inset(ring,0.78);
     for(let k=0;k<ring.length;k++){
      const j=(k+1)%ring.length;
      add([m(...ring[k],0.032),m(...ring[j],0.032),m(...ring[j],0.056),m(...ring[k],0.056)],'c43Black',dir);
      add([m(...ring[k],0.056),m(...ring[j],0.056),m(...inner[j],0.056),m(...inner[k],0.056)],'c43Chrome',dir);
      add([m(...inner[k],0.056),m(...inner[j],0.056),m(...inner[j],0.032),m(...inner[k],0.032)],'exhaust',dir);
     }
     poly(m,inner,'black',0.034,1,dir);
    }else{
     poly(m,ring,'c43Chrome',0.048,1,dir);
     poly(m,inset(ring,0.78),'exhaust',0.056,1,dir);
     poly(m,inset(ring,0.55),'black',0.060,1,dir);
    }
   }
   // Slim horizontal red bumper reflector
   poly(m,[[0.610,0.448],[0.865,0.456],[0.890,0.482],[0.625,0.475]],'reflector',0.016,1,dir);
   // Vertical gloss-black AMG rear bumper air curtain vent
   poly(m,[[0.928,0.495],[0.962,0.515],[0.955,0.655],[0.930,0.635]],'c43Black',0.015,1,dir);
  }
 },'rear');

 // 10. Trunk lid seams, recessed license plate pocket & rear star emblem
 group('c43-trunk-and-plates',()=>{
  const dir=[0,0,-1];
  for(const s of [-1,1])
   strip(rm,[[s*0.61,0.920],[s*0.61,0.770],[s*0.68,0.660],[s*0.62,0.605],[s*0.36,0.578]],0.004,'c43Seam',0.012,dir);
  // Subtle trapezoidal license plate recess outline
  strip(rm,[[-0.35,0.775],[0.35,0.775],[0.31,0.605],[-0.31,0.605],[-0.35,0.775]],0.005,'c43Seam',0.014,dir);
  // Front & rear license plates
  for(const front of [true,false]){
   const m=front?fm:rm,d0=[0,0,front?1:-1],y=front?0.395:0.685;
   poly(m,[[-0.265,y-0.062],[0.265,y-0.062],[0.265,y+0.062],[-0.265,y+0.062]],'plateFrame',0.036,1,d0);
   poly(m,[[-0.245,y-0.050],[0.245,y-0.050],[0.245,y+0.050],[-0.245,y+0.050]],'plate',0.044,1,d0);
  }
  // Slim chrome trim bar above rear plate
  strip(rm,[[-0.31,0.780],[0.31,0.780]],0.010,'c43Chrome',0.018,dir);
  // Rear three-pointed star badge on trunk lid
  const rx=0.058,ry=0.050,cy=0.875;
  const ring=ellipse(0,cy,rx,ry,hi?20:10);
  poly(rm,ring,'c43Chrome',0.022,1,dir);
  poly(rm,inset(ring,0.80),'paint',0.026,1,dir);
  for(const ang of [PI/2,PI/2+2*PI/3,PI/2+4*PI/3]){
   const tx=rx*0.78*Math.cos(ang),ty=cy+ry*0.78*Math.sin(ang);
   const lx=rx*0.16*Math.cos(ang+PI/2),ly=cy+ry*0.16*Math.sin(ang+PI/2);
   const rx2=rx*0.16*Math.cos(ang-PI/2),ry2=cy+ry*0.16*Math.sin(ang-PI/2);
   poly(rm,[[lx,ly],[tx,ty],[rx2,ry2]],'c43Chrome',0.030,1,dir);
  }
 });

 // 11. Door seams, flush handles & gloss-black AMG mirrors
 group('c43-door-details-and-mirrors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   // Front & rear door shutlines
   for(const p of [
    [[0.250,0.960],[0.255,0.860],[0.292,0.580],[0.302,0.290],[0.320,0.255],[0.495,0.250],[0.495,0.925]],
    [[0.495,0.925],[0.495,0.250],[0.680,0.252],[0.715,0.285],[0.730,0.480],[0.742,0.685],[0.736,0.895]]
   ])strip(m,p,0.004,'c43Seam',0.012,dir);
   // Subtle lower body light-catching character line
   strip(m,[[0.265,0.320],[0.46,0.305],[0.66,0.312],[0.73,0.330]],0.007,'paintHi',0.016,dir);
   // Door handles (positioned cleanly below the rising beltline)
   for(const [t,yh] of [[0.345,0.870],[0.555,0.848]]){
    const p=[[t-0.026,yh-0.016],[t-0.025,yh+0.014],[t+0.028,yh+0.016],[t+0.040,yh+0.002],[t+0.025,yh-0.018]];
    poly(m,p,'c43Seam',0.014,2,dir);
    poly(m,inset(p,0.78),'paint',0.024,2,dir);
    strip(m,[[t-0.018,yh+0.008],[t+0.025,yh+0.009]],0.005,'c43Chrome',0.032,dir);
   }
   // Fuel filler door on right rear quarter
   if(s===-1){
    const p=[[0.095,0.865],[0.152,0.865],[0.154,0.915],[0.095,0.915]];
    strip(m,[...p,p[0]],0.0035,'c43Seam',0.012,dir);
   }
   // Front fender TURBO ELECTRIFIED badge accent
   poly(m,[[0.738,0.790],[0.785,0.795],[0.786,0.812],[0.738,0.808]],'c43Chrome',0.016,1,dir);
   // Gloss-black AMG door-mounted wing mirrors
   const cx=s*0.955,cz=0.610,yy=1.015;
   b.box(Math.min(s*0.79,cx),Math.max(s*0.79,cx),0.945,0.980,cz-0.040,cz+0.035,'c43Black');
   const n=hi?18:8,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+0.068*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**0.75,yy+0.050*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-0.075,0.78),ring(cz-0.038,1),ring(cz+0.042,0.92),ring(cz+0.084,0.36)],()=>'c43Black','mirror','c43Black');
   add(ring(cz-0.078,0.75),'mirror',[0,0,-1]);
   b.box(cx-0.048,cx+0.048,yy-0.012,yy-0.004,cz+0.056,cz+0.066,'ledWhite');
  }
 });

 // 12. 19" AMG twin-spoke / multi-spoke alloy wheels (flush stance)
 group('c43-cross-spoke-wheels',()=>{
  const n=ultra?72:hi?28:10;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const rw=radii[i],cy=rw+0.004,wh=i?d.tireWidth:d.tireWidthRear;
   const x=s*((i?d.trackFront:d.trackRear)/2+0.012);
   const pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r];
   const rings=hi?[[-wh*0.5,0.82],[-wh*0.46,0.95],[-wh*0.31,1],[wh*0.31,1],[wh*0.46,0.95],[wh*0.5,0.82]]:[[-wh*0.5,0.84],[-wh*0.31,1],[wh*0.31,1],[wh*0.5,0.84]];
   for(let j=0;j<rings.length-1;j++)
    for(let k=0;k<n;k++){
     const [a,ra]=rings[j],[c,rc]=rings[j+1],q=k*2*PI/n,w=(k+1)*2*PI/n;
     add([pt(q,rw*ra,a),pt(w,rw*ra,a),pt(w,rw*rc,c),pt(q,rw*rc,c)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');
    }
   const disc=(r,o,m)=>add(Array.from({length:n},(_,j)=>pt(j*2*PI/n,r,o)),m,[s,0,0]);
   disc(0.278,-wh*0.51,'rubber');disc(0.278,wh*0.51,'rubber');
   disc(0.262,wh*0.528,'rimDark');disc(0.248,wh*0.542,'black');disc(0.208,wh*0.551,'brakeDisc');
   // 5 twin-Y AMG spokes (10 slender machined arms + dark pockets)
   for(let k=0;k<5;k++){
    const a=2*PI*k/5,p=(r,t,o=wh*0.56)=>pt(a+t,r,o);
    for(const h of [-1,1]){
     add([p(0.064,h*0.12),p(0.140,h*0.15),p(0.254,h*0.28),p(0.256,h*0.18),p(0.140,h*0.042),p(0.066,h*0.038)],'rimDark',[s,0,0]);
     add([p(0.066,h*0.122,wh*0.572),p(0.138,h*0.158,wh*0.572),p(0.252,h*0.275,wh*0.572),p(0.254,h*0.215,wh*0.572),p(0.139,h*0.085,wh*0.572),p(0.068,h*0.072,wh*0.572)],'rim',[s,0,0]);
     add([p(0.080,h*0.075,wh*0.573),p(0.185,h*0.018,wh*0.573),p(0.254,-h*0.12,wh*0.573),p(0.252,-h*0.08,wh*0.573),p(0.188,h*0.058,wh*0.573)],'rim',[s,0,0]);
    }
   }
   for(let k=0;k<n;k++){const a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,0.262,wh*0.572),pt(c,0.262,wh*0.572),pt(c,0.249,wh*0.572),pt(a,0.249,wh*0.572)],'rim',[s,0,0]);}
   disc(0.060,wh*0.592,'rim');disc(0.034,wh*0.606,'rimDark');
  }
 });

 return {faces:b.faces,precision:'MERCEDES C-CLASS',construction:'c43-w206-r4',axles,bt:0.93,R,plateFront:0.395,plateRear:0.685,badgeFront:0.580,badgeRear:0.875};
}
