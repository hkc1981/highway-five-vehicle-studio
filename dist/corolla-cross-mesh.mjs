// Original 2025 Corolla Cross compact SUV: independent sculpted body, angular
// black wheel arches, painted perforated nose and horizontal split hatch lamps.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-p[j])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[j]-b[j])/Math.max(1e-6,q[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}
export function corollaCrossMesh(v,d,detail,b){
 const hi=!!detail,ultra=detail==='ultra',R=d.tire,cy=R+.004,B=d.width/2,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F];
 const nx=ultra?63:hi?17:6,ny=ultra?40:hi?9:4,nt=ultra?136:hi?24:9,ns=ultra?43:hi?6:3,cn=ultra?76:hi?16:6,ch=ultra?44:hi?9:4,ce=ultra?48:hi?12:4,cc=ultra?14:hi?4:2;
 let part='',fascia=null;
 const group=(name,fn,end=null)=>{part=name;fascia=end;fn();fascia=null;};
 const add=(p,m,dir=null)=>{if(dir){const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();}
  const n=b.faces.length;b.add(p,m,true);if(b.faces.length>n){const f=b.faces.at(-1);f.part=part;if(fascia)f.fascia=fascia;}};
 const grid=(fn,nu,nv,m,dir)=>{let prev;for(let j=0;j<=nv;j++){const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],m,dir);prev=row;}};
 const poly=(fn,pts,mat,o,sub=hi?2:1,dir=null)=>{
  if(!hi)sub=1;if(sub===1){add(pts.map(p=>fn(...p,o)),mat,dir);return;}
  const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  for(let k=0;k<pts.length;k++){const a=pts[k],z=pts[(k+1)%pts.length],p=(i,j)=>fn(c[0]+(a[0]-c[0])*i/sub+(z[0]-c[0])*j/sub,c[1]+(a[1]-c[1])*i/sub+(z[1]-c[1])*j/sub,o);
   for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){add([p(i,j),p(i+1,j),p(i,j+1)],mat,dir);if(i+j<sub-1)add([p(i+1,j),p(i+1,j+1),p(i,j+1)],mat,dir);}}};
 const strip=(fn,pts,w,m,o,dir=null)=>{for(let k=1;k<pts.length;k++){const a=pts[k-1],c=pts[k],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,x=-dy/l*w/2,y=dx/l*w/2,n=Math.max(1,Math.ceil(l*(hi?12:4)));let prev;
  for(let j=0;j<=n;j++){const t=j/n,p=mix(a[0],c[0],t),q=mix(a[1],c[1],t),row=[fn(p+x,q+y,o),fn(p-x,q-y,o)];if(prev)add([prev[0],row[0],row[1],prev[1]],m,dir);prev=row;}}};
 const inset=(p,k)=>{const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);return p.map(q=>[mix(c[0],q[0],k),mix(c[1],q[1],k)]);};
 const skin=(front,u,y,o=0)=>{const [w,z,r]=interp(front?d.nose:d.rear,y),s=front?1:-1;return [u*w,y,z-s*r*Math.abs(u)**3.2+s*o];};
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o),body=t=>interp(d.body,clamp(t,0,1)),belt=t=>body(t)[0],bottom=.210;
 const side=(s,t,y,o=0)=>{t=clamp(t,0,1);const [h,w]=body(t),a=clamp((y-bottom)/(h-bottom),0,1),r=rm(1,mix(bottom,1.055,a)),f=fm(1,mix(.201,.935,a)),fade=Math.sin(PI*t)**.5;
  const edge=mix(r[0],f[0],t),delta=w-mix(.815,.794,t),door=-.032*Math.exp(-(((t-.48)/.26)**2))*Math.exp(-(((a-.47)/.29)**2)),shoulder=.012*Math.exp(-(((a-.86)/.09)**2)),rocker=-.028*Math.exp(-(((a-.08)/.14)**2)),top=-.035*Math.exp(-(((a-1)/.14)**2));
  return [s*(Math.min(B,edge+delta+fade*(door+shoulder+rocker+top))+o),y,mix(r[2],f[2],t)];};
 const deck=(u,t,o=0)=>{t=clamp(t,0,1);u=clamp(u,-1,1);const [y,,c]=body(t),r=rm(u,1.055),f=fm(u,.935),w=side(1,t,y)[0];
  return [u*w,y+c*(1-u*u)+o,mix(r[2],f[2],t)];};
 const coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 // Superelliptical wheel openings with flattened upper corners unique to this model.
 const ar=R+.037,exp=.76,xy=(a,r)=>[r*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**exp,r*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**exp];
 const arch=t=>{const value=y=>Math.min(...axles.map(z=>(Math.abs(coord(t,y)-z)/ar)**(2/exp)+(Math.abs(y-cy)/ar)**(2/exp)));if(value(cy)>=1)return bottom;let l=cy,h=belt(t)-.010;for(let i=0;i<14;i++){const m=(l+h)/2;if(value(m)<1)l=m;else h=m;}return (l+h)/2;};
 group('cross-body-shell',()=>{
  for(const front of [true,false])grid((u,t)=>skin(front,mix(-1,1,u),mix(front?.201:bottom,front?.935:1.055,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?38:hi?13:5;
   for(const z of axles)for(let i=0;i<=n;i++){const [x,y]=xy(PI*i/n,ar);ts.add(tsFor(z+x,cy+y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));if(prev)for(let j=0;j<ns;j++)add([prev[j],row[j],row[j+1],prev[j+1]],'paint',[s,0,0]);prev=row;}
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'paint',[0,1,0]);b.box(-.68,.68,.181,.217,-1.88,1.88,'underbody');
 });
 group('cross-angular-wheel-arches',()=>{
  for(const s of [-1,1]){
   for(const z of axles){
    grid((u,t)=>{const [dz,dy]=xy(PI*u,ar),y=cy+dy,zz=z+dz,p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-.13,Math.abs(p[0]),t),p[1],p[2]];},hi?23:9,1,'underbody',[s,0,0]);
    grid((u,t)=>{const [dz,dy]=xy(mix(-.24,PI+.24,u),ar+mix(.004,.090,t)),y=Math.max(.247,cy+dy),zz=z+dz;return side(s,tsFor(zz,y),y,.014+.012*Math.sin(PI*t));},ultra?72:hi?26:8,hi?3:1,'crossClad',[s,0,0]);
    grid((u,t)=>{const [dz,dy]=xy(PI*u,ar+mix(.002,.015,t)),y=cy+dy;return side(s,tsFor(z+dz,y),y,.023);},hi?24:9,1,'black',[s,0,0]);
   }
   // Molded black rocker cover tapers upward beside each wheel opening.
   grid((u,t)=>{const q=mix(.225,.753,u),upper=.322+.085*(Math.exp(-(((q-.23)/.06)**2))+Math.exp(-(((q-.75)/.06)**2)));return side(s,q,mix(.212,upper,t),.021+.008*Math.sin(PI*t));},hi?24:8,hi?4:1,'crossClad',[s,0,0]);
   strip((t,y,o)=>side(s,t,y,o),[[.28,.246],[.42,.23],[.58,.23],[.72,.245]],.019,'crossCladEdge',.033,[s,0,0]);
  }
 });
 group('cross-painted-honeycomb',()=>{
  // Small separate dark hexagonal apertures in painted metal, not a black industrial grille.
  // Their progressively smaller outer cells create the recognizable fading lattice.
  const dir=[0,0,1];
  for(let row=0;row<4;row++)for(let k=-7;k<=7;k++){
   if(!hi&&(Math.abs(k)>4&&k%2))continue;
   const u=(k+(row%2)*.5)*.093,y=.681+row*.046,fade=1-Math.max(0,Math.abs(u)-.32)*1.68;
   const max=.62-row*.016;if(Math.abs(u)>max+.055)continue;
   const rx=.040*clamp(fade,.30,1),ry=.017*clamp(fade,.30,1),p=Array.from({length:6},(_,i)=>[u+rx*Math.cos(i*PI/3),y+ry*Math.sin(i*PI/3)]);
   poly(fm,p,'crossGrilleEdge',.010,1,dir);poly(fm,inset(p,.77),Math.abs(u)>.53?'crossClad':'grille',.023,1,dir);
  }
  // Thin dark crossbar linking the two light clusters.
  const bridge=[[-.56,.858],[-.35,.861],[0,.853],[.35,.861],[.56,.858],[.58,.886],[.25,.892],[0,.886],[-.25,.892],[-.58,.886]];
  poly(fm,bridge,'crossLens',.022,2,dir);
  strip(fm,[[-.55,.881],[-.28,.887],[0,.882],[.28,.887],[.55,.881]],.009,'lensSilver',.040,dir);
  // Tall trapezoidal lower intake, vertical corner intakes and satin silver skid plate.
  const lower=[[-.92,.305],[-.69,.257],[.69,.257],[.92,.305],[.84,.402],[.70,.451],[.48,.646],[-.48,.646],[-.70,.451],[-.84,.402]];
  poly(fm,lower,'crossClad',.026,3,dir);
  const opening=[[-.59,.351],[.59,.351],[.60,.389],[.48,.575],[-.48,.575],[-.60,.389]];
  poly(fm,opening,'grille',.040,2,dir);
  for(const y of [.373,.409,.447,.488,.530]){const w=mix(.57,.45,(y-.373)/.157);strip(fm,[[-w,y],[w,y]],.011,'crossCladEdge',.055,dir);}
  poly(fm,[[-.67,.288],[-.58,.339],[.58,.339],[.67,.288],[.53,.268],[-.53,.268]],'crossSkid',.049,2,dir);
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),p=[[.799,.484],[.952,.510],[.966,.735],[.859,.734],[.805,.663]];
   poly(m,p,'crossClad',.021,2,dir);poly(m,inset(p,.73),'grille',.037,2,dir);
   const x=.61,y=.367,l=Array.from({length:hi?12:7},(_,i)=>[x+.035*Math.cos(2*PI*i/(hi?12:7)),y+.026*Math.sin(2*PI*i/(hi?12:7))]);
   poly(m,l,'lampHousing',.064,1,dir);poly(m,inset(l,.63),'head',.074,1,dir);
  }
 },'front');
 group('cross-bi-beam-headlights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1],p=[[.455,.857],[.596,.865],[.833,.898],[.982,.931],[.967,.869],[.914,.828],[.735,.818],[.590,.841]];
   poly(m,p,'lampHousing',.023,3,dir);poly(m,inset(p,.92),'crossLens',.040,3,dir);
   strip(m,[[.481,.859],[.62,.872],[.805,.902],[.965,.926]],.013,'ledWhite',.056,dir);
   const projector=Array.from({length:hi?12:7},(_,i)=>[.81+.042*Math.cos(2*PI*i/(hi?12:7)),.856+.024*Math.sin(2*PI*i/(hi?12:7))]);
   poly(m,projector,'lensSilver',.052,1,dir);poly(m,inset(projector,.69),'head',.067,1,dir);
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[.879,.948],[.924,.938],[.978,.923],[1,.886],[.961,.852],[.925,.861]],'crossLens',.020,2,[s,0,0]);
   strip(sm,[[.894,.947],[.95,.931],[.994,.921]],.010,'ledWhite',.030,[s,0,0]);
  }
 },'front');
 group('cross-bonnet-seams',()=>{
  strip(deck,[[-.89,.70],[-.89,.80],[-.865,.91],[-.77,.958],[-.38,.985],[0,.989],[.38,.985],[.77,.958],[.865,.91],[.89,.80],[.89,.70]],.0038,'crossSeam',.012,[0,1,0]);
  for(const s of [-1,1])strip(deck,[[s*.58,.73],[s*.61,.81],[s*.67,.9]],.006,'paintHi',.012,[0,1,0]);
 });
 // Passenger cell is a dedicated compact SUV surface, with gently falling roof,
 // substantial body-colour rear pillar and comparatively upright tailgate.
 const cs=y=>interp(d.cabin,y);
 const cf=(front,u,y,o=0)=>{const [w,f,r,c]=cs(y);return [u*(w-c),y,front?f+.024*(1-u*u)+o:r-.018*(1-u*u)-o];};
 const cw=(s,t,y,o=0)=>{const [w,f,r,c]=cs(y);return [s*(w+.004*Math.sin(PI*t)+o),y,mix(r+c,f-c,t)];};
 const corner=(s,front,t,y,o=0)=>{const [w,f,r,c]=cs(y),a=t*PI/2;return [s*(w-c+(c+o)*Math.cos(a)),y,front?f-c+(c+o)*Math.sin(a):r+c-(c+o)*Math.sin(a)];};
 group('cross-greenhouse',()=>{
  for(const front of [false,true])grid((u,t)=>cf(front,mix(-1,1,u),mix(1.002,1.620,t)),ce,ch,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   grid((u,t)=>cw(s,u,mix(1.002,1.620,t)),cn,ch,'paint',[s,0,0]);
   for(const front of [false,true])grid((u,t)=>corner(s,front,u,mix(1.002,1.620,t)),cc,ch,'paint',[s,0,front?1:-1]);
  }
  const [w,f,r,c]=cs(1.620),center=[0,1.620,(r+f)/2],cap=(fn,n)=>{for(let k=0;k<n;k++)add([center,fn(k/n),fn((k+1)/n)],'paint',[0,1,0]);};
  for(const front of [false,true])cap(u=>cf(front,mix(-1,1,u),1.620),ce);
  for(const s of [-1,1]){cap(u=>cw(s,u,1.620),cn);for(const front of [false,true])cap(u=>corner(s,front,u,1.620),cc);}
  // Front roof panel is painted; thin black weatherstrips and sculpted shark fin.
  for(const s of [-1,1])strip((z,y,o)=>[s*.51,y+o,z],[[-1.24,1.620],[-.31,1.620],[.02,1.618]],.016,'pillar',.002,[0,1,0]);
  if(v.profile!=='taxi'){
   const pts=[[-.04,1.624,-1.175],[.04,1.624,-1.175],[.038,1.624,-1.37],[-.038,1.624,-1.37]],top=[[-.012,1.686,-1.32],[.012,1.686,-1.32]];
   add([pts[0],pts[3],top[0]],'paint',[-1,0,0]);add([pts[1],top[1],pts[2]],'paint',[1,0,0]);add([pts[0],top[0],top[1],pts[1]],'paint',[0,1,1]);add([pts[3],pts[2],top[1],top[0]],'paint',[0,1,-1]);
  }else{b.box(-.19,.19,1.625,1.720,-.13,.17,'taxiSign','taxiTop');}
 });
 const pane=(m,p,mat,o,dir)=>poly(m,p,mat,o,hi?3:1,dir);
 group('cross-windows',()=>{
  const front=(u,y,o)=>cf(true,u,y,o),ff=[[-.985,1.092],[.985,1.092],[1,1.482],[.92,1.526],[-.92,1.526],[-1,1.482]];
  pane(front,ff,'pillar',.018,[0,0,1]);pane(front,inset(ff,.946),'glassSwift',.033,[0,0,1]);
  for(const s of [-1,1]){
   grid((u,t)=>corner(s,true,mix(.48,1,u),mix(1.114,1.483,t),.027),hi?5:2,hi?9:3,'glassSwift',[s,0,1]);
   strip(front,[[s*.09,1.108],[s*.45,1.114],[s*.86,1.123]],.011,'black',.045,[0,0,1]);
   const m=(t,y,o)=>cw(s,t,y,o),dir=[s,0,0];
   // Pointed rear quarter glass and a continuous framed, not box-like, side window.
   const outline=[[.048,1.143],[.087,1.275],[.145,1.449],[.223,1.513],[.48,1.533],[.76,1.524],[.903,1.455],[.977,1.310],[.988,1.162],[.82,1.111],[.522,1.11],[.27,1.115],[.12,1.132]];
   pane(m,outline,'pillar',.022,dir);
   const panes=[[[.074,1.158],[.12,1.310],[.17,1.448],[.218,1.487],[.233,1.143],[.14,1.15]],[[.26,1.138],[.249,1.493],[.493,1.513],[.493,1.130]],[[.523,1.13],[.523,1.514],[.756,1.504],[.893,1.432],[.962,1.302],[.972,1.174],[.80,1.129]]];
   for(const p of panes)pane(m,p,'glassSwift',.035,dir);
   strip(m,[[.08,1.155],[.27,1.126],[.52,1.12],[.80,1.12],[.976,1.164]],.009,'crossCladEdge',.046,dir);
  }
  const rear=(u,y,o)=>cf(false,u,y,o),rr=[[-.97,1.139],[.97,1.139],[1,1.464],[.95,1.525],[-.95,1.525],[-1,1.464]];
  pane(rear,rr,'pillar',.021,[0,0,-1]);pane(rear,inset(rr,.92),'glassSwift',.035,[0,0,-1]);
  strip(rear,[[-.48,1.177],[.29,1.168]],.014,'black',.052,[0,0,-1]);
 });
 group('cross-hatch-spoiler',()=>{
  const sp=(u,t)=>{const p=cf(false,mix(-.98,.98,u),1.568-t*.025,.028+t*.134);p[1]+=t*.005;return p;};
  grid(sp,hi?17:6,hi?5:2,'paint',[0,1,-1]);grid((u,t)=>{const p=sp(u,t);p[1]-=.035;return p;},hi?17:6,2,'black',[0,-1,-1]);
  grid((u,t)=>{const p=sp(u,1);p[1]-=.035*t;return p;},hi?17:6,1,'paint',[0,0,-1]);
  strip((u,y,o)=>cf(false,u,y,o),[[-.40,1.529],[.40,1.529]],.010,'ledRed',.148,[0,0,-1]);
 });
 group('cross-horizontal-tail-lamps',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1],p=[[.343,.913],[.513,.905],[.761,.925],[.976,.972],[.971,1.037],[.832,1.054],[.565,1.020],[.390,.981]];
   poly(m,p,'lampHousing',.025,3,dir);poly(m,inset(p,.93),'crossLens',.042,3,dir);
   poly(m,[[.367,.96],[.576,.996],[.818,1.033],[.949,1.025],[.955,.974],[.799,.960],[.52,.953]],'tail',.050,2,dir);
   strip(m,[[.385,.969],[.58,.991],[.82,1.025],[.941,1.018]],.022,'ledRed',.063,dir);
   poly(m,[[.419,.925],[.746,.936],[.924,.969],[.898,.984],[.742,.973],[.438,.951]],'reverse',.059,2,dir);
   const sm=(t,y,o)=>side(s,t,y,o);poly(sm,[[0,.968],[.067,.962],[.144,1.032],[.097,1.061],[.025,1.055],[0,1.025]],'crossLens',.022,2,[s,0,0]);
   poly(sm,[[.004,1.023],[.029,1.043],[.095,1.049],[.132,1.032],[.069,1.003],[.004,.988]],'tail',.036,2,[s,0,0]);
   strip(sm,[[.008,1.026],[.074,1.043],[.12,1.034]],.016,'ledRed',.046,[s,0,0]);
  }
 },'rear');
 group('cross-hatch-and-rear-bumper',()=>{
  const dir=[0,0,-1],lower=[[-.964,.285],[-.86,.225],[.86,.225],[.964,.285],[.95,.40],[.84,.478],[.60,.576],[-.60,.576],[-.84,.478],[-.95,.40]];
  poly(rm,lower,'crossClad',.020,3,dir);
  const skid=[[-.70,.29],[-.59,.402],[-.40,.42],[.40,.42],[.59,.402],[.70,.29],[.55,.257],[-.55,.257]];
  poly(rm,skid,'crossSkid',.036,2,dir);
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o);
   poly(m,[[.79,.313],[.89,.340],[.929,.446],[.868,.441]],'reflector',.038,2,dir);
   strip(rm,[[s*.95,.931],[s*.85,.852],[s*.80,.644],[s*.71,.577]],.004,'crossSeam',.015,dir);
  }
  for(const front of [true,false]){const m=front?fm:rm,dir=[0,0,front?1:-1],y=front?.583:.790;
   poly(m,[[-.283,y-.081],[.283,y-.081],[.283,y+.081],[-.283,y+.081]],'plateFrame',.058,2,dir);
   poly(m,[[-.265,y-.065],[.265,y-.065],[.265,y+.065],[-.265,y+.065]],'plate',.071,1,dir);
  }
 });
 group('cross-door-panels-and-mirrors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   for(const p of [[[.251,1.045],[.25,.955],[.288,.734],[.295,.356],[.31,.328],[.48,.328],[.48,1.023]],[[.48,1.023],[.48,.328],[.682,.333],[.721,.369],[.737,.738],[.756,.999]]])strip(m,p,.0043,'crossSeam',.026,dir);
   strip(m,[[.235,.824],[.39,.809],[.57,.816],[.72,.837]],.0065,'paintHi',.020,dir);
   for(const t of [.333,.548]){
    const p=[[t-.032,.934],[t-.028,.962],[t+.027,.961],[t+.046,.95],[t+.029,.93]];
    poly(m,p,'crossSeam',.020,2,dir);poly(m,inset(p,.80),'paint',.034,2,dir);
   }
   if(s===-1){const f=[[.095,.908],[.149,.908],[.149,.972],[.095,.972]];strip(m,[...f,f[0]],.004,'crossSeam',.018,dir);}
   // White door-mounted mirror, black stalk and realistic rounded shell.
   const cx=s*.976,cz=.793,yy=1.194;b.box(Math.min(s*.79,cx),Math.max(s*.79,cx),1.069,1.131,cz-.047,cz+.053,'black');
   const n=hi?18:9,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+.084*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.72,yy+.055*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-.089,.78),ring(cz-.054,1),ring(cz+.042,.92),ring(cz+.095,.4)],(j,i)=>Math.sin(i*2*PI/n)<-.32?'crossClad':'paint','mirror','paint');
   add(ring(cz-.091,.755),'mirror',[0,0,-1]);b.box(cx-.063,cx+.063,yy-.018,yy-.010,cz+.066,cz+.075,'reverse');
  }
 });
 group('cross-dual-tone-wheels',()=>{
  const n=ultra?68:hi?24:10,wh=d.tireWidth;
  for(const z of axles)for(const s of [-1,1]){
   const x=s*d.trackFront/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],rings=hi?[[-wh*.50,.83],[-wh*.45,.94],[-wh*.32,1],[wh*.32,1],[wh*.45,.94],[wh*.50,.83]]:[[-wh*.5,.85],[-wh*.32,1],[wh*.32,1],[wh*.5,.85]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [oa,ra]=rings[j],[ob,rb]=rings[j+1],a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,R*ra,oa),pt(c,R*ra,oa),pt(c,R*rb,ob),pt(a,R*rb,ob)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),m,[s,0,0]);
   disc(R*.83,-wh*.51,'rubber');disc(R*.83,wh*.51,'rubber');disc(.232,wh*.530,'rimDark');disc(.216,wh*.542,'black');disc(.175,wh*.550,'brakeDisc');
   // Five pairs of machined, swept spokes on the black wheel barrel.
   for(let k=0;k<5;k++){const a=2*PI*k/5,p=(r,t,o=wh*.56)=>pt(a+t,r,o);
    for(const h of [-1,1]){add([p(.062,h*.11),p(.127,h*.15),p(.228,h*.28),p(.232,h*.09),p(.137,h*.015)],'rimDark',[s,0,0]);
     add([p(.069,h*.12,wh*.57),p(.132,h*.155,wh*.57),p(.226,h*.265,wh*.57),p(.231,h*.16,wh*.57),p(.136,h*.06,wh*.57)],'rim',[s,0,0]);}
   }
   for(let k=0;k<n;k++){const a=2*PI*k/n,c=2*PI*(k+1)/n;add([pt(a,.233,wh*.57),pt(c,.233,wh*.57),pt(c,.223,wh*.57),pt(a,.223,wh*.57)],'rim',[s,0,0]);}
   disc(.061,wh*.59,'rim');disc(.032,wh*.60,'rimDark');
  }
 });
 return {faces:b.faces,precision:'TOYOTA COROLLA CROSS',construction:d.construction,axles,bt:1.04,R,plateFront:.583,plateRear:.790,badgeFront:.849,badgeRear:1.015};
}
