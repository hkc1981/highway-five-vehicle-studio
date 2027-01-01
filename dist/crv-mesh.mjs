// Dedicated original CR-V body, front fascia, greenhouse, wrap-around vertical
// rear lamp assemblies and black alloy wheels. No shared passenger loft.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(i-1,0)],q=rows[Math.min(i+2,rows.length-1)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,k)=>{k++;const d=(b[k]-v)/h,m=s((v-p[k])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[k]-b[k])/Math.max(1e-6,q[0]-b[0]));
 return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[k]+(u**3-u*u)*h*n,Math.min(v,b[k]),Math.max(v,b[k]));});
}
export function crvMesh(v,d,detail,b){
 const hi=!!detail,ultra=detail==='ultra',R=d.tire,cy=R+.004,B=d.width/2,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F];
 const nx=ultra?63:hi?17:7,ny=ultra?43:hi?9:4,nt=ultra?128:hi?23:9,ns=ultra?40:hi?6:3,cn=ultra?74:hi?16:7,ch=ultra?50:hi?10:5,ce=ultra?44:hi?11:4,ccn=ultra?16:hi?4:2;
 let part='',fascia=null;
 const group=(name,fn,side=null)=>{part=name;fascia=side;fn();fascia=null;};
 const add=(p,m,dir=null)=>{if(dir){const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();}
 const n=b.faces.length;b.add(p,m,true);if(b.faces.length>n){const f=b.faces.at(-1);f.part=part;if(fascia)f.fascia=fascia;}};
 const grid=(fn,nu,nv,m,dir)=>{let prev;for(let j=0;j<=nv;j++){let row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],m,dir);prev=row;}};
 const skin=(front,u,y,o=0)=>{const [w,z,round]=interp(front?d.nose:d.rear,y),s=front?1:-1;
 // Flared corner cheeks at the grille and angular lower bumper.
 const bevel=front?.020*Math.exp(-(((y-.51)/.16)**2))*Math.pow(Math.abs(u),4):0;
 return [u*w,y,z-s*(round*Math.pow(Math.abs(u),3.3)+bevel)+s*o];};
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o);
 const shoulder=t=>interp(d.body,t),belt=t=>shoulder(t)[0];
 const side=(s,t,y,o=0)=>{
  t=clamp(t,0,1);
  const a=clamp((y-.215)/(belt(t)-.215),0,1),r=rm(1,mix(.215,1.145,a)),f=fm(1,mix(.215,1.115,a)),z=mix(r[2],f[2],t);
  const edge=mix(r[0],f[0],t),delta=shoulder(t)[1]-mix(.879,.865,t),fade=Math.sin(t*PI)**.4;
  const doorDip=-.043*Math.exp(-(((t-.46)/.29)**2))*Math.exp(-(((a-.47)/.32)**2));
  const flare=.015*Math.exp(-(((a-.72)/.18)**2))*(Math.exp(-(((t-.18)/.13)**2))+Math.exp(-(((t-.81)/.12)**2)));
  const lower=-.041*Math.exp(-(((a-.10)/.16)**2)),line=.010*Math.exp(-(((a-.88)/.047)**2));
  return [s*(Math.min(B,edge+delta+fade*(doorDip+flare+lower+line))+o),y,z];
 };
 const hood=(t,u,o=0)=>{
  t=clamp(t,0,1);u=clamp(u,-1,1);
  const y=belt(t),w=side(1,t,y)[0],a=rm(u,1.145),f=fm(u,1.115);
  const crown=(.027+.014*Math.exp(-(((t-.8)/.20)**2)))*(1-u*u)*Math.sin(PI*t)**.5;
  // Raised side ridges on the long bonnet, smooth across the center.
  const press=.014*Math.exp(-(((Math.abs(u)-.64)/.13)**2))*Math.sin(PI*t)**.8*Math.max(0,(t-.62)/.38);
  return [u*w,y+crown+press+o,mix(a[2],f[2],t)];
 };
 // Solve real wheel openings against the curved side rather than placing wheels on a slab.
 const ar=R+.040,arch=t=>{
 const dist=y=>Math.min(...axles.map(z=>Math.hypot(side(1,t,y)[2]-z,y-cy)));
 if(dist(cy)>=ar)return .215;let l=cy,h=belt(t)-.025;for(let i=0;i<13;i++){const m=(l+h)/2;if(dist(m)<ar)l=m;else h=m;}return (l+h)/2;};
 const coord=(t,y)=>side(1,t,y)[2];
 const tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 const polygon=(map,pts,mat,o,sub=hi?2:1,dir=null)=>{
  if(!hi)sub=1;
  if(sub===1){add(pts.map(p=>map(...p,o)),mat,dir);return;}
  const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  for(let k=0;k<pts.length;k++){const a=pts[k],z=pts[(k+1)%pts.length],p=(i,j)=>map(c[0]+(a[0]-c[0])*i/sub+(z[0]-c[0])*j/sub,c[1]+(a[1]-c[1])*i/sub+(z[1]-c[1])*j/sub,o);
   for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){add([p(i,j),p(i+1,j),p(i,j+1)],mat,dir);if(i+j<sub-1)add([p(i+1,j),p(i+1,j+1),p(i,j+1)],mat,dir);}
  }
 };
 const strip=(map,pts,width,mat,o,dir=null)=>{
  for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l*width/2,dx/l*width/2],steps=Math.max(1,Math.ceil(l*(hi?9:3)));let prev;
   for(let j=0;j<=steps;j++){const t=j/steps,x=mix(a[0],c[0],t),y=mix(a[1],c[1],t),row=[map(x+n[0],y+n[1],o),map(x-n[0],y-n[1],o)];if(prev)add([prev[0],row[0],row[1],prev[1]],mat,dir);prev=row;}
  }
 };
 const inset=(p,k)=>{const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);return p.map(q=>[mix(c[0],q[0],k),mix(c[1],q[1],k)]);};
 const ellipse=(x,y,rx,ry,n)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n)]);
 const inside=(p,poly)=>{let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],c=poly[j];if((a[1]>p[1])!==(c[1]>p[1])&&p[0]<(c[0]-a[0])*(p[1]-a[1])/(c[1]-a[1])+a[0])yes=!yes;}return yes;};
 group('crv-body-shell',()=>{
  for(const front of [true,false])grid((u,t)=>skin(front,mix(-1,1,u),mix(.215,front?1.115:1.145,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   // Sample the wheel opening endpoints exactly, keeping the fender shape at low LOD.
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?32:hi?11:4;
   for(const z of axles)for(let i=0;i<=n;i++){const a=PI*i/n,y=cy+ar*Math.sin(a);ts.add(tsFor(z+ar*Math.cos(a),y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));if(prev)for(let j=0;j<ns;j++)add([prev[j],row[j],row[j+1],prev[j+1]],'paint',[s,0,0]);prev=row;}
   for(const z of axles){
    grid((u,t)=>{const a=u*PI,y=cy+ar*Math.sin(a),zz=z+ar*Math.cos(a),p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-.13,Math.abs(p[0]),t),y,zz];},hi?22:8,1,'underbody',[s,0,0]);
    grid((u,t)=>{const a=mix(-.20,PI+.20,u),r=ar+mix(.005,.047,t),y=cy+r*Math.sin(a),zz=z+r*Math.cos(a);return side(s,tsFor(zz,y),y,.014+.007*Math.sin(PI*t));},hi?24:9,hi?3:1,'paintDark',[s,0,0]);
    // Body-colour hybrid fender extensions; a thin dark inner trim gives depth.
    grid((u,t)=>{const a=u*PI,r=ar+mix(.046,.071,t),y=cy+r*Math.sin(a),zz=z+r*Math.cos(a);return side(s,tsFor(zz,y),y,.022+.007*Math.sin(PI*t));},hi?24:9,2,'paint',[s,0,0]);
   }
   grid((u,t)=>side(s,mix(.23,.72,u),mix(.237,.369,t),.024+.012*Math.sin(PI*t)),hi?17:6,hi?3:1,'paint',[s,0,0]);
   strip((t,y,o)=>side(s,t,y,o),[[.22,.265],[.38,.256],[.60,.256],[.73,.269]],.019,'bumper',.037,[s,0,0]);
  }
  grid((u,t)=>hood(t,mix(-1,1,u)),nx,nt,'paint',[0,1,0]);
  b.box(-.69,.69,.198,.25,-2.00,2.00,'underbody');
 });
 // Large six-sided grille between connected narrow lamps (the 2026 e:HEV face).
 group('crv-grille',()=>{
  const p=[[-.69,.983],[-.625,.867],[-.51,.720],[-.36,.706],[.36,.706],[.51,.720],[.625,.867],[.69,.983],[.57,1.030],[-.57,1.030]];
  polygon(fm,p,'chromeDark',.021,3,[0,0,1]);const inner=inset(p,.965);polygon(fm,inner,'grille',.043,3,[0,0,1]);
  if(hi)for(let row=0,y=.746;y<=1.005;y+=.053,row++)for(let x=-.58+(row%2)*.067;x<.59;x+=.134){
   const cell=ellipse(x,y,.071,.031,6);if(!cell.every(a=>inside(a,inner)))continue;strip(fm,[...cell,cell[0]],.008,'crvGrille',.052,[0,0,1]);
  }
  if(!hi)for(const y of [.77,.83,.89,.95,1.005])strip(fm,[[-.48,y],[.48,y]],.008,'crvGrille',.052,[0,0,1]);
  strip(fm,[[-.91,1.018],[-.64,1.035],[0,1.046],[.64,1.035],[.91,1.018]],.018,'crvGrille',.063,[0,0,1]);
  // Satin black lower intake and angular flank openings with a body-colour lip.
  const lower=[[-.72,.292],[-.62,.276],[.62,.276],[.72,.292],[.64,.397],[.55,.458],[-.55,.458],[-.64,.397]];
  polygon(fm,lower,'bumper',.020,2,[0,0,1]);polygon(fm,inset(lower,.91),'grille',.037,2,[0,0,1]);
  for(const y of [.325,.369,.408])strip(fm,[[-.58,y],[.58,y]],.011,'crvGrille',.051,[0,0,1]);
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),p=[[.61,.32],[.88,.30],[.96,.34],[.924,.42],[.851,.43],[.802,.565],[.761,.554],[.764,.391],[.64,.376]];
   polygon(m,p,'bumper',.035,2,[0,0,1]);strip(m,[[.68,.322],[.87,.32],[.94,.35]],.016,'crvGrille',.054,[0,0,1]);
  }
 },'front');
 group('crv-slim-headlights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),p=[[.595,1.023],[.775,1.037],[.930,1.075],[.986,1.074],[.972,1.013],[.898,.945],[.788,.932],[.656,.933]];
   polygon(m,p,'lampHousing',.031,3,[0,0,1]);polygon(m,inset(p,.90),'crvLens',.046,3,[0,0,1]);
   strip(m,[[.621,1.011],[.783,1.018],[.913,1.048],[.971,1.059]],.014,'ledWhite',.068,[0,0,1]);
   for(let k=0;k<3;k++){const x=.677+.090*k,y=.972+.012*k;polygon(m,[[x-.025,y-.017],[x+.035,y-.013],[x+.041,y+.013],[x-.030,y+.017]],'head',.062,1,[0,0,1]);}
   const sm=(t,y,o)=>side(s,t,y,o);
   polygon(sm,[[.955,1.013],[.997,1.069],[1,1.010],[.984,.963]],'lampHousing',.022,2,[s,0,0]);
   strip(sm,[[.969,1.027],[.998,1.055]],.012,'ledWhite',.032,[s,0,0]);
  }
 },'front');
 group('crv-hood-seams',()=>{
  strip((u,t,o)=>hood(t,u,o),[[-.92,.67],[-.92,.82],[-.89,.93],[-.77,.975],[-.38,.986],[0,.989],[.38,.986],[.77,.975],[.89,.93],[.92,.82],[.92,.67]],.0037,'panelGap',.020,[0,1,0]);
  for(const s of [-1,1])strip((t,y,o)=>side(s,t,y,o),[[.69,1.112],[.80,1.117],[.93,1.11],[.97,1.106]],.004,'crvSeam',.024,[s,0,0]);
 });
 const cs=y=>interp(d.cabin,y);
 const cf=(front,u,y,o=0)=>{const [w,f,r,c]=cs(y);return [u*(w-c),y,front?f+.026*(1-u*u)+o:r-.021*(1-u*u)-o];};
 const cw=(s,t,y,o=0)=>{const [w,f,r,c]=cs(y);return [s*(w+.004*Math.sin(PI*t)+o),y,mix(r+c,f-c,t)];};
 const corner=(s,front,t,y,o=0)=>{const [w,f,r,c]=cs(y),a=t*PI/2;return [s*(w-c+(c+o)*Math.cos(a)),y,front?f-c+(c+o)*Math.sin(a):r+c-(c+o)*Math.sin(a)];};
 group('crv-greenhouse',()=>{
  // Painted C/D pillars and roof rail channel. Glass pieces are independent.
  for(const front of [false,true])grid((u,t)=>cf(front,mix(-1,1,u),mix(1.111,1.680,t)),ce,ch,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   grid((u,t)=>cw(s,u,mix(1.111,1.680,t)),cn,ch,'paint',[s,0,0]);
   for(const front of [false,true])grid((u,t)=>corner(s,front,u,mix(1.111,1.680,t)),ccn,ch,'paint',[s,0,front?1:-1]);
  }
  const [w,f,r,c]=cs(1.680),center=[0,1.680,(f+r)/2],cap=(fn,n)=>{for(let i=0;i<n;i++)add([center,fn(i/n),fn((i+1)/n)],'paint',[0,1,0]);};
  for(const front of [false,true])cap(u=>cf(front,mix(-1,1,u),1.680),ce);
  for(const s of [-1,1]){cap(u=>cw(s,u,1.680),cn);for(const front of [false,true])cap(u=>corner(s,front,u,1.680),ccn);}
 });
 const pane=(map,p,mat,o,dir)=>{
 // Preserve a curved patch at low LOD, especially the raked windscreen and quarter light.
 const center=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]),n=hi?3:2;
 for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length],point=(i,j)=>map(center[0]+(a[0]-center[0])*i/n+(b[0]-center[0])*j/n,center[1]+(a[1]-center[1])*i/n+(b[1]-center[1])*j/n,o);
 for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){add([point(i,j),point(i+1,j),point(i,j+1)],mat,dir);if(i+j<n-1)add([point(i+1,j),point(i+1,j+1),point(i,j+1)],mat,dir);}}
 };
 group('crv-windshield',()=>{
  const m=(u,y,o)=>cf(true,u,y,o),outline=[[-1,1.164],[1,1.164],[1,1.565],[.96,1.584],[-.96,1.584],[-1,1.565]];
  pane(m,outline,'pillar',.020,[0,0,1]);pane(m,inset(outline,.956),'glassSwift',.038,[0,0,1]);
  for(const s of [-1,1]){
   grid((u,t)=>corner(s,true,mix(.57,1,u),mix(1.183,1.557,t),.027),hi?5:2,hi?8:3,'glassSwift',[s,0,1]);
   strip(m,[[s*.07,1.182],[s*.47,1.185],[s*.83,1.192]],.009,'black',.055,[0,0,1]);
  }
 });
 group('crv-side-windows',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>cw(s,t,y,o),dir=[s,0,0];
   // Three distinct windows with a tapered quarter light and narrow black pillars.
   const outline=[[.035,1.235],[.054,1.407],[.12,1.553],[.20,1.590],[.93,1.590],[.974,1.537],[.989,1.229],[.84,1.181],[.55,1.185],[.25,1.198],[.11,1.218]];
   pane(m,outline,'chrome',.022,dir);pane(m,inset(outline,.971),'pillar',.032,dir);
   const panes=[[[.053,1.255],[.075,1.397],[.135,1.548],[.244,1.569],[.249,1.204],[.13,1.22]],[[.274,1.207],[.274,1.569],[.552,1.571],[.551,1.191]],[[.578,1.191],[.579,1.572],[.91,1.573],[.965,1.529],[.972,1.239],[.86,1.195]]];
   for(const p of panes)pane(m,p,'glassSwift',.046,dir);
   strip(m,[[.105,1.218],[.30,1.196],[.54,1.185],[.78,1.181],[.97,1.223]],.011,'chrome',.048,dir);
  }
 });
 group('crv-hatch-glass-and-spoiler',()=>{
  const m=(u,y,o)=>cf(false,u,y,o),p=[[-.955,1.205],[.955,1.205],[.99,1.550],[.93,1.576],[-.93,1.576],[-.99,1.550]];
  pane(m,p,'pillar',.022,[0,0,-1]);pane(m,inset(p,.94),'glassSwift',.040,[0,0,-1]);
  strip(m,[[-.60,1.236],[.27,1.254]],.013,'black',.061,[0,0,-1]);
  // Roof spoiler slopes rearward above the hatch; black underside and brake light.
  const spoiler=(u,t)=>{const q=cf(false,mix(-.99,.99,u),1.609-t*.022,.012+t*.145);q[1]+=t*.010;return q;};
  grid(spoiler,hi?15:5,hi?4:2,'paint',[0,1,-1]);
  grid((u,t)=>{const q=spoiler(u,t);q[1]-=.033;return q;},hi?15:5,2,'black',[0,-1,-1]);
  grid((u,t)=>{const q=spoiler(u,1);q[1]-=t*.033;return q;},hi?15:5,1,'black',[0,0,-1]);
  strip(m,[[-.45,1.583],[.45,1.583]],.012,'ledRed',.137,[0,0,-1]);
  for(const s of [-1,1]){
   const path=[[-1.57,1.639],[-1.35,1.667],[-.25,1.667],[.02,1.645]];
   const m=(z,y,o)=>[s*.616,y+o,z];strip(m,path,.034,'rail',.015,[0,1,0]);
  }
 });
 // Tall taillamps extend from quarter pillars down and across the hatch.
 group('crv-l-tail-lights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1];
   const h=[[.405,1.099],[.607,1.107],[.765,1.131],[.941,1.143],[.987,1.119],[.955,1.057],[.855,1.026],[.667,1.019],[.49,1.039]];
   polygon(m,h,'lampHousing',.028,3,dir);polygon(m,inset(h,.91),'crvLens',.047,3,dir);
   polygon(m,[[.453,1.079],[.605,1.088],[.78,1.112],[.944,1.122],[.94,1.072],[.82,1.045],[.628,1.041],[.52,1.049]],'tail',.061,2,dir);
   strip(m,[[.462,1.080],[.56,1.056],[.73,1.063],[.884,1.086],[.963,1.124]],.020,'ledRed',.073,dir);
   strip(m,[[.515,1.091],[.655,1.096],[.75,1.113]],.011,'reverse',.075,dir);
   // Rear corner: continuous red light on the D pillar, wrapping around the side.
   const c=(u,y,o)=>corner(s,false,u,y,o);
   const p=[[.13,1.139],[.10,1.223],[.30,1.302],[.49,1.390],[.67,1.558],[.83,1.567],[.985,1.559],[.98,1.423],[.91,1.31],[.78,1.216],[.62,1.143]];
   polygon(c,p,'lampHousing',.031,3,[s,0,-1]);polygon(c,inset(p,.89),'tail',.052,3,[s,0,-1]);
   strip(c,[[.82,1.544],[.78,1.424],[.72,1.338],[.58,1.257],[.32,1.179],[.22,1.151]],.025,'ledRed',.068,[s,0,-1]);
   const sm=(t,y,o)=>side(s,t,y,o);
   polygon(sm,[[.003,1.139],[.075,1.143],[.12,1.112],[.083,1.057],[.009,1.071]],'lampHousing',.028,2,[s,0,0]);
   strip(sm,[[.003,1.123],[.071,1.121],[.097,1.107]],.019,'ledRed',.044,[s,0,0]);
   polygon(m,[[.67,.442],[.88,.442],[.906,.466],[.688,.478]],'reflector',.031,1,dir);
  }
  const lower=[[-.86,.255],[.86,.255],[.92,.355],[.75,.412],[-.75,.412],[-.92,.355]];
  polygon(rm,lower,'bumper',.024,2,[0,0,-1]);
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),p=[[.58,.292],[.83,.292],[.87,.345],[.60,.351]];
   polygon(m,p,'chrome',.046,1,[0,0,-1]);polygon(m,inset(p,.73),'exhaust',.055,1,[0,0,-1]);
  }
 },'rear');
 group('crv-tailgate-and-plates',()=>{
  for(const s of [-1,1])strip(rm,[[s*.82,1.015],[s*.81,.93],[s*.78,.66],[s*.71,.50]],.005,'crvSeam',.024,[0,0,-1]);
  for(const front of [true,false]){const m=front?fm:rm,dir=[0,0,front?1:-1],y=front?.572:.944;
   polygon(m,[[-.275,y-.078],[.275,y-.078],[.275,y+.078],[-.275,y+.078]],'plateFrame',.064,1,dir);
   polygon(m,[[-.252,y-.060],[.252,y-.060],[.252,y+.060],[-.252,y+.060]],'plate',.071,1,dir);
  }
 });
 group('crv-door-panels-and-mirrors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   for(const p of [[[.199,1.153],[.20,.98],[.268,.78],[.283,.38],[.31,.303],[.467,.302],[.467,1.132]],[[.467,1.132],[.467,.302],[.692,.307],[.715,.37],[.726,.81],[.737,1.12]]])strip(m,p,.0042,'crvSeam',.028,dir);
   strip(m,[[.06,1.146],[.20,1.135],[.40,1.119],[.61,1.110],[.82,1.111],[.96,1.11]],.0065,'paintHi',.021,dir);
   strip(m,[[.245,.436],[.35,.412],[.55,.412],[.72,.445]],.012,'paintHi',.025,dir);
   for(const t of [.321,.554]){const p=[[t-.033,1.027],[t-.036,1.056],[t+.033,1.059],[t+.045,1.044],[t+.033,1.024]];
    polygon(m,p,'crvSeam',.030,2,dir);polygon(m,inset(p,.76),'paint',.043,2,dir);}
   if(s===-1){const p=[[.10,1.022],[.157,1.022],[.162,.901],[.10,.901]];strip(m,[...p,p[0]],.005,'crvSeam',.028,dir);}
   // Door-mounted mirror and indicator, not perched on the A pillar.
   const p=m(.713,1.079,0),cx=p[0]+s*.100,cz=p[2]-.025,yy=1.171;
   b.box(Math.min(p[0],cx),Math.max(p[0],cx),1.059,1.106,cz-.041,cz+.048,'black');
   const n=hi?14:8,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+.100*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.72,yy+.065*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-.082,.82),ring(cz-.045,1),ring(cz+.041,.92),ring(cz+.101,.46)],()=> 'crvGrille','mirror','crvGrille');add(ring(cz-.085,.72),'mirror',[0,0,-1]);
   b.box(cx-.066,cx+.066,yy-.015,yy-.006,cz+.075,cz+.087,'reverse');
  }
 });
 group('crv-black-alloy-wheels',()=>{
  const n=ultra?60:hi?24:12,wh=d.tireWidth;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const x=s*(i?d.trackFront:d.trackRear)/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],rings=hi?[[-wh*.5,.83],[-wh*.46,.94],[-wh*.30,1],[wh*.30,1],[wh*.46,.94],[wh*.50,.83]]:[[-wh*.50,.85],[-wh*.32,1],[wh*.32,1],[wh*.50,.85]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [oa,ra]=rings[j],[ob,rb]=rings[j+1],a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,R*ra,oa),pt(c,R*ra,oa),pt(c,R*rb,ob),pt(a,R*rb,ob)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),m,[s,0,0]);
   disc(R*.829,-wh*.51,'rubber');disc(R*.829,wh*.51,'rubber');disc(.254,wh*.53,'crvWheel');disc(.233,wh*.545,'black');disc(.177,wh*.55,'brakeDisc');
   // 19-inch gloss-black five paired spokes, each Y branch individually formed.
   for(let k=0;k<5;k++){
    const a=2*PI*k/5,p=(r,t,o=wh*.59)=>pt(a+t,r,o);
    for(const h of [-1,1])add([p(.059,h*.19),p(.122,h*.18),p(.245,h*.245),p(.246,h*.075),p(.137,h*.035),p(.065,h*.03)],'crvWheel',[s,0,0]);
   }
   disc(.061,wh*.61,'crvWheel');disc(.037,wh*.62,'rimDark');
   if(hi)for(let k=0;k<5;k++){const a=k*2*PI/5;add([pt(a-.14,.038,wh*.63),pt(a+.14,.038,wh*.63),pt(a+.09,.056,wh*.63),pt(a-.09,.056,wh*.63)],'chromeDark',[s,0,0]);}
  }
 });
 return {faces:b.faces,precision:'HONDA CR-V',construction:d.construction,axles,bt:1.14,R,plateFront:.572,plateRear:.944,badgeFront:.904,badgeRear:1.184};
}
