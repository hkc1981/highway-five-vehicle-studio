// Candidate R2: 2024+ Tesla Model 3 Highland tuned to owner's 3 reference photos:
// - Clean closed front nose with ultra-slim low intake (no front plate block or fake side vents)
// - Razor-slim Highland headlamps with lower+outer L-shaped white DRL signature
// - Full-width panoramic glass roof, two-tone mirrors (body-colour top / black base)
// - Sculpted rear carbon-black lip spoiler, razor-thin C-claw tail lamps, arched rear diffuser
// - Larger 19-20" dark gunmetal turbine/warp wheels
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-p[j])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[j]-b[j])/Math.max(1e-6,q[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}
export function model3ReviewV2(v,d,detail,b){
 const hi=!!detail,ultra=detail==='ultra',R=d.tire,cy=R+.004,B=d.width/2,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F];
 const nx=ultra?64:hi?18:8,ny=ultra?38:hi?10:5,nt=ultra?140:hi?32:12,ns=ultra?42:hi?7:3,gn=ultra?90:hi?24:9,gw=ultra?46:hi?10:4,gh=ultra?25:hi?5:2;
 let part='',fascia=null;
 const group=(name,fn,side=null)=>{part=name;fascia=side;fn();fascia=null;};
 const add=(p,m,dir=null)=>{if(dir){const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();}
  const n=b.faces.length;b.add(p,m,true);if(b.faces.length>n){const f=b.faces.at(-1);f.part=part;if(fascia)f.fascia=fascia;}};
 const grid=(fn,nu,nv,m,dir)=>{let prev;for(let j=0;j<=nv;j++){const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],m,dir);prev=row;}};
 const skin=(front,u,y,o=0)=>{const [w,z,r]=interp(front?d.nose:d.rear,y),s=front?1:-1;return [u*w,y,z-s*r*Math.abs(u)**3.1+s*o];};
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o),body=t=>interp(d.body,clamp(t,0,1)),belt=t=>body(t)[0],bottom=.185;
 const side=(s,t,y,o=0)=>{
  t=clamp(t,0,1);const [h,w]=body(t),a=clamp((y-bottom)/(h-bottom),0,1),r=rm(1,mix(bottom,.815,a)),f=fm(1,mix(bottom,.661,a));
  const wave=Math.sin(PI*t)**.5,edge=mix(r[0],f[0],t),delta=w-mix(.825,.785,t);
  const press=-.050*Math.exp(-(((a-.42)/.25)**2))*Math.exp(-(((t-.48)/.28)**2));
  const rocker=-.042*Math.exp(-(((a-.08)/.15)**2)),shoulder=.022*Math.exp(-(((a-.78)/.14)**2)),top=-.045*Math.exp(-(((a-1)/.12)**2));
  return [s*(Math.min(B,edge+delta+wave*(press+rocker+shoulder+top))+o),y,mix(r[2],f[2],t)];
 };
 const deck=(u,t,o=0)=>{t=clamp(t,0,1);u=clamp(u,-1,1);const [y,,c]=body(t),r=rm(u,.815),f=fm(u,.661),w=side(1,t,y)[0];
  const fenders=.034*Math.exp(-(((Math.abs(u)-.82)/.15)**2))*Math.exp(-(((t-.82)/.11)**2))*(1-u*u);
  return [u*w,y+c*(1-u*u)+fenders+o,mix(r[2],f[2],t)];};
 const ar=R+.033,coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 const arch=t=>{const dist=y=>Math.min(...axles.map(z=>Math.hypot(coord(t,y)-z,y-cy)));if(dist(cy)>=ar)return bottom;
  let l=cy,h=belt(t)-.008;for(let k=0;k<15;k++){const m=(l+h)/2;if(dist(m)<ar)l=m;else h=m;}return (l+h)/2;};
 const poly=(fn,pts,mat,o,sub=hi?2:1,dir=null)=>{
  if(!hi)sub=1;if(sub===1){add(pts.map(p=>fn(...p,o)),mat,dir);return;}
  const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  for(let k=0;k<pts.length;k++){const a=pts[k],z=pts[(k+1)%pts.length],p=(i,j)=>fn(c[0]+(a[0]-c[0])*i/sub+(z[0]-c[0])*j/sub,c[1]+(a[1]-c[1])*i/sub+(z[1]-c[1])*j/sub,o);
   for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){add([p(i,j),p(i+1,j),p(i,j+1)],mat,dir);if(i+j<sub-1)add([p(i+1,j),p(i+1,j+1),p(i,j+1)],mat,dir);}}
 };
 const strip=(fn,pts,w,m,o,dir=null)=>{for(let k=1;k<pts.length;k++){const a=pts[k-1],c=pts[k],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,x=-dy/l*w/2,y=dx/l*w/2,n=Math.max(1,Math.ceil(l*(hi?14:5)));let prev;
  for(let j=0;j<=n;j++){const t=j/n,p=mix(a[0],c[0],t),q=mix(a[1],c[1],t),row=[fn(p+x,q+y,o),fn(p-x,q-y,o)];if(prev)add([prev[0],row[0],row[1],prev[1]],m,dir);prev=row;}}};
 const inset=(p,k)=>{const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);return p.map(q=>[mix(c[0],q[0],k),mix(c[1],q[1],k)]);};

 // 1. Body shell
 group('model3-body-shell',()=>{
  for(const front of [true,false])grid((u,t)=>skin(front,mix(-1,1,u),mix(bottom,front?.661:.815,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?39:hi?14:5;
   for(const z of axles)for(let i=0;i<=n;i++){const a=i*PI/n,y=cy+ar*Math.sin(a);ts.add(tsFor(z+ar*Math.cos(a),y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));if(prev)for(let j=0;j<ns;j++)add([prev[j],row[j],row[j+1],prev[j+1]],'paint',[s,0,0]);prev=row;}
   for(const z of axles){
    grid((u,t)=>{const a=u*PI,y=cy+ar*Math.sin(a),zz=z+ar*Math.cos(a),p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-.135,Math.abs(p[0]),t),p[1],p[2]];},hi?26:10,1,'underbody',[s,0,0]);
    grid((u,t)=>{const a=u*PI,r=ar+mix(.003,.026,t),y=cy+r*Math.sin(a),zz=z+r*Math.cos(a);return side(s,tsFor(zz,y),y,.006+.005*Math.sin(PI*t));},ultra?70:hi?28:10,hi?3:1,'paint',[s,0,0]);
   }
   grid((u,t)=>side(s,mix(.24,.74,u),mix(.194,.272,t),.017+.005*Math.sin(PI*t)),hi?21:7,hi?4:1,'paint',[s,0,0]);
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'paint',[0,1,0]);
  b.box(-.69,.69,.155,.195,-1.94,1.94,'underbody');
 });

 // 2. Ultra-clean Highland Closed Nose (slim wide lower intake, crisp lower splitter, no fake vents or front plate block)
 group('model3-r2-clean-nose',()=>{
  const dir=[0,0,1];
  const intake=[[-.65,.226],[-.58,.215],[.58,.215],[.65,.226],[.61,.266],[.48,.279],[-.48,.279],[-.61,.266]];
  poly(fm,intake,'model3Aero',.015,2,dir);
  poly(fm,inset(intake,.86),'grille',.028,2,dir);
  strip(fm,[[-.54,.244],[.54,.244]],.006,'model3Aero',.035,dir);
  // Subtle aerodynamic lower chin lip
  strip(fm,[[-.76,.206],[-.40,.196],[0,.193],[.40,.196],[.76,.206]],.010,'model3Aero',.018,dir);
 },'front');

 // 3. Razor-Slim Highland Headlamps with Lower + Outer L-Hook White DRL (matching photo 1 & 2)
 group('model3-r2-highland-headlamps',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1];
   // Sleek tapered blade housing (narrower inner tip, sweeps cleanly around corner)
   const p=[[.445,.574],[.68,.578],[.88,.596],[.982,.634],[.958,.646],[.815,.635],[.62,.612],[.445,.592]];
   poly(m,p,'lampHousing',.016,3,dir);
   poly(m,inset(p,.91),'model3Lens',.028,3,dir);
   // Signature Highland lower + outer upward L-hook LED DRL bar!
   strip(m,[[.465,.582],[.67,.585],[.855,.599],[.952,.618],[.966,.638]],.012,'ledWhite',.040,dir);
   // Dual recessed matrix projector blocks sitting above the lower DRL
   for(const [u,y] of [[.66,.604],[.81,.616]]){
    poly(m,[[u-.048,y-.008],[u+.042,y-.007],[u+.046,y+.009],[u-.042,y+.010]],'lensSilver',.038,1,dir);
   }
   // Wrap-around fender corner headlamp tail
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[.892,.696],[.945,.682],[.985,.652],[1,.622],[.976,.622],[.942,.648]],'model3Lens',.012,2,[s,0,0]);
   strip(sm,[[.915,.684],[.956,.662],[.992,.634]],.009,'ledWhite',.022,[s,0,0]);
  }
 },'front');

 // 4. Hood seams + minimalist front T-emblem + rear trunk seams
 group('model3-hood-and-deck-seams',()=>{
  strip(deck,[[-.88,.72],[-.877,.82],[-.84,.90],[-.75,.943],[-.45,.964],[0,.970],[.45,.964],[.75,.943],[.84,.90],[.877,.82],[.88,.72]],.0038,'model3Seam',.009,[0,1,0]);
  strip(deck,[[-.83,.115],[-.76,.057],[-.48,.035],[0,.032],[.48,.035],[.76,.057],[.83,.115]],.0038,'model3Seam',.009,[0,1,0]);
  // Minimalist dark T emblem on nose bonnet (top bar toward windshield, stem pointing forward)
  strip(deck,[[-.042,.932],[0,.928],[.042,.932]],.008,'model3Aero',.012,[0,1,0]);
  strip(deck,[[0,.930],[0,.954]],.007,'model3Aero',.012,[0,1,0]);
 });

 // 5. Seamless Panoramic Glasshouse (wider full-black glass roof, slim body-colour arch rails)
 const cmin=d.cabin[0][0],cmax=d.cabin.at(-1)[0],cs=z=>interp(d.cabin,z);
 const roof=(u,z,o=0)=>{u=clamp(u,-1,1);const [y,,w]=cs(z),fade=clamp((z-cmin)/.31,0,1)*clamp((cmax-z)/.23,0,1);
  return [u*w,y-.056*fade*u*u+o,z];};
 const base=(z)=>{const p=cs(z),t=clamp((z+2.167)/4.265,0,1),q=deck(clamp(p[1]/Math.max(.1,side(1,t,belt(t))[0]),0,1),t);return Math.min(q[1]-.006,roof(1,z)[1]-.006);};
 const window=(s,z,a,o=0)=>{a=clamp(a,0,1);const [,bw,rw]=cs(z),r=roof(s,z),y=base(z);return [s*(mix(bw,rw,a)+.012*Math.sin(PI*a)+o),mix(y,r[1],a),z];};
 group('model3-glasshouse',()=>{
  for(const s of [-1,1])grid((u,t)=>roof(s*mix(.93,1,u),mix(cmin,cmax,t)),hi?3:1,gn,'paint',[0,1,0]);
  const bands=[
   [cmin,cmin+.05,'paint'],[cmin+.05,-.77,'glassSwift'],[-.77,-.75,'pillar'],[-.75,.25,'glassRoof'],[.25,.27,'pillar'],[.27,cmax-.05,'glassSwift'],[cmax-.05,cmax,'paint']
  ];
  for(const [a,c,m] of bands)grid((u,t)=>roof(mix(-.93,.93,u),mix(a,c,t)),gw,Math.max(1,Math.round(gn*(c-a)/(cmax-cmin))),m,[0,1,0]);
  for(const s of [-1,1]){
   const sBands=[[cmin,-1.57,'paint'],[-1.57,-.96,'glassSwift'],[-.96,-.935,'pillar'],[-.935,-.362,'glassSwift'],[-.362,-.305,'pillar'],[-.305,.798,'glassSwift'],[.798,cmax,'paint']];
   const dir=[s,0,0];
   for(const [a,c,m] of sBands){
    const n=Math.max(1,Math.round(gn*(c-a)/(cmax-cmin)));
    grid((u,t)=>window(s,mix(a,c,t),u),gh,n,'paint',dir);
    if(m!=='paint')grid((u,t)=>{const z=mix(a,c,t),ins=clamp((z-cmin)/.20,0,1)*clamp((cmax-z)/.28,0,1);return window(s,z,mix(.072,.925,u),.008*ins+.005);},gh,n,m,dir);
   }
   for(const a of [.060,.928])grid((u,t)=>window(s,mix(-1.57,.798,t),a+(u-.5)*.024,.012),1,gn,'pillar',dir);
  }
  for(const s of [-1,1])strip(roof,[[s*.07,1.002],[s*.48,.995],[s*.79,.977]],.009,'black',.018,[0,1,0]);
  strip(roof,[[-.47,-1.611],[.47,-1.611]],.009,'ledRed',.013,[0,1,-1]);
 });

 // 6. Sculpted Rear Carbon-Black Trunk Lip Spoiler (matching photo 3)
 group('model3-r2-trunk-spoiler',()=>{
  grid((u,t)=>{
   const uu=mix(-.84,.84,u),p=deck(uu,mix(.006,.056,t));
   const archLift=(.014+.028*Math.sin(PI*t))*(1-0.25*uu*uu);
   p[1]+=archLift;p[2]-=.032*(1-t);
   return p;
  },hi?20:8,hi?4:2,'model3Aero',[0,1,-1]);
 },'rear');

 // 7. Razor-Thin Highland C-Claw Tail Lamps + Sculpted Arched Diffuser (matching photo 3)
 group('model3-r2-c-claw-tails',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1];
   // Smoked dark tail housing shaped like a sleek horizontal C-claw
   const p=[[.42,.692],[.76,.688],[.935,.702],[.980,.742],[.962,.782],[.86,.794],[.42,.778],[.42,.752],[.76,.754],[.84,.738],[.76,.716],[.42,.714]];
   poly(m,p,'model3Lens',.024,2,dir);
   // Crisp razor-thin red C-claw LED signature (upper bar -> outer vertical curve -> lower bar)
   strip(m,[[.42,.768],[.76,.776],[.915,.774],[.958,.745],[.925,.708],[.76,.700],[.42,.702]],.016,'ledRed',.038,dir);
   // Subtle inner amber/white reverse indicator tucked inside the C opening
   strip(m,[[.68,.736],[.86,.738]],.012,'reverse',.036,dir);
   // Wrap-around fender tail corner
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0,.700],[.072,.716],[.118,.768],[.080,.794],[.018,.800],[0,.778]],'model3Lens',.014,2,[s,0,0]);
   strip(sm,[[.004,.774],[.055,.772],[.095,.756],[.075,.722],[.016,.708]],.014,'ledRed',.025,[s,0,0]);
   // Ultra-slim red rear bumper reflectors right above the arched diffuser
   strip(m,[[.52,.354],[.74,.362],[.90,.352]],.012,'reflector',.028,dir);
  }
  // Prominent Highland arched black rear diffuser with center cutout
  const diff=[[-.92,.245],[-.82,.202],[.82,.202],[.92,.245],[.85,.342],[.58,.350],[-.58,.350],[-.85,.342]];
  poly(rm,diff,'diffuser',.024,3,[0,0,-1]);
  const centerArch=[[-.52,.202],[.52,.202],[.46,.265],[-.46,.265]];
  poly(rm,centerArch,'black',.034,2,[0,0,-1]);
  strip(rm,[[-.82,.232],[-.52,.232],[-.46,.270],[.46,.270],[.52,.232],[.82,.232]],.012,'model3Aero',.040,[0,0,-1]);
 },'rear');

 // 8. Rear Trunk Plate (only on rear, matching photo 2 & 3!) + subtle TESLA wordmark dots
 group('model3-plates-and-trunk',()=>{
  const dir=[0,0,-1];
  for(const s of [-1,1])strip(rm,[[s*.92,.782],[s*.92,.65],[s*.79,.58],[s*.74,.535]],.004,'model3Seam',.015,dir);
  // Rear recessed license plate (matching photo 3)
  const y=.578;
  poly(rm,[[-.265,y-.068],[.265,y-.068],[.265,y+.068],[-.265,y+.068]],'plateFrame',.018,1,dir);
  poly(rm,[[-.248,y-.055],[.248,y-.055],[.248,y+.055],[-.248,y+.055]],'plate',.028,1,dir);
  // Spaced T E S L A emblem pips across upper trunk
  for(const u of [-.24,-.12,0,.12,.24]){
   poly(rm,[[u-.014,.740],[u+.014,.740],[u+.014,.754],[u-.014,.754]],'chrome',.022,1,dir);
  }
 });

 // 9. Flush Door Panels, Black Recessed Handles & Two-Tone Mirrors (white top / black bottom)
 group('model3-flush-door-panels',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   for(const p of [[[.247,.876],[.252,.785],[.289,.586],[.294,.287],[.316,.266],[.493,.263],[.493,.864]],[[.493,.864],[.493,.263],[.677,.266],[.717,.281],[.741,.466],[.755,.691],[.753,.826]]])strip(m,p,.0038,'model3Seam',.012,dir);
   strip(m,[[.28,.310],[.45,.291],[.65,.295],[.73,.316]],.0065,'paintHi',.014,dir);
   for(const t of [.334,.548]){const p=[[t-.026,.769],[t-.027,.789],[t+.024,.789],[t+.032,.781],[t+.024,.768]];
    poly(m,p,'model3Seam',.013,2,dir);poly(m,inset(p,.79),'model3Aero',.020,2,dir);}
   poly(m,[[.720,.704],[.765,.722],[.765,.688]],'model3Aero',.017,1,dir);
   poly(m,[[.751,.702],[.761,.706],[.761,.694]],'model3Lens',.021,1,dir);
   if(s===-1){const p=[[.046,.695],[.092,.695],[.093,.743],[.046,.745]];strip(m,[...p,p[0]],.0035,'model3Seam',.013,dir);}
   // Two-tone sculpted mirror: body-colour upper cap, black lower housing & stalk (matching photo 1)
   const cx=s*.975,cz=.817,yy=1.031;
   b.box(Math.min(s*.769,cx),Math.max(s*.769,cx),.955,.989,cz-.044,cz+.047,'black');
   const n=hi?18:9,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+.069*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.75,yy+.053*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-.078,.82),ring(cz-.039,1),ring(cz+.045,.89),ring(cz+.097,.36)],(j,i)=>Math.sin(i*2*PI/n)<-.28?'black':'paint','mirror','paint');
   add(ring(cz-.080,.78),'mirror',[0,0,-1]);
  }
 });

 // 10. Larger Dark Gunmetal Warp/Turbine Performance Wheels (matching photo 3)
 group('model3-r2-warp-wheels',()=>{
  const n=ultra?76:hi?28:12,wh=d.tireWidth;
  for(const z of axles)for(const s of [-1,1]){
   const x=s*d.trackFront/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],rings=hi?[[-wh*.50,.85],[-wh*.45,.95],[-wh*.32,1],[wh*.32,1],[wh*.45,.95],[wh*.50,.85]]:[[-wh*.5,.85],[-wh*.32,1],[wh*.32,1],[wh*.5,.85]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [oa,ra]=rings[j],[ob,rb]=rings[j+1],a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,R*ra,oa),pt(c,R*ra,oa),pt(c,R*rb,ob),pt(a,R*rb,ob)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),m,[s,0,0]);
   disc(.282,-wh*.51,'rubber');disc(.282,wh*.51,'rubber');disc(.256,wh*.53,'model3Aero');disc(.246,wh*.545,'black');disc(.198,wh*.55,'brakeDisc');
   // Red performance brake caliper visible behind spokes
   const cal=Array.from({length:8},(_,i)=>{const a=mix(1.1,2.0,i/7);return pt(a,.195,wh*.556);});
   add([pt(1.1,.15,wh*.556),...cal,pt(2.0,.15,wh*.556)],'tail',[s,0,0]);
   // 10 swept gunmetal split turbine spokes
   for(let k=0;k<10;k++){const a=2*PI*k/10,p=(r,t,o=wh*.565)=>pt(a+t,r,o);
    add([p(.062,-.09),p(.145,-.12),p(.252,-.22),p(.254,-.11),p(.152,-.02),p(.068,.02)],'model3Wheel',[s,0,0]);
    add([p(.068,-.06,wh*.576),p(.150,-.09,wh*.576),p(.251,-.19,wh*.576),p(.252,-.14,wh*.576),p(.155,-.05,wh*.576)],'model3WheelEdge',[s,0,0]);
   }
   disc(.060,wh*.59,'model3Aero');disc(.028,wh*.60,'model3WheelEdge');
   for(let k=0;k<n;k++){const a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,.256,wh*.565),pt(c,.256,wh*.565),pt(c,.244,wh*.565),pt(a,.244,wh*.565)],'model3WheelEdge',[s,0,0]);}
  }
 });

 return {faces:b.faces,precision:'TESLA MODEL 3',construction:d.construction,axles,bt:.87,R,plateFront:.454,plateRear:.578,badgeFront:.620,badgeRear:.750};
}
