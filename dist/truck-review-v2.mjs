// Original heavy rigid box truck candidate (R2), authored from Taiwan's most
// common 26-ton 6x4 highway logistics truck (FUSO Super Great 6th-gen, 2017–2024
// Black Belt cab + 26-ft corrugated aluminum cargo box).
// Coordinates in metres; Y-up, +Z forward. Overall envelope: 10.50 x 2.45 x 3.40 m.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Cab horizontal sections: [y, halfWidth, zFront, zRear, cornerFillet].
// Front overhang 1.40 m (front axle z = +3.85), cab z = +2.93 .. +5.25.
const CAB=[
 [.52,1.180,5.245,2.945,.150],
 [.74,1.192,5.250,2.940,.155],
 [1.04,1.195,5.235,2.935,.160],
 [1.35,1.195,5.215,2.932,.165],
 [1.72,1.190,5.190,2.930,.165],
 [1.94,1.185,5.160,2.930,.160],
 [2.32,1.158,5.075,2.935,.150],
 [2.72,1.125,4.985,2.945,.140],
 [2.88,1.085,4.945,2.965,.130],
 [2.96,1.010,4.880,3.010,.110]
];

function cabSection(y){
 let i=0;while(i<CAB.length-2&&y>CAB[i+1][0])i++;
 const a=CAB[i],b=CAB[i+1],p=CAB[Math.max(0,i-1)],q=CAB[Math.min(CAB.length-1,i+2)],h=b[0]-a[0],t=clamp((y-a[0])/h,0,1);
 return a.slice(1).map((v,k)=>{k++;const d=(b[k]-v)/h,dp=(v-p[k])/Math.max(.001,a[0]-p[0]),dq=(q[k]-b[k])/Math.max(.001,q[0]-b[0]),tg=(x,z)=>x*z>0?2*x*z/(x+z):0;
  return clamp((2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*h*tg(dp,d)+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*h*tg(d,dq),Math.min(v,b[k]),Math.max(v,b[k]));
 });
}

export function truckReviewV2(v,detail,b){
 const hi=!!detail,ultra=detail==='ultra';
 const L=10.50,B=1.225,H=3.40,r=-L/2,f=L/2;
 const R=.51,cy=R+.002;
 // Authentic 26-ton 6x4 rigid axle positions (zero tire overlap: 1.36 m tandem spacing > 1.02 m tire OD).
 const frontAxle=f-1.40; // +3.85 m
 const rearAxle2=r+2.05; // -3.20 m
 const rearAxle1=rearAxle2+1.36; // -1.84 m
 const axles=[rearAxle2,rearAxle1,frontAxle];

 const seg=ultra?44:hi?16:6,rows=ultra?48:hi?18:8,around=ultra?16:hi?6:3;
 let curPart='';
 const part=(name,fn)=>{curPart=name;const i=b.faces.length;fn();for(let j=i;j<b.faces.length;j++)b.faces[j].part=name;};
 const add=(p,m,dir=null)=>{
  if(dir){const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);
   if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();}
  const n=b.faces.length;b.add(p,m,true);if(b.faces.length>n)b.faces.at(-1).part=curPart;
 };
 const grid=(fn,nu,nv,mat,dir=null)=>{let prev;for(let j=0;j<=nv;j++){const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],mat,dir);prev=row;}};
 const box=(x1,x2,y1,y2,z1,z2,mat,top=mat)=>{const i=b.faces.length;b.box(x1,x2,y1,y2,z1,z2,mat,top);for(let j=i;j<b.faces.length;j++)b.faces[j].part=curPart;};
 const cylX=(x0,x1,y,z,rad,mat,n=hi?20:10)=>{
  grid((u,t)=>[mix(x0,x1,t),y+rad*Math.cos(u*2*PI),z+rad*Math.sin(u*2*PI)],n,1,mat);
  add(Array.from({length:n},(_,i)=>[x0,y+rad*Math.cos(i*2*PI/n),z+rad*Math.sin(i*2*PI/n)]),mat,[-1,0,0]);
  add(Array.from({length:n},(_,i)=>[x1,y+rad*Math.cos(i*2*PI/n),z+rad*Math.sin(i*2*PI/n)]),mat,[1,0,0]);
 };
 const cylZ=(x,y,z0,z1,rad,mat,n=hi?18:10)=>{
  grid((u,t)=>[x+rad*Math.cos(u*2*PI),y+rad*Math.sin(u*2*PI),mix(z0,z1,t)],n,1,mat);
  add(Array.from({length:n},(_,i)=>[x+rad*Math.cos(i*2*PI/n),y+rad*Math.sin(i*2*PI/n),z0]),mat,[0,0,-1]);
  add(Array.from({length:n},(_,i)=>[x+rad*Math.cos(i*2*PI/n),y+rad*Math.sin(i*2*PI/n),z1]),mat,[0,0,1]);
 };

 // Cab surface evaluators.
 const face=(front,u,y,off=0)=>{const [w,zf,zr,c]=cabSection(y),x=u*(w-c),bow=.018*(1-u*u);return [x,y,front?zf+bow+off:zr-bow*.5-off];};
 const side=(s,t,y,off=0)=>{const [w,zf,zr,c]=cabSection(y);return [s*(w+.010*Math.sin(t*PI)+off),y,mix(zr+c,zf-c,t)];};
 const corner=(s,front,u,y,off=0)=>{const [w,zf,zr,c]=cabSection(y),a=u*PI/2;return [s*(w-c+(c+off)*Math.cos(a)),y,front?zf-c+(c+off)*Math.sin(a):zr+c-(c+off)*Math.sin(a)];};
 const archY=z=>Math.max(.52,cy+Math.sqrt(Math.max(0,(R+.095)**2-(z-frontAxle)**2)));
 const lowerSide=(s,u,t,off=0)=>{const z=side(s,u,.52)[2];return side(s,u,mix(archY(z),1.22,t),off);};
 const frontPatch=(front,y0,y1,l0,r0,l1,r1,mat,off,nu=hi?10:4,nv=hi?6:3)=>grid((u,t)=>face(front,mix(mix(l0,l1,t),mix(r0,r1,t),u),mix(y0,y1,t),off),nu,nv,mat,[0,0,front?1:-1]);
 const sidePatch=(s,y0,y1,l0,r0,l1,r1,mat,off,nu=hi?10:4,nv=hi?6:3)=>grid((u,t)=>side(s,mix(mix(l0,l1,t),mix(r0,r1,t),u),mix(y0,y1,t),off),nu,nv,mat,[s,0,0]);

 // 1. CAB SHELL (FUSO Super Great COE sleeper cab)
 part('cab-shell',()=>{
  for(const front of [false,true])grid((u,t)=>face(front,mix(-1,1,u),mix(.52,2.96,t)),seg,rows,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   grid((u,t)=>lowerSide(s,u,t),seg,Math.max(4,Math.round(rows*.34)),'paint',[s,0,0]);
   grid((u,t)=>side(s,u,mix(1.22,2.96,t)),seg,Math.round(rows*.66),'paint',[s,0,0]);
   for(const front of [false,true])grid((u,t)=>corner(s,front,u,mix(.52,2.96,t)),around,rows,'paint',[s,0,front?1:-1]);
   // Matte-black pressed wheel-arch flare & lower entry step recess.
   const n=hi?28:12;
   for(let k=0;k<n;k++){
    const u0=k/n,u1=(k+1)/n,zm=side(s,(u0+u1)/2,.52)[2];
    if(archY(zm)<.53)continue;
    const pt=(u,t,o)=>{const p=lowerSide(s,u,t,o);return p;};
    add([pt(u0,0,.028),pt(u1,0,.028),pt(u1,.12,.034),pt(u0,.12,.034)],'bumper',[s,0,0]);
   }
   // Two-tier heavy truck cab entry steps in front of the front wheel arch.
   box(s>0?.86:-1.18,s>0?1.18:-.86,.52,.57,4.42,4.96,'underbody');
   box(s>0?.90:-1.16,s>0?1.16:-.90,.74,.79,4.44,4.92,'chromeDark');
   box(s>0?.94:-1.15,s>0?1.15:-.94,.52,.98,4.40,4.44,'underbody');
   box(s>0?.94:-1.15,s>0?1.15:-.94,.52,.98,4.93,4.97,'underbody');
   // Front mudflap behind front tire.
   box(s>0?.82:-1.19,s>0?1.19:-.82,.26,.92,3.16,3.20,'rubber');
  }
  // Crowned cab roof cap + cab underside.
  const roofY=2.96,[w,zf,zr,c]=cabSection(roofY),ctr=[0,roofY+.035,(zf+zr)/2];
  const cap=(fn,n)=>{for(let i=0;i<n;i++){const a=fn(i/n),d=fn((i+1)/n);add([ctr,a,d],'paintHi',[0,1,0]);}};
  for(const front of [false,true])cap(u=>face(front,mix(-1,1,u),roofY),seg);
  for(const s of [-1,1]){cap(u=>side(s,u,roofY),seg);for(const front of [false,true])cap(u=>corner(s,front,u,roofY),around);}
  box(-1.05,1.05,.52,.56,2.96,5.15,'underbody');
 });

 // 2. AERODYNAMIC ROOF WIND DEFLECTOR & SIDE FAIRINGS
 part('wind-deflector',()=>{
  const nu=hi?14:6,nv=hi?12:5;
  const defPt=(u,t)=>{
   // t=0 at front edge on cab roof (z=4.74, y=2.96), t=1 at rear edge matching cargo box (z=2.94, y=3.39).
   const z=mix(4.74,2.94,t),hw=mix(.94,1.15,Math.pow(t,.7));
   const y=2.96+.43*Math.sin(t*PI/2);
   const x=u*hw,crown=.045*(1-u*u)*(1-t*.5);
   return [x,y+crown,z];
  };
  grid((u,t)=>defPt(mix(-1,1,u),t),nu,nv,'paintHi',[0,1,0]);
  // Side triangular walls of wind deflector + back closure.
  for(const s of [-1,1]){
   grid((u,t)=>{const p=defPt(s,t);return [p[0],mix(2.96,p[1],u),p[2]];},1,nv,'paint',[s,0,0]);
   // Cab rear-side vertical air deflector bridging cab to cargo box.
   box(s>0?1.12:-1.20,s>0?1.20:-1.12,1.15,3.34,2.82,2.97,'paint');
  }
  grid((u,t)=>{const p=defPt(mix(-1,1,u),1);return [p[0],mix(2.96,p[1],t),p[2]];},nu,1,'paintDark',[0,0,-1]);
 });

 // 3. WINDSHIELD, SUN VISOR, WIPERS & ROOF MARKER LAMPS
 part('windshield',()=>{
  frontPatch(true,1.93,2.78,-.985,.985,-.94,.94,'pillar',.018);
  frontPatch(true,1.965,2.745,-.95,.95,-.90,.90,'glass',.030);
  frontPatch(true,2.60,2.72,-.86,.86,-.83,.83,'glassReflect',.033,8,2);
  // Triple heavy-truck wipers parked at base of windshield.
  for(const x of [-.56,0,.56]){
   frontPatch(true,1.995,2.018,x-.22,x+.22,x-.21,x+.23,'black',.038,4,1);
   frontPatch(true,1.955,2.005,x-.025,x+.01,x+.04,x+.075,'bumper',.038,1,2);
  }
  // Exterior aerodynamic sun visor above windshield + 5 amber roof clearance lamps.
  const visor=(u,t)=>{const x=u*1.04,y=mix(2.86,2.79,t),z=mix(4.95,5.12,t)-.04*u*u;return [x,y,z];};
  grid((u,t)=>visor(mix(-1,1,u),t),hi?12:5,2,'bumper',[0,1,1]);
  grid((u,t)=>{const p=visor(mix(-1,1,u),t);return [p[0],p[1]-.022,p[2]];},hi?12:5,2,'black',[0,-1,0]);
  for(const x of [-.86,-.18,0,.18,.86])box(x-.042,x+.042,2.85,2.89,4.96,5.03,'amberLamp');
 });

 // 4. CAB DOORS, FUSO STEPPED-BELTLINE SIDE GLASS & SLEEPER QUARTER WINDOW
 part('cab-doors',()=>{
  for(const s of [-1,1]){
   // Main door window with FUSO Super Great's signature front downward dip for kerb visibility.
   const winY0=u=>u>.55?mix(1.94,1.72,(u-.55)/.45):1.94;
   const doorWin=(u0,u1,inset,mat,off)=>{
    grid((u,t)=>{
     const T=mix(u0,u1,u),yLo=winY0(T)+inset,yHi=2.74-inset;
     return side(s,T,mix(yLo,yHi,t),off);
    },hi?12:5,hi?6:3,mat,[s,0,0]);
   };
   doorWin(.33,.96,0,'pillar',.018);
   doorWin(.355,.935,.03,'glass',.030);
   // Sleeper quarter window behind the door.
   sidePatch(s,1.98,2.62,.07,.27,.07,.27,'pillar',.018,4,3);
   sidePatch(s,2.01,2.59,.09,.25,.09,.25,'glass',.028,4,3);
   // Door panel seams, vertical door handle, lower rub strip, and cab rear grab handle.
   sidePatch(s,1.18,2.76,.315,.326,.315,.326,'panelGap',.022,1,8);
   sidePatch(s,1.35,1.52,.36,.41,.36,.41,'black',.028,2,2);
   sidePatch(s,1.16,1.22,.05,.96,.05,.96,'bumper',.020,8,1);
   // Side amber turn repeater lamp below door beltline.
   sidePatch(s,1.26,1.33,.72,.83,.72,.83,'amberLamp',.028,2,1);
   // Vertical stainless grab handle behind cab door.
   cylX(s*1.19,s*1.23,1.55,3.04,.014,'chrome',8);
   cylX(s*1.19,s*1.23,2.05,3.04,.014,'chrome',8);
   box(s>0?1.215:-1.245,s>0?1.245:-1.215,1.55,2.05,3.025,3.055,'chrome');
  }
 });

 // 5. FRONT FASCIA (FUSO Super Great Black Belt V-grille + bumper-mounted LED headlamps)
 part('front-fascia',()=>{
  // Iconic FUSO "Black Belt" V-shaped dark grille surround.
  frontPatch(true,1.15,1.88,-.62,.62,-.88,.88,'black',.020,10,6);
  frontPatch(true,1.19,1.84,-.56,.56,-.82,.82,'grille',.030,10,6);
  // Horizontal grille slats inside the V-frame.
  for(let k=0;k<6;k++){
   const y=1.24+k*.10,t=(y-1.19)/.65,hw=mix(.54,.79,t);
   frontPatch(true,y,y+.026,-hw,hw,-hw,hw,'grilleSlat',.038,8,1);
  }
  // Upper chrome/silver accent bar across the Black Belt + center emblem diamond plate.
  frontPatch(true,1.76,1.815,-.80,.80,-.82,.82,'chrome',.040,10,1);
  frontPatch(true,1.62,1.72,-.09,.09,-.09,.09,'chrome',.042,2,2);
  // Corner aerodynamic air-curtain scoops flanking the grille.
  for(const s of [-1,1]){
   const a=Math.min(s*.84,s*.97),c=Math.max(s*.84,s*.97);
   frontPatch(true,1.22,1.78,a,c,a,c,'black',.022,2,4);
  }
  // Heavy 3-piece front bumper with integrated wide rectangular LED headlamp clusters.
  frontPatch(true,.52,1.03,-1.00,1.00,-1.00,1.00,'bumper',.024,10,4);
  frontPatch(true,.56,.99,-.48,.48,-.52,.52,'grille',.030,6,3);
  frontPatch(true,.66,.80,-.24,.24,-.24,.24,'plateFrame',.038,3,2);
  frontPatch(true,.675,.785,-.22,.22,-.22,.22,'plate',.044,3,2);
  // Radar sensor box below plate (ABA6 active brake assist).
  frontPatch(true,.56,.64,-.12,.12,-.12,.12,'black',.040,2,1);
  for(const s of [-1,1]){
   const pair=(y0,y1,u0,u1,mat,o)=>frontPatch(true,y0,y1,Math.min(s*u0,s*u1),Math.max(s*u0,s*u1),Math.min(s*u0,s*u1),Math.max(s*u0,s*u1),mat,o,4,2);
   pair(.69,.90,.58,.98,'lampHousing',.034);
   pair(.71,.88,.60,.96,'head',.042);
   pair(.845,.875,.61,.95,'ledWhite',.048);
   pair(.72,.83,.62,.80,'lensSilver',.046);
   pair(.72,.83,.84,.95,'amberLamp',.048);
   // Lower bumper fog lamp.
   pair(.56,.65,.68,.84,'lampHousing',.034);
   pair(.575,.635,.70,.82,'head',.042);
  }
  // Front Underrun Protection (FUP) steel bar below bumper.
  box(-1.08,1.08,.38,.48,5.10,5.23,'chromeDark');
 });

 // 6. HEAVY-DUTY TWIN-ARM MIRRORS + PASSENGER KERB MIRROR
 part('mirrors',()=>{
  for(const s of [-1,1]){
   const xIn=s*1.14,xOut=s*1.41;
   // Upper & lower tubular steel brackets.
   box(Math.min(xIn,xOut),Math.max(xIn,xOut),2.56,2.595,4.78,4.83,'black');
   box(Math.min(xIn,xOut),Math.max(xIn,xOut),1.98,2.015,4.80,4.85,'black');
   box(s>0?1.38:-1.42,s>0?1.42:-1.38,1.98,2.595,4.79,4.84,'black');
   // Tall main mirror + lower wide-angle convex mirror.
   box(s>0?1.35:-1.47,s>0?1.47:-1.35,2.14,2.55,4.76,4.87,'black');
   add([[s*1.36,2.16,4.755],[s*1.46,2.16,4.755],[s*1.46,2.53,4.755],[s*1.36,2.53,4.755]],'mirror',[0,0,-1]);
   box(s>0?1.36:-1.46,s>0?1.46:-1.36,1.93,2.11,4.77,4.86,'black');
   add([[s*1.37,1.95,4.765],[s*1.45,1.95,4.765],[s*1.45,2.09,4.765],[s*1.37,2.09,4.765]],'mirror',[0,0,-1]);
  }
  // Taiwan LHD right-side (+x) forward-reaching kerb/blind-spot mirror.
  box(1.10,1.36,2.70,2.735,4.96,5.28,'black');
  box(1.24,1.40,2.58,2.72,5.24,5.34,'black');
 });

 // 7. LADDER-FRAME CHASSIS, FUEL/AIR TANKS, SIDE GUARDS & REAR BUMPER (RUPD)
 part('chassis',()=>{
  // Main twin C-channel chassis rails + sub-frame rails supporting cargo box.
  for(const s of [-1,1]){
   const x=s*.43;
   box(x-.075,x+.075,.78,1.06,r+.10,f-.18,'underbody');
   box(x-.06,x+.06,1.06,1.12,r+.04,2.74,'chromeDark');
  }
  for(const z of [-4.8,-3.9,-2.52,-1.0,.4,1.8,2.85,4.3])box(-.46,.46,.82,1.02,z-.08,z+.08,'underbody');
  // Axles & differential housings.
  for(const z of axles)cylX(-.92,.92,cy,z,.075,'underbody',hi?14:8);
  for(const z of [rearAxle1,rearAxle2])cylX(-.20,.20,cy,z,.175,'underbody',hi?14:8);
  // Left side (-x): large aluminum diesel tank + AdBlue tank.
  box(-1.14,-.52,.50,.96,.55,2.05,'chrome','chromeDark');
  for(const z of [.78,1.30,1.82])box(-1.155,-.51,.49,.97,z-.025,z+.025,'black');
  box(-1.10,-.62,.54,.92,2.14,2.56,'bumper');
  // Right side (+x): heat-stained/rusty DPF muffler box, dusty battery box, twin cylindrical air tanks.
  box(.54,1.12,.52,.94,1.35,2.45,'truckRust','chromeDark');
  box(.54,1.12,.56,.90,.55,1.22,'truckSoot');
  cylZ(.84,.66,-.75,.42,.135,'underbody',hi?14:8);
  cylZ(.84,.88,-.75,.42,.135,'underbody',hi?14:8);
  // Behind-cab air intake snorkel (right side).
  box(.72,.96,1.35,2.92,2.80,2.91,'black');
  // Side Underrun Protection Guards (防捲入側護欄) on both sides between front & rear tandem.
  for(const s of [-1,1]){
   const x1=s>0?1.13:-1.18,x2=s>0?1.18:-1.13;
   for(const y of [.46,.68])box(x1,x2,y,y+.095,-1.08,2.68,'truckDust','chrome');
   for(const z of [-.90,.05,1.00,1.95,2.55])box(s>0?.52:-1.15,s>0?1.15:-.52,.44,.82,z-.03,z+.03,'underbody');
   // Rear overhang side guard behind tandem wheels.
   for(const y of [.48,.68])box(x1,x2,y,y+.085,r+.16,-3.88,'truckGrime','truckDust');
   // Tandem rear wheel arches / fenders + rear mudflap.
   box(s>0?.56:-1.22,s>0?1.22:-.56,1.06,1.11,-3.82,-1.20,'truckSoot');
   box(s>0?.58:-1.21,s>0?1.21:-.58,.32,1.08,-3.86,-3.82,'tireDust');
   box(s>0?.58:-1.21,s>0?1.21:-.58,.52,1.08,-1.24,-1.20,'tireDust');
  }
  // Rear Underrun Protection Device (RUPD 後防撞桿) + heavy-duty 3-chamber LED tail lamps + rear plate.
  box(-1.14,1.14,.42,.55,r+.04,r+.16,'truckGrime','truckDust');
  for(const s of [-1,1]){
   box(s*.45-.05,s*.45+.05,.46,.84,r+.12,r+.30,'underbody');
   // 3-chamber rectangular LED tail lamp cluster mounted under rear box sill.
   const x0=s>0?.58:-1.12,x1=s>0?1.12:-.58;
   box(x0,x1,.66,.86,r+.02,r+.14,'lampHousing');
   const segW=(x1-x0)/3;
   const lamp=(k,mat)=>add([[x0+k*segW+.015,.685,r+.012],[x0+(k+1)*segW-.015,.685,r+.012],[x0+(k+1)*segW-.015,.835,r+.012],[x0+k*segW+.015,.835,r+.012]],mat,[0,0,-1]);
   lamp(s>0?0:2,'reverse');
   lamp(1,'tail');
   lamp(s>0?2:0,'amberLamp');
   add([[x0+segW+.025,.74,r+.008],[x0+2*segW-.025,.74,r+.008],[x0+2*segW-.025,.78,r+.008],[x0+segW+.025,.78,r+.008]],'ledRed',[0,0,-1]);
  }
  // Rear license plate + reflector stripes on RUPD.
  box(-.24,.24,.66,.84,r+.06,r+.12,'plateFrame');
  add([[-.22,.68,r+.054],[.22,.68,r+.054],[.22,.82,r+.054],[-.22,.82,r+.054]],'plate',[0,0,-1]);
  for(const s of [-1,1])add([[s*.72,.44,r+.035],[s*1.08,.44,r+.035],[s*1.08,.53,r+.035],[s*.72,.53,r+.035]],'reflector',[0,0,-1]);
 });

 // 8. 26-FT CORRUGATED ALUMINUM CARGO BOX (鋁合金密閉式廂型貨斗)
 part('cargo-box',()=>{
  const z0=r,z1=2.77,y0=1.12,y1=H;
  // Main aluminum box body.
  box(-B,B,y0,y1,z0,z1,'cargo','cargoGrime');
  // Extruded aluminum top & bottom rub rails and corner posts.
  for(const s of [-1,1]){
   const xIn=s>0?B-.02:-B-.018,xOut=s>0?B+.018:-B+.02;
   box(xIn,xOut,y0,y0+.095,z0-.005,z1+.005,'truckDust');
   box(xIn,xOut,y1-.085,y1+.008,z0-.005,z1+.005,'chromeDark');
   box(xIn,xOut,y0,y1,z0-.006,z0+.075,'truckDust');
   box(xIn,xOut,y0,y1,z1-.075,z1+.006,'chrome');
   // Vertical corrugated panel ribs along cargo box side.
   const step=hi?.32:.64;
   for(let z=z0+.24;z<z1-.20;z+=step){
    add([[s*(B+.010),y0+.10,z],[s*(B+.010),y1-.09,z],[s*(B+.010),y1-.09,z+.024],[s*(B+.010),y0+.10,z+.024]],'cargoLine',[s,0,0]);
   }
   // Side amber marker lamps along bottom rub rail + top clearance lamps.
   for(const z of [z0+.65,z0+2.6,z0+4.6,z1-.65])box(s>0?B:-(B+.028),s>0?B+.028:-B,y0+.02,y0+.07,z-.06,z+.06,'amberLamp');
   box(s>0?B-.03:-(B+.022),s>0?B+.022:-(B-.03),y1-.07,y1-.01,z0-.015,z0+.08,'reflector');
   box(s>0?B-.03:-(B+.022),s>0?B+.022:-(B-.03),y1-.07,y1-.01,z1-.08,z1+.015,'amberLamp');
  }
  // Rear double swing doors: center vertical split, 4 cam-lock rods, latches, hinges, dock bumpers.
  box(-B,B,y0,y0+.095,z0-.018,z0+.02,'truckGrime');
  box(-B,B,y1-.085,y1+.008,z0-.018,z0+.02,'chromeDark');
  add([[-.014,y0+.09,z0-.010],[.014,y0+.09,z0-.010],[.014,y1-.08,z0-.010],[-.014,y1-.08,z0-.010]],'panelGap',[0,0,-1]);
  for(const x of [-.72,-.22,.22,.72]){
   box(x-.018,x+.018,y0+.10,y1-.10,z0-.042,z0-.012,'chromeDark');
   box(x-.035,x+.035,y0+.32,y0+.58,z0-.056,z0-.024,'truckRust');
  }
  for(const s of [-1,1]){
   for(const y of [y0+.32,y0+.95,y0+1.58,y1-.28])box(s>0?B-.12:-B+.02,s>0?B-.02:-B+.12,y-.035,y+.035,z0-.036,z0-.005,'chromeDark');
   // Rubber dock bumpers at rear bottom corners.
   box(s>0?B-.22:-B+.06,s>0?B-.06:-B+.22,y0-.02,y0+.10,z0-.075,z0+.005,'tireDust');
  }
 });

 // 9. HIGHWAY WEATHERING, ROAD SPRAY, TUNNEL SOOT & RAIN STREAKS
 part('weathering',()=>{
  const z0=r,z1=2.77,y0=1.12,y1=H;
  for(const s of [-1,1]){
   const xs=s*(B+.013);
   // Layered lower cargo-box road grime & mud spray (heaviest over & behind rear tandem wheels).
   const nz=24;
   for(let i=0;i<nz;i++){
    const za=mix(z0+.08,z1-.08,i/nz),zb=mix(z0+.08,z1-.08,(i+1)/nz),zm=(za+zb)/2;
    const wheelKick=Math.exp(-(((zm+3.4)/1.2)**2))*.46+Math.exp(-(((zm+1.8)/1.1)**2))*.30+Math.exp(-(((zm-2.3)/.9)**2))*.22;
    const wave=.07*Math.sin(zm*2.7+s)+.04*Math.cos(zm*5.3);
    const hHi=y0+.34+wheelKick+wave,hLo=y0+.18+wheelKick*.65+wave*.5;
    add([[xs,y0+.095,za],[xs,y0+.095,zb],[xs,hHi,zb],[xs,hHi,za]],'cargoGrime',[s,0,0]);
    add([[xs+s*.003,y0+.095,za],[xs+s*.003,y0+.095,zb],[xs+s*.003,hLo,zb],[xs+s*.003,hLo,za]],'truckGrime',[s,0,0]);
   }
   // Vertical rain-streak grime dripping from roof rail down cargo box sides.
   const streaks=[-4.85,-4.35,-3.65,-2.95,-2.10,-1.45,-.65,.15,.95,1.65,2.25];
   for(let k=0;k<streaks.length;k++){
    const z=streaks[k],len=.38+((k*37)%10)*.075,w=.09+((k*19)%5)*.025;
    add([[xs+s*.002,y1-.085,z-w],[xs+s*.002,y1-.085,z+w],[xs+s*.002,y1-.085-len,z+w*.45],[xs+s*.002,y1-.085-len,z-w*.45]],'cargoStreak',[s,0,0]);
   }
   // Cab lower door mud splash & wheel-arch road grime.
   sidePatch(s,1.02,1.34,.04,.54,.04,.46,'truckDust',.016,6,2);
   sidePatch(s,.96,1.18,.04,.38,.04,.30,'truckGrime',.022,5,2);
   // Subtle soot along rear edge of cab and side air deflector.
   box(s>0?1.13:-1.206,s>0?1.206:-1.13,1.15,2.05,2.815,2.975,'cargoGrime');
  }
  // Rear double doors: heavy wet-highway spray mist & tunnel exhaust soot on lower half.
  const zr=z0-.013;
  add([[-B+.08,y0+.095,zr],[B-.08,y0+.095,zr],[B-.08,y0+1.05,zr],[-B+.08,y0+1.05,zr]],'cargoGrime',[0,0,-1]);
  add([[-B+.08,y0+.095,zr-.004],[B-.08,y0+.095,zr-.004],[B-.08,y0+.62,zr-.004],[-B+.08,y0+.62,zr-.004]],'truckGrime',[0,0,-1]);
  add([[-B+.12,y0+.095,zr-.007],[B-.12,y0+.095,zr-.007],[B-.12,y0+.32,zr-.007],[-B+.12,y0+.32,zr-.007]],'truckSoot',[0,0,-1]);
  // Top rear roof-edge soot & water drip streaks.
  for(const x of [-.95,-.52,.04,.56,.92])add([[x-.07,y1-.085,zr-.003],[x+.07,y1-.085,zr-.003],[x+.03,y1-.55,zr-.003],[x-.03,y1-.55,zr-.003]],'cargoStreak',[0,0,-1]);
  // Front cab lower road dust & tunnel grime on bumper skirt and wind-deflector leading edge.
  frontPatch(true,.52,.66,-.98,.98,-.96,.96,'truckGrime',.028,8,2);
  frontPatch(true,1.03,1.16,-.92,.92,-.90,.90,'truckDust',.015,8,2);
  // Roof wind deflector tunnel soot band along leading lip.
  const nu=hi?12:5;
  grid((u,t)=>{
   const U=mix(-1,1,u),z=mix(4.74,4.28,t),hw=mix(.94,1.02,t),y=2.965+.43*Math.sin(t*.26*PI/2)+.045*(1-U*U);
   return [U*hw,y+.006,z];
  },nu,3,'cargoGrime',[0,1,0]);
 });

 // 10. 10-WHEEL 295/80R22.5 TIRES (Single front steer + Dual tandem rear drive, dusty sidewalls)
 part('wheels',()=>{
  const n=ultra?48:hi?24:12;
  const buildTire=(cx,cz,side,width,isFront)=>{
   const pt=(a,r,off)=>[cx+side*off,cy+Math.cos(a)*r,cz+Math.sin(a)*r];
   const hw=width/2,ring=[[-hw,.64],[-hw*.96,.84],[-hw*.80,.98],[-hw*.58,1],[hw*.58,1],[hw*.80,.98],[hw*.96,.84],[hw,.64]];
   for(let k=0;k<ring.length-1;k++)for(let i=0;i<n;i++){
    const a=i*2*PI/n,c=(i+1)*2*PI/n,[o,rr]=ring[k],[o2,rr2]=ring[k+1];
    add([pt(a,R*rr,o),pt(c,R*rr,o),pt(c,R*rr2,o2),pt(a,R*rr2,o2)],k===3?'tread':k>=4?'tireDust':'rubber');
   }
   const disc=(r,o,mat,sDir=side)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),mat,[sDir,0,0]);
   disc(R*.64,-hw-.002,'rubber',-side);
   disc(R*.64,hw+.002,'tireDust',side);
   if(hi)for(let i=0;i<n;i+=2){const a=i*2*PI/n;add([pt(a,R*1.003,-hw*.52),pt(a+.04,R*1.003,-hw*.52),pt(a+.08,R*1.003,hw*.52),pt(a+.04,R*1.003,hw*.52)],'treadGroove');}
   // Heavy-duty 22.5" aluminum rim (slightly road-dusted brake/hub patina).
   if(isFront){
    disc(R*.57,hw+.010,'truckDust',side);
    disc(R*.50,hw+.016,'rimDark',side);
    disc(R*.45,hw+.022,'rim',side);
    disc(R*.20,hw+.045,'chromeDark',side);
    disc(R*.12,hw+.060,'truckRust',side);
    for(let i=0;i<10;i++){const a=i*2*PI/10;
     add(Array.from({length:6},(_,j)=>{const t=j*2*PI/6;return [cx+side*(hw+.026),cy+R*.35*Math.cos(a)+.026*Math.cos(t),cz+R*.35*Math.sin(a)+.026*Math.sin(t)];}),'rimDark',[side,0,0]);
    }
   }else{
    disc(R*.57,hw+.008,'truckDust',side);
    disc(R*.48,hw-.040,'rimDark',side);
    disc(R*.38,hw-.035,'truckDust',side);
    disc(R*.18,hw+.015,'truckSoot',side);
    disc(R*.11,hw+.030,'truckRust',side);
   }
  };
  for(const s of [-1,1]){
   // Front steer single tire.
   buildTire(s*1.03,frontAxle,s,.30,true);
   // Rear tandem dual tires (outer + inner, zero overlap).
   for(const z of [rearAxle1,rearAxle2]){
    buildTire(s*1.05,z,s,.28,false);
    buildTire(s*.72,z,s,.28,false);
   }
  }
 });

 return {faces:b.faces,precision:'FUSO SUPER GREAT',axles,bt:.90,R,plateFront:.73,plateRear:.75};
}
