// Independent Highland surfaces: a low closed EV nose, compound metal fenders,
// fastback glasshouse, exposed wheel openings and flush doors. All authored in metres.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-p[j])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[j]-b[j])/Math.max(1e-6,q[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}
export function model3Mesh(v,d,detail,b){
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
  // Convex shoulder and concave lower door undercut. Blend into the two rounded bumpers.
  const press=-.052*Math.exp(-(((a-.42)/.25)**2))*Math.exp(-(((t-.48)/.28)**2));
  const rocker=-.043*Math.exp(-(((a-.08)/.15)**2)),shoulder=.020*Math.exp(-(((a-.78)/.14)**2)),top=-.045*Math.exp(-(((a-1)/.12)**2));
  return [s*(Math.min(B,edge+delta+wave*(press+rocker+shoulder+top))+o),y,mix(r[2],f[2],t)];
 };
 const deck=(u,t,o=0)=>{t=clamp(t,0,1);u=clamp(u,-1,1);const [y,,c]=body(t),r=rm(u,.815),f=fm(u,.661),w=side(1,t,y)[0];
  // Low, slightly crowned hood, with smooth raised fender haunches instead of a flat slab.
  const fenders=.033*Math.exp(-(((Math.abs(u)-.83)/.15)**2))*Math.exp(-(((t-.82)/.11)**2))*(1-u*u);
  return [u*w,y+c*(1-u*u)+fenders+o,mix(r[2],f[2],t)];};
 const ar=R+.036,coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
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
 group('model3-body-shell',()=>{
  for(const front of [true,false])grid((u,t)=>skin(front,mix(-1,1,u),mix(bottom,front?.661:.815,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?39:hi?14:5;
   for(const z of axles)for(let i=0;i<=n;i++){const a=i*PI/n,y=cy+ar*Math.sin(a);ts.add(tsFor(z+ar*Math.cos(a),y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));if(prev)for(let j=0;j<ns;j++)add([prev[j],row[j],row[j+1],prev[j+1]],'paint',[s,0,0]);prev=row;}
   for(const z of axles){
    grid((u,t)=>{const a=u*PI,y=cy+ar*Math.sin(a),zz=z+ar*Math.cos(a),p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-.125,Math.abs(p[0]),t),p[1],p[2]];},hi?26:10,1,'underbody',[s,0,0]);
    grid((u,t)=>{const a=u*PI,r=ar+mix(.003,.029,t),y=cy+r*Math.sin(a),zz=z+r*Math.cos(a);return side(s,tsFor(zz,y),y,.006+.005*Math.sin(PI*t));},ultra?70:hi?28:10,hi?3:1,'paint',[s,0,0]);
   }
   grid((u,t)=>side(s,mix(.24,.74,u),mix(.194,.272,t),.017+.005*Math.sin(PI*t)),hi?21:7,hi?4:1,'paint',[s,0,0]);
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'paint',[0,1,0]);
  b.box(-.69,.69,.155,.195,-1.94,1.94,'underbody');
 });
 group('model3-closed-nose',()=>{
  // Highland has no upper grille; only the low narrow air intake and black aerodynamic lip.
  const p=[[-.77,.247],[-.68,.226],[.68,.226],[.77,.247],[.70,.323],[.53,.350],[-.53,.350],[-.70,.323]];
  poly(fm,p,'bumper',.016,2,[0,0,1]);poly(fm,inset(p,.87),'grille',.035,2,[0,0,1]);
  for(const y of [.257,.282,.306])strip(fm,[[-.61,y],[.61,y]],.007,'model3Aero',.043,[0,0,1]);
  strip(fm,[[-.79,.221],[-.44,.201],[0,.197],[.44,.201],[.79,.221]],.012,'model3Aero',.021,[0,0,1]);
  for(const s of [-1,1]){const m=(u,y,o)=>fm(s*u,y,o);poly(m,[[.81,.263],[.964,.302],[.98,.346],[.909,.348],[.87,.309]],'model3Aero',.018,2,[0,0,1]);}
  poly(fm,[[-.038,.354],[.038,.354],[.042,.38],[-.042,.38]],'lampHousing',.011,1,[0,0,1]);
 },'front');
 group('model3-swept-headlamp',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1],p=[[.458,.583],[.675,.584],[.865,.612],[.979,.654],[.943,.658],[.797,.646],[.611,.624],[.454,.608]];
   poly(m,p,'lampHousing',.019,3,dir);poly(m,inset(p,.9),'model3Lens',.033,3,dir);
   strip(m,[[.48,.609],[.62,.616],[.792,.640],[.96,.654]],.0115,'ledWhite',.043,dir);
   for(let k=0;k<3;k++){const u=.58+.10*k,y=.601+.012*k;poly(m,[[u-.033,y-.009],[u+.027,y-.008],[u+.032,y+.009],[u-.026,y+.012]],'lensSilver',.046,1,dir);}
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[.889,.714],[.940,.698],[.982,.665],[1,.628],[.972,.627],[.938,.658]],'model3Lens',.014,2,[s,0,0]);
   strip(sm,[[.906,.715],[.95,.691],[.991,.654]],.008,'ledWhite',.024,[s,0,0]);
  }
 },'front');
 group('model3-hood-and-deck-seams',()=>{
  strip(deck,[[-.88,.72],[-.877,.82],[-.84,.90],[-.75,.943],[-.45,.964],[0,.970],[.45,.964],[.75,.943],[.84,.90],[.877,.82],[.88,.72]],.0039,'model3Seam',.009,[0,1,0]);
  strip(deck,[[-.83,.115],[-.76,.057],[-.48,.035],[0,.032],[.48,.035],[.76,.057],[.83,.115]],.004,'model3Seam',.009,[0,1,0]);
 });
 // Glasshouse sculpted independently in world metres. A continuous curved longitudinal
 // roof surface with narrow painted rails, not a generic cabin at constant roof height.
 const cmin=d.cabin[0][0],cmax=d.cabin.at(-1)[0],cs=z=>interp(d.cabin,z);
 const roof=(u,z,o=0)=>{u=clamp(u,-1,1);const [y,,w]=cs(z),fade=clamp((z-cmin)/.31,0,1)*clamp((cmax-z)/.23,0,1);
  return [u*w,y-.056*fade*u*u+o,z];};
 const base=(z)=>{const p=cs(z),t=clamp((z+2.167)/4.265,0,1),q=deck(clamp(p[1]/Math.max(.1,side(1,t,belt(t))[0]),0,1),t);return Math.min(q[1]-.006,roof(1,z)[1]-.006);};
 const window=(s,z,a,o=0)=>{a=clamp(a,0,1);const [,bw,rw]=cs(z),r=roof(s,z),y=base(z);return [s*(mix(bw,rw,a)+.012*Math.sin(PI*a)+o),mix(y,r[1],a),z];};
 group('model3-glasshouse',()=>{
  // Body-colour arch rail connects painted A and C pillars. Full-width curved glass panels.
  for(const s of [-1,1])grid((u,t)=>roof(s*mix(.915,1,u),mix(cmin,cmax,t)),hi?3:1,gn,'paint',[0,1,0]);
  // End strips align precisely with hood and trunk lid; no rectangular glass bubble.
  const bands=[
   [cmin,cmin+.06,'paint'],[cmin+.06,-.77,'glassSwift'],[-.77,-.746,'pillar'],[-.746,.23,'glassRoof'],[.23,.252,'pillar'],[.252,cmax-.06,'glassSwift'],[cmax-.06,cmax,'paint']
  ];
  for(const [a,c,m] of bands)grid((u,t)=>roof(mix(-.915,.915,u),mix(a,c,t)),gw,Math.max(1,Math.round(gn*(c-a)/(cmax-cmin))),m,[0,1,0]);
  for(const s of [-1,1]){
   // Separate side panes: rear fixed quarter glass, rear and front door. Black B pillar.
   const bands=[[cmin,-1.57,'paint'],[-1.57,-.96,'glassSwift'],[-.96,-.93,'pillar'],[-.93,-.362,'glassSwift'],[-.362,-.300,'pillar'],[-.30,.798,'glassSwift'],[.798,cmax,'paint']];
   const dir=[s,0,0];
   for(const [a,c,m] of bands){
    const n=Math.max(1,Math.round(gn*(c-a)/(cmax-cmin)));
    grid((u,t)=>window(s,mix(a,c,t),u),gh,n,'paint',dir);
    if(m!=='paint')grid((u,t)=>{const z=mix(a,c,t),inset=clamp((z-cmin)/.20,0,1)*clamp((cmax-z)/.28,0,1);return window(s,z,mix(.075,.92,u),.008*inset+.005);},gh,n,m,dir);
   }
   // Black satin window surround and uninterrupted roof arch.
   for(const a of [.063,.925])grid((u,t)=>window(s,mix(-1.57,.798,t),a+(u-.5)*.026,.012),1,gn,'pillar',dir);
  }
  // Wipers lie along the base of the raked windshield.
  for(const s of [-1,1])strip(roof,[[s*.07,1.002],[s*.48,.995],[s*.79,.977]],.009,'black',.018,[0,1,0]);
  strip(roof,[[-.47,-1.611],[.47,-1.611]],.009,'ledRed',.013,[0,1,-1]);
 });
 group('model3-c-tail-lamps',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1],p=[[.352,.666],[.62,.651],[.875,.658],[.965,.699],[.982,.769],[.914,.794],[.621,.779],[.372,.755]];
   poly(m,p,'lampHousing',.019,3,dir);poly(m,inset(p,.91),'model3Lens',.033,3,dir);
   // Red C-shaped signature, with the clear reverse/indicator module inside.
   poly(m,[[.38,.679],[.62,.668],[.861,.675],[.944,.707],[.951,.765],[.905,.778],[.622,.765],[.397,.742]],'tail',.046,2,dir);
   strip(m,[[.395,.748],[.63,.771],[.886,.782],[.95,.755],[.944,.710],[.862,.685],[.60,.679],[.396,.691]],.017,'ledRed',.055,dir);
   poly(m,[[.49,.706],[.835,.702],[.873,.716],[.846,.731],[.49,.733]],'model3Lens',.057,2,dir);
   strip(m,[[.49,.715],[.824,.715]],.011,'reverse',.062,dir);
   const sm=(t,y,o)=>side(s,t,y,o);poly(sm,[[0,.67],[.067,.69],[.112,.757],[.077,.786],[.018,.799],[0,.775]],'model3Lens',.014,2,[s,0,0]);
   strip(sm,[[.004,.778],[.047,.777],[.086,.759],[.073,.722],[.019,.695]],.013,'ledRed',.025,[s,0,0]);
   poly(m,[[.70,.356],[.922,.371],[.937,.401],[.725,.389]],'reflector',.024,1,dir);
  }
  const lower=[[-.93,.269],[-.79,.214],[.79,.214],[.93,.269],[.84,.346],[.56,.313],[-.56,.313],[-.84,.346]];
  poly(rm,lower,'diffuser',.022,2,[0,0,-1]);
  strip(rm,[[-.79,.256],[0,.233],[.79,.256]],.012,'model3Aero',.033,[0,0,-1]);
 },'rear');
 group('model3-plates-and-trunk',()=>{
  for(const s of [-1,1])strip(rm,[[s*.92,.782],[s*.92,.65],[s*.79,.58],[s*.74,.535]],.004,'model3Seam',.015,[0,0,-1]);
  for(const front of [true,false]){const m=front?fm:rm,dir=[0,0,front?1:-1],y=front?.454:.522;
   poly(m,[[-.282,y-.071],[.282,y-.071],[.282,y+.071],[-.282,y+.071]],'plateFrame',.020,1,dir);
   poly(m,[[-.263,y-.057],[.263,y-.057],[.263,y+.057],[-.263,y+.057]],'plate',.031,1,dir);
  }
 });
 group('model3-flush-door-panels',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   for(const p of [[[.247,.876],[.252,.785],[.289,.586],[.294,.287],[.316,.266],[.493,.263],[.493,.864]],[[.493,.864],[.493,.263],[.677,.266],[.717,.281],[.741,.466],[.755,.691],[.753,.826]]])strip(m,p,.0039,'model3Seam',.012,dir);
   strip(m,[[.28,.310],[.45,.291],[.65,.295],[.73,.316]],.0065,'paintHi',.014,dir);
   // Flat black handles, recessed in each door, not protruding blocks.
   for(const t of [.334,.548]){const p=[[t-.026,.769],[t-.027,.789],[t+.024,.789],[t+.032,.781],[t+.024,.768]];
    poly(m,p,'model3Seam',.013,2,dir);poly(m,inset(p,.79),'model3Aero',.020,2,dir);}
   // Small triangular front fender repeater/camera, tucked in behind the front wheel.
   poly(m,[[.720,.704],[.765,.722],[.765,.688]],'model3Aero',.017,1,dir);
   poly(m,[[.751,.702],[.761,.706],[.761,.694]],'model3Lens',.021,1,dir);
   if(s===-1){const p=[[.046,.695],[.092,.695],[.093,.743],[.046,.745]];strip(m,[...p,p[0]],.0035,'model3Seam',.013,dir);}
   // Width including mirrors is 2.089 m; the rounded pods sit on a slim black stalk.
   const cx=s*.975,cz=.817,yy=1.031;
   b.box(Math.min(s*.769,cx),Math.max(s*.769,cx),.955,.989,cz-.044,cz+.047,'black');
   const n=hi?18:9,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+.069*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.75,yy+.053*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-.078,.82),ring(cz-.039,1),ring(cz+.045,.89),ring(cz+.097,.36)],()=> 'paint','mirror','paint');
   add(ring(cz-.080,.78),'mirror',[0,0,-1]);
  }
 });
 group('model3-photon-wheels',()=>{
  // 235/45R18 and 1.584 m axle tracks. Original dark aero cap, ten sculpted vanes.
  const n=ultra?76:hi?28:12,wh=d.tireWidth;
  for(const z of axles)for(const s of [-1,1]){
   const x=s*d.trackFront/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],rings=hi?[[-wh*.50,.83],[-wh*.45,.94],[-wh*.32,1],[wh*.32,1],[wh*.45,.94],[wh*.50,.83]]:[[-wh*.5,.85],[-wh*.32,1],[wh*.32,1],[wh*.5,.85]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [oa,ra]=rings[j],[ob,rb]=rings[j+1],a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,R*ra,oa),pt(c,R*ra,oa),pt(c,R*rb,ob),pt(a,R*rb,ob)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),m,[s,0,0]);
   disc(.277,-wh*.51,'rubber');disc(.277,wh*.51,'rubber');disc(.232,wh*.53,'model3Aero');disc(.220,wh*.545,'black');disc(.180,wh*.55,'brakeDisc');
   for(let k=0;k<10;k++){const a=2*PI*k/10,p=(r,t,o=wh*.56)=>pt(a+t,r,o);
    add([p(.065,-.16),p(.126,-.15),p(.226,-.26),p(.231,.07),p(.169,.15),p(.079,.14)],'model3Wheel',[s,0,0]);
    add([p(.132,-.12,wh*.58),p(.226,-.24,wh*.58),p(.229,-.10,wh*.58),p(.15,.015,wh*.58)],'model3WheelEdge',[s,0,0]);
   }
   disc(.064,wh*.59,'model3Aero');disc(.033,wh*.60,'model3Wheel');
   // Rim flange separates the aero cover from the tire sidewall.
   for(let k=0;k<n;k++){const a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,.232,wh*.56),pt(c,.232,wh*.56),pt(c,.219,wh*.56),pt(a,.219,wh*.56)],'model3WheelEdge',[s,0,0]);}
  }
 });
 return {faces:b.faces,precision:'TESLA MODEL 3',construction:d.construction,axles,bt:.87,R,plateFront:.454,plateRear:.522,badgeFront:.574,badgeRear:.771};
}
