// Original cab-over light truck, authored from Taiwan Suzuki Carry's public
// dimensional drawing and visible exterior. Coordinates in metres; +z forward.
// Unlike the passenger-car loft, this has a continuous painted cab, wheel
// openings, separate inset window skins and a ladder-frame tray.
const PI=Math.PI, mix=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// [height, half-width, front, rear, horizontal corner fillet].
const CAB=[
 [.40,.766,2.055,.515,.112],[.47,.847,2.088,.506,.122],
 [.65,.866,2.088,.504,.105],[.82,.872,2.092,.501,.085],
 [1.02,.881,2.078,.499,.090],[1.15,.869,2.045,.500,.116],
 [1.26,.862,2.015,.505,.115],[1.49,.842,1.888,.512,.105],
 [1.72,.809,1.761,.521,.104],[1.79,.803,1.709,.537,.105],
 [1.85,.773,1.662,.566,.110],[1.89,.706,1.610,.625,.100],
 [1.905,.545,1.530,.725,.082]
];
// Monotone cubic interpolation; no bulges beyond dimensional control samples.
function section(y){
 let i=0;while(i<CAB.length-2&&y>CAB[i+1][0])i++;
 const a=CAB[i],b=CAB[i+1],p=CAB[Math.max(0,i-1)],q=CAB[Math.min(CAB.length-1,i+2)],h=b[0]-a[0],t=clamp((y-a[0])/h,0,1);
 return a.slice(1).map((v,k)=>{k++;const d=(b[k]-v)/h,dp=(v-p[k])/Math.max(.001,a[0]-p[0]),dq=(q[k]-b[k])/Math.max(.001,q[0]-b[0]),tangent=(x,z)=>x*z>0?2*x*z/(x+z):0;
  return clamp((2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*h*tangent(dp,d)+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*h*tangent(d,dq),Math.min(v,b[k]),Math.max(v,b[k]));
 });
}
export function carryMesh(v,d,detail,b){
 const ultra=detail==='ultra',high=!!detail,R=(.165*.8+.3302/2),cy=R+.003,frontAxle=d.length/2-d.frontOverhang,rearAxle=frontAxle-d.wheelbase,axles=[rearAxle,frontAxle],end=d.length/2;
 const segments=ultra?82:high?17:5,rows=ultra?101:high?24:13,around=ultra?27:high?6:3;
 const part=(name,fn)=>{const i=b.faces.length;fn();for(let j=i;j<b.faces.length;j++)b.faces[j].part=name;};
 const add=(p,m)=>b.add(p,m,true);
 const grid=(fn,nu,nv,mat)=>{let prev;for(let j=0;j<=nv;j++){const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],mat);prev=row;}};
 const face=(front,u,y,off=0)=>{const [w,f,r,c]=section(y),x=u*(w-c),bow=.012*(1-u*u);return [x,y,front?f+bow+off:r-bow-off];};
 const side=(s,t,y,off=0)=>{const [w,f,r,c]=section(y);return [s*(w+.012*Math.sin(t*PI)+off),y,mix(r+c,f-c,t)];};
 const arch=y=>Math.max(.40,cy+Math.sqrt(Math.max(0,(R+.052)**2-(y-frontAxle)**2)));
 const yr=(a,c,t)=>mix(a,c,t);
 // A strip following the lower side boundary gives the arch its real pressed edge.
 const lower=(s,u,t)=>{const z=side(s,u,.40)[2];return side(s,u,mix(arch(z),.86,t));};
 // The painted skin is complete below and around windows. No greenhouse
 // spanning the roof and no generic passenger-car beltline.
 part('cab-shell',()=>{
  for(const front of [false,true])grid((u,t)=>face(front,mix(-1,1,u),yr(.4,1.905,t)),segments,rows,'paint');
  for(const s of [-1,1]){
   grid((u,t)=>lower(s,u,t),segments,Math.max(3,Math.round(rows*.27)),'paint');
   grid((u,t)=>side(s,u,yr(.86,1.905,t)),segments,Math.round(rows*.73),'paint');
   for(const front of [false,true])grid((u,t)=>{const y=yr(.40,1.905,t),[w,f,r,c]=section(y),a=u*PI/2;return [s*(w-c+c*Math.cos(a)),y,(front?f-c+c*Math.sin(a):r+c-c*Math.sin(a))];},around,rows,'paint');
  }
  // Small crown and underside closing the cab.
  const roofY=1.905, [w,f,r,c]=section(roofY),ctr=[0,roofY,(f+r)/2];
  const cap=(fn,n)=>{for(let i=0;i<n;i++){const a=fn(i/n),c=fn((i+1)/n),cross=(a[2]-ctr[2])*(c[0]-ctr[0])-(a[0]-ctr[0])*(c[2]-ctr[2]);add(cross>0?[ctr,a,c]:[ctr,c,a],'paint');}};
  for(const front of [false,true])cap(u=>face(front,mix(-1,1,u),roofY),segments);
  for(const s of [-1,1]){
   cap(u=>side(s,u,roofY),segments);
   for(const front of [false,true])cap(u=>[s*(w-c+c*Math.cos(u*PI/2)),roofY,front?f-c+c*Math.sin(u*PI/2):r+c-c*Math.sin(u*PI/2)],around);
  }
  b.box(-.66,.66,.40,.43,.52,2.05,'underbody');
 });
 // Trace together glass and rubber aperture with the same 3D surface.
 const frontPatch=(front,y0,y1,l0,r0,l1,r1,mat,off,nu=high?13:4,nv=high?10:4)=>grid((u,t)=>face(front,mix(mix(l0,l1,t),mix(r0,r1,t),u),mix(y0,y1,t),off),nu,nv,mat);
 const sidePatch=(s,y0,y1,l0,r0,l1,r1,mat,off,nu=high?13:4,nv=high?9:4)=>grid((u,t)=>side(s,mix(mix(l0,l1,t),mix(r0,r1,t),u),mix(y0,y1,t),off),nu,nv,mat);
 part('windshield',()=>{
  frontPatch(true,1.205,1.775,-.985,.985,-.935,.935,'pillar',.019);
  frontPatch(true,1.231,1.749,-.948,.948,-.892,.892,'glass',.031);
  // Thin wiper blades and their parked angled arms. Dark rubber, not fake printed decal.
  for(const k of [-1,1]){const x=k*.42;
   frontPatch(true,1.25,1.269,x-.28,x+.27,x-.26,x+.28,'black',.037,4,1);
   frontPatch(true,1.221,1.263,x-.04,x+.005,x+.09,x+.135,'bumper',.037,1,3);
  }
 });
 part('cab-doors',()=>{
  for(const s of [-1,1]){
   sidePatch(s,1.11,1.775,.045,.96,.088,.84,'pillar',.022);
   sidePatch(s,1.138,1.747,.072,.932,.118,.812,'glass',.035);
   // Stamped metal below the window, door perimeter, handle and lower step.
   const seam=(a,c)=>{const dx=c[0]-a[0],dy=c[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)*16));grid((u,t)=>{const T=mix(a[0],c[0],t),Y=mix(a[1],c[1],t);return side(s,T+(dy?mix(-.004,.004,u):0),Y+(dy?0:mix(-.006,.006,u)),.031);},1,n,'panelGap');};
   seam([.041,.68],[.041,1.76]);seam([.04,1.78],[.87,1.78]);seam([.96,1.12],[.95,.83]);seam([.041,.68],[.22,.66]);
   sidePatch(s,1.041,1.094,.10,.25,.10,.25,'lampHousing',.022,3,2);
   sidePatch(s,1.065,1.082,.12,.23,.12,.23,'black',.030,3,1);
   sidePatch(s,.91,.927,.06,.93,.06,.93,'paintHi',.013,high?14:3,2);
   // Embossed arch lip follows the wheel opening itself instead of drawing over the wheel.
   const n=high?32:12;
   for(let k=0;k<n;k++){const u=k/n,u1=(k+1)/n;if(arch(side(s,(u+u1)/2,.40)[2])<.402)continue;
    const pt=(t,y)=>{const p=lower(s,t,y);p[0]+=s*.009;return p;};
    add([pt(u,0),pt(u1,0),pt(u1,.060),pt(u,.060)],'paintHi');
   }
   b.box(s>0?.66:-.822,s>0?.822:-.66,.37,.424,.57,.99,'underbody');
  }
 });
 part('rear-window',()=>{
  frontPatch(false,1.28,1.677,-.80,.80,-.75,.75,'pillar',.015);
  frontPatch(false,1.305,1.652,-.76,.76,-.70,.70,'glass',.024);
  // Pressed vertical reinforcement lines on the lower cab back.
  for(const x of [-.44,.44])frontPatch(false,.79,1.19,x-.026,x+.026,x-.026,x+.026,'paintHi',.016,2,high?8:2);
 });
 part('mirrors',()=>{
  for(const s of [-1,1]){
   const x=s*.83; b.box(Math.min(x,s*1.01),Math.max(x,s*1.01),1.27,1.302,1.814,1.87,'bumper');
   const xm=s*1.005,yc=1.349,zf=1.925,zr=1.75;
   const mirrorRing=(z,scale)=>Array.from({length:high?24:12},(_,i)=>{const a=i*2*PI/(high?24:12),p=n=>Math.sign(n)*Math.pow(Math.abs(n),.48);return [xm+.076*scale*p(Math.cos(a)),yc+.126*scale*p(Math.sin(a)),z];});
   b.ringMesh([mirrorRing(zr,.83),mirrorRing(zr+.021,1),mirrorRing(zf-.030,.96),mirrorRing(zf,.69)],()=> 'black','mirror','bumper');
   add(mirrorRing(zr-.003,.74),'mirror');
  }
 });
 part('front-fascia',()=>{
  // Taiwan Carry: one horizontal dark grille aligned with rectangular lamp
  // clusters; substantial painted lower bumper with round fog lamps.
  frontPatch(true,.795,1.005,-.995,.995,-.995,.995,'lampHousing',.024);
  frontPatch(true,.823,.981,-.57,.57,-.57,.57,'grille',.033);
  for(let k=0;k<(high?4:2);k++)frontPatch(true,.828+k*.034,.836+k*.034,-.55,.55,-.55,.55,'grilleSlat',.045,8,1);
  for(const s of [-1,1]){
   const pair=(lo,hi,a,c,m,o)=>frontPatch(true,lo,hi,Math.min(s*a,s*c),Math.max(s*a,s*c),Math.min(s*a,s*c),Math.max(s*a,s*c),m,o,4,3);
   pair(.809,.994,.58,.998,'lampHousing',.035);
   pair(.822,.982,.598,.982,'head',.045);
   pair(.837,.961,.62,.79,'lensSilver',.049);
   pair(.837,.866,.826,.964,'amberLamp',.052);
   pair(.962,.978,.607,.974,'ledWhite',.053);
   if(high)for(let i=0;i<5;i++)pair(.881,.948,.624+i*.066,.632+i*.066,'lensSilver',.054);
   const disk=(x,y,rx,ry,mat,o)=>add(Array.from({length:high?24:10},(_,i)=>{const t=2*PI*i/(high?24:10);return face(true,x+rx*Math.cos(t),y+ry*Math.sin(t),o);}),mat);
   disk(s*.76,.604,.105,.079,'lampHousing',.024);disk(s*.76,.604,.074,.056,'head',.037);
  }
  frontPatch(true,.472,.547,-.65,.65,-.69,.69,'grille',.016);
  frontPatch(true,.545,.686,-.325,.325,-.325,.325,'plateFrame',.026);
  frontPatch(true,.557,.673,-.300,.300,-.300,.300,'plate',.036);
  frontPatch(true,1.089,1.099,-.94,.94,-.94,.94,'panelGap',.022,12,1);
 });
 // Independent ladder frame, axle and suspension visually support the tray.
 part('chassis',()=>{
  for(const s of [-1,1]){
   const x=s*.42;b.box(x-.087,x+.087,.425,.588,-1.99,1.96,'underbody');
   b.box(x-.065,x+.065,.29,.38,rearAxle-.59,rearAxle+.61,'underbody');
   b.box(x-.040,x+.040,.25,.31,rearAxle-.42,rearAxle+.43,'chromeDark');
  }
  for(const z of [-1.85,-1.22,-.24,.43,1.36])b.box(-.52,.52,.432,.55,z-.078,z+.078,'underbody');
  const cylinder=(x0,x1,y,z,r,mat,n=high?24:10)=>grid((u,t)=>[mix(x0,x1,t),y+r*Math.cos(u*2*PI),z+r*Math.sin(u*2*PI)],n,1,mat);
  for(const z of axles)cylinder(-.73,.73,cy,z,.048,'underbody');
  cylinder(-.12,.12,cy,rearAxle,.113,'underbody');
  b.box(-.29,.30,.31,.63,.87,1.56,'underbody');
  b.box(-.55,-.30,.34,.57,-.48,.34,'chromeDark');
  for(const s of [-1,1])b.box(s>0?.59:-.78,s>0?.78:-.59,.18,.66,rearAxle-.38,rearAxle-.34,'rubber');
 });
 // Real small truck steel wheels, visibly thicker rubber, stamped hub holes.
 part('steel-wheels',()=>{
  const n=ultra?72:high?32:10;
  for(const [axleIndex,z] of axles.entries())for(const s of [-1,1]){
   const x=s*(axleIndex?.735:.730),pt=(a,r,off)=>[x+s*off,cy+Math.cos(a)*r,z+Math.sin(a)*r],wh=.165,ring=[[-wh*.52,.82],[-wh*.49,.93],[-wh*.34,1],[wh*.34,1],[wh*.49,.93],[wh*.52,.82]];
   for(let k=0;k<ring.length-1;k++)for(let i=0;i<n;i++){const a=i*2*PI/n,c=(i+1)*2*PI/n,[o,r]=ring[k],[o2,r2]=ring[k+1];add([pt(a,R*r,o),pt(c,R*r,o),pt(c,R*r2,o2),pt(a,R*r2,o2)],k===2?'tread':'rubber');}
   const disc=(r,o,mat)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),mat);
   disc(R*.82,-wh*.521,'rubber');disc(R*.82,wh*.522,'rubber');disc(R*.60,wh*.536,'rimDark');
   disc(R*.565,wh*.548,'rim');disc(R*.24,wh*.58,'rimDark');disc(R*.18,wh*.59,'rim');
   for(let i=0;i<8;i++){const a=i*PI/4;
    add(Array.from({length:high?12:6},(_,j)=>{const t=j*2*PI/(high?12:6);return [x+s*wh*.552,cy+R*.43*Math.cos(a)+.023*Math.cos(t),z+R*.43*Math.sin(a)+.023*Math.sin(t)];}),'rimDark');
   }
   for(let i=0;i<5;i++){const a=i*2*PI/5;add(Array.from({length:high?6:5},(_,j)=>{const t=j*2*PI/(high?6:5);return [x+s*wh*.604,cy+R*.205*Math.cos(a)+.010*Math.cos(t),z+R*.205*Math.sin(a)+.010*Math.sin(t)];}),'chrome');}
   if(high)for(let i=0;i<n;i++){const a=i*2*PI/n;add([pt(a,R*1.002,-wh*.29),pt(a+.022,R*1.002,-wh*.29),pt(a+.045,R*1.002,wh*.29),pt(a+.022,R*1.002,wh*.29)],'treadGroove');}
  }
 });
 part('cargo-tray',()=>{
  const inner=.830,start=-2.072,finish=.493,floor=.717,top=1.024;
  b.box(-.855,.855,floor-.085,floor-.025,start,finish,'cargoLine');
  b.box(-inner,inner,floor-.025,floor,start,finish,'bed','traySteel');
  // Shallow longitudinal pressed ribs; visible metal, not a black striped grille.
  for(let i=0;i<12;i++){const x=-.748+i*.136;b.box(x-.016,x+.016,floor,floor+.009,start+.075,finish-.06,'traySteel','trayRib');}
  for(const s of [-1,1]){
   const x=s*(inner+.025);
   b.box(x-.023,x+.023,floor,top,start,finish,'paint','paintHi');
   b.box(x-.035,x+.035,top-.027,top+.008,start,finish,'paintHi');
   b.box(x-.032,x+.032,floor+.047,floor+.058,start+.02,finish-.02,'cargoLine');
   b.box(x-.026,x+.026,floor+.105,floor+.127,start+.07,finish-.07,'paintHi');
   for(const z of [start+.15,-1.22,-.38,finish-.15]){
    b.box(x-.036,x+.036,floor-.035,floor+.055,z-.043,z+.043,'chromeDark');
    b.box(x-.028,x+.028,floor+.056,top-.06,z-.022,z+.022,'paintHi');
   }
   for(const z of [start+.08,finish-.06])b.box(x-.038,x+.038,top-.11,top-.045,z-.052,z+.052,'bumper');
  }
  b.box(-.855,.855,floor,top,start-.024,start+.019,'paint');
  b.box(-.861,.861,top-.025,top+.009,start-.031,start+.030,'paintHi');
  b.box(-.82,.82,floor+.09,floor+.112,start-.028,start-.024,'paintHi');
  b.box(-.855,.855,floor,top+.05,finish-.024,finish+.019,'paint');
  b.box(-.85,.85,top+.04,top+.068,finish-.033,finish+.026,'paintHi');
  // Protective rack behind the cab/rear window, lower open frame remains visible.
  for(const s of [-1,1])b.box(s*.765-.025,s*.765+.025,top+.03,1.64,finish-.055,finish-.018,'chromeDark');
  b.box(-.79,.79,1.609,1.653,finish-.056,finish-.018,'chromeDark');
  for(const x of [-.42,0,.42])b.box(x-.015,x+.015,top+.055,1.63,finish-.049,finish-.019,'chromeDark');
 });
 part('rear-fascia',()=>{
  b.box(-.86,.86,.405,.462,-2.079,-1.99,'underbody');
  for(const s of [-1,1]){
   const a=s*.55,c=s*.85,x1=Math.min(a,c),x2=Math.max(a,c);
   b.box(x1,x2,.48,.612,-2.082,-2.015,'lampHousing');
   b.box(x1+.014,x2-.014,.495,.59,-2.089,-2.081,'tail');
   b.box(x1+.023,x2-.023,.552,.576,-2.094,-2.089,'ledRed');
   const xx=s*.61;b.box(xx-.037,xx+.037,.504,.55,-2.095,-2.088,'reverse');
   b.box(s*.76-.055,s*.76+.055,.805,.86,-2.102,-2.096,'chromeDark');
  }
  b.box(-.28,.28,.472,.624,-2.095,-2.068,'plateFrame');
  b.box(-.26,.26,.485,.61,-2.103,-2.095,'plate');
 });
 return {faces:b.faces,precision:'SUZUKI CARRY',construction:'cab-over-ladder-frame',axles,bt:.99,R,plateFront:.615,plateRear:.548,badgeFront:.909,badgeRear:.925,cargoDimensions:[2.565,1.660]};
}
