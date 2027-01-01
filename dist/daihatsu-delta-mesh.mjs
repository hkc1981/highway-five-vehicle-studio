// Independent hand-authored 1970s Daihatsu Delta flatbed, based on the user's
// green farm truck photo and period models. Not the Carry shell. +z is forward.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function section(rows,y){
 let i=0;while(i<rows.length-2&&y>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],t=clamp((y-a[0])/h,0,1),tan=(x,z)=>x*z>0?2*x*z/(x+z):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,dp=(v-p[j])/Math.max(.001,a[0]-p[0]),dq=(q[j]-b[j])/Math.max(.001,q[0]-b[0]);return clamp((2*t**3-3*t*t+1)*v+(t**3-2*t*t+t)*h*tan(dp,d)+(-2*t**3+3*t*t)*b[j]+(t**3-t*t)*h*tan(d,dq),Math.min(v,b[j]),Math.max(v,b[j]));});
}
export function deltaMesh(v,d,detail,b){
 const hi=!!detail,ultra=detail==='ultra',R=d.tire,cy=R+.004,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F],H=d.height;
 const n=ultra?80:hi?18:6,rows=ultra?100:hi?20:9,cn=ultra?28:hi?5:3;
 let part='',fascia=null;
 const group=(name,fn,end=null)=>{part=name;fascia=end;const start=b.faces.length;fn();for(let j=start;j<b.faces.length;j++){b.faces[j].part=name;if(end)b.faces[j].fascia=end;}fascia=null;};
 const add=(p,m,dir=null)=>{if(dir){const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();}b.add(p,m,true);};
 const grid=(fn,nu,nv,m,dir)=>{let prev;for(let j=0;j<=nv;j++){const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],m,dir);prev=row;}};
 const sec=y=>section(d.cab,y);
 const face=(front,u,y,o=0)=>{const [w,f,r,c]=sec(y);return [u*(w-c),y,front?f+.014*(1-u*u)+o:r-.014*(1-u*u)-o];};
 const fm=(u,y,o)=>face(true,u,y,o),rm=(u,y,o)=>face(false,u,y,o);
 const side=(s,t,y,o=0)=>{const [w,f,r,c]=sec(y);return [s*(w+.004*Math.sin(PI*t)+o),y,mix(r+c,f-c,t)];};
 const corner=(s,front,a,y,o=0)=>{const [w,f,r,c]=sec(y),t=a*PI/2;return [s*(w-c+(c+o)*Math.cos(t)),y,front?f-c+(c+o)*Math.sin(t):r+c-(c+o)*Math.sin(t)];};
 const patch=(fn,y0,y1,l0,r0,l1,r1,mat,o,nu=hi?12:3,nv=hi?9:3,dir=null)=>grid((u,t)=>fn(mix(mix(l0,l1,t),mix(r0,r1,t),u),mix(y0,y1,t),o),nu,nv,mat,dir);
 const poly=(fn,p,m,o,dir=null)=>add(p.map(q=>fn(q[0],q[1],o)),m,dir);
 const strip=(fn,a,c,w,m,o,dir=null)=>{const dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,X=-dy/l*w/2,Y=dx/l*w/2;grid((u,t)=>fn(mix(a[0],c[0],t)+mix(-X,X,u),mix(a[1],c[1],t)+mix(-Y,Y,u),o),1,Math.max(1,Math.ceil(l*(hi?12:4))),m,dir);};
 const ar=R+.031,sz=(t,y)=>side(1,t,y)[2],tf=(z,y)=>clamp((z-sz(0,y))/(sz(1,y)-sz(0,y)),0,1);
 const arch=t=>{const dist=y=>Math.hypot(sz(t,y)-F,y-cy);if(dist(cy)>=ar)return .46;let l=cy,h=.82;for(let i=0;i<14;i++){const mid=(l+h)/2;if(dist(mid)<ar)l=mid;else h=mid;}return Math.max(.46,(l+h)/2);};
 group('delta-cab-shell',()=>{
  for(const front of [true,false])grid((u,t)=>face(front,mix(-1,1,u),mix(.46,H,t)),n,rows,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:n+1},(_,i)=>i/n));for(let k=0;k<=(hi?20:7);k++){const a=k*PI/(hi?20:7),y=cy+ar*Math.sin(a);ts.add(tf(F+ar*Math.cos(a),y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){const y=arch(t),row=Array.from({length:Math.max(3,Math.round(rows*.26))+1},(_,j)=>side(s,t,mix(y,.855,j/Math.max(3,Math.round(rows*.26)))));if(prev)for(let k=0;k<row.length-1;k++)add([prev[k],row[k],row[k+1],prev[k+1]],'paint',[s,0,0]);prev=row;}
   grid((u,t)=>side(s,u,mix(.855,H,t)),n,Math.round(rows*.74),'paint',[s,0,0]);
   for(const front of [false,true])grid((u,t)=>corner(s,front,u,mix(.46,H,t)),cn,rows,'paint',[s,0,front?1:-1]);
   // Actual cut-out, rolled painted fender lip and dark inner wheel well.
   grid((u,t)=>{const a=u*PI,z=F+ar*Math.cos(a),y=cy+ar*Math.sin(a),p=side(s,tf(z,y),y);return [s*mix(Math.abs(p[0])-.11,Math.abs(p[0]),t),y,z];},hi?24:8,1,'underbody',[s,0,0]);
   grid((u,t)=>{const a=u*PI,r=ar+mix(.004,.040,t),z=F+r*Math.cos(a),y=cy+r*Math.sin(a);return side(s,tf(z,y),y,.009+.008*Math.sin(PI*t));},hi?32:10,hi?3:1,'paint',[s,0,0]);
  }
  const [w,f,r,c]=sec(H),ctr=[0,H,(f+r)/2],cap=(fn,k)=>{for(let i=0;i<k;i++)add([ctr,fn(i/k),fn((i+1)/k)],'paint',[0,1,0]);};
  for(const front of [false,true])cap(u=>face(front,mix(-1,1,u),H),n);
  for(const s of [-1,1]){cap(u=>side(s,u,H),n);for(const front of [false,true])cap(u=>corner(s,front,u,H),cn);}
  b.box(-.62,.62,.455,.486,.72,2.195,'underbody');
 });
 group('delta-windshield',()=>{
  // Large single, near-upright pane with period thick rubber gasket.
  patch(fm,1.305,1.880,-.995,.995,-.914,.914,'deltaGasket',.015,hi?13:5,hi?11:4,[0,0,1]);
  patch(fm,1.329,1.851,-.952,.952,-.870,.870,'glassDelta',.033,hi?13:5,hi?11:4,[0,0,1]);
  for(const s of [-1,1]){
   strip(fm,[s*.14,1.334],[s*.57,1.395],.016,'deltaWiper',.044,[0,0,1]);
   strip(fm,[s*.57,1.395],[s*.88,1.380],.017,'black',.051,[0,0,1]);
   strip(fm,[s*.10,1.310],[s*.14,1.335],.018,'deltaSteel',.045,[0,0,1]);
  }
 });
 group('delta-cab-doors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   patch(m,1.255,1.857,.025,.971,.080,.848,'deltaGasket',.012,hi?12:4,hi?10:4,dir);
   patch(m,1.284,1.827,.058,.939,.109,.816,'glassDelta',.028,hi?12:4,hi?9:3,dir);
   // Thin wind deflector/quarter pane fitted into old-fashioned door glazing.
   strip(m,[.724,1.282],[.675,1.825],.022,'deltaGasket',.035,dir);
   strip(m,[.726,1.282],[.681,1.825],.006,'deltaSteel',.042,dir);
   for(const [a,c] of [[[.038,.796],[.024,1.865]],[[.024,1.865],[.852,1.865]],[[.97,1.255],[.95,.885]],[[.038,.796],[.212,.760]],[[.212,.760],[.27,.770]]])strip(m,a,c,.005,'deltaPanel',.020,dir);
   patch(m,1.195,1.239,.138,.27,.138,.27,'deltaDarkSteel',.022,4,2,dir);
   patch(m,1.207,1.233,.143,.258,.143,.258,'deltaSteel',.036,4,1,dir);
   strip(m,[.05,.925],[.865,.925],.012,'deltaPanel',.017,dir);
   b.box(s>0?.66:-.837,s>0?.837:-.66,.382,.441,.72,1.027,'deltaDarkSteel');
   // Period rectangular side marker on the front corner.
   const c=(u,y,o)=>corner(s,true,u,y,o);
   poly(c,[[.05,1.176],[.87,1.176],[.87,1.272],[.05,1.272]],'deltaDarkSteel',.017,[s,0,1]);
   poly(c,[[.12,1.191],[.82,1.191],[.82,1.251],[.12,1.251]],'amberLamp',.026,[s,0,1]);
  }
 });
 group('delta-rear-window',()=>{
  patch(rm,1.326,1.796,-.92,.92,-.83,.83,'deltaGasket',.019,hi?11:4,hi?8:3,[0,0,-1]);
  patch(rm,1.350,1.769,-.88,.88,-.79,.79,'glassDelta',.036,hi?11:4,hi?8:3,[0,0,-1]);
  strip(rm,[0,1.349],[0,1.769],.024,'deltaGasket',.046,[0,0,-1]);
  for(const x of [-.50,.50])strip(rm,[x,.79],[x,1.26],.027,'paintHi',.009,[0,0,-1]);
 });
 group('delta-long-stalk-mirrors',()=>{
  for(const s of [-1,1]){
   const x=s*.806,cx=s*.994,y=1.443,z=2.133;
   b.box(Math.min(x,cx),Math.max(x,cx),y-.014,y+.014,z-.015,z+.015,'deltaSteel');
   b.box(cx-.013,cx+.013,y-.096,y+.115,z-.016,z+.016,'deltaDarkSteel');
   const k=hi?16:8,ring=(zz,r)=>Array.from({length:k},(_,i)=>{const a=i*2*PI/k,p=x=>Math.sign(x)*Math.abs(x)**.5;return [cx+.059*r*p(Math.cos(a)),y+.10*r*p(Math.sin(a)),zz];});
   b.ringMesh([ring(z-.03,.84),ring(z-.01,1),ring(z+.037,.93),ring(z+.045,.69)],()=> 'deltaDarkSteel','mirror','deltaDarkSteel');add(ring(z-.033,.80),'mirror',[0,0,-1]);
  }
 });
 group('delta-four-round-headlights',()=>{
  // Thick rectangular chrome bezel, a central vertical divider, and dual
  // circular sealed beams at each outer end. No modern grille or LED strip.
  const dir=[0,0,1];
  const surround=[[-.995,.754],[-1,.943],[-.956,.978],[.956,.978],[1,.943],[.995,.754],[.949,.725],[-.949,.725]];
  poly(fm,surround,'deltaSteel',.021,dir);
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   poly(m,[[.087,.747],[.957,.747],[.974,.938],[.935,.954],[.087,.954]],'deltaGrille',.038,dir);
   poly(m,[[.493,.756],[.950,.756],[.956,.940],[.493,.940]],'deltaDarkSteel',.046,dir);
   // Louvered metal radiator openings, dark recessed gaps.
   for(let k=0;k<(hi?9:5);k++){const u=.135+k*(hi?.038:.066);patch(m,.773,.930,u,u+.020,u+.020,u+.040,'deltaSteel',.053,1,hi?4:1,dir);}
   const disc=(u,y,rx,ry,mat,o)=>add(Array.from({length:hi?28:12},(_,i)=>{const t=i*2*PI/(hi?28:12);return m(u+rx*Math.cos(t),y+ry*Math.sin(t),o);}),mat,dir);
   for(const x of [.612,.850]){
    disc(x,.850,.118,.093,'deltaDarkSteel',.049);
    disc(x,.850,.107,.084,'deltaSteel',.062);
    disc(x,.850,.088,.070,'head',.071);
    disc(x,.853,.067,.054,'lensSilver',.076);
    disc(x,.868,.037,.026,'head',.081);
    if(hi)for(let k=0;k<4;k++){const u=x-.048+k*.032;strip(m,[u,.806],[u,.897],.004,'deltaLensRib',.083,dir);}
   }
   // Rectangular upper turn signals/parking lights located on the painted face.
   poly(m,[[.725,1.135],[.974,1.135],[.990,1.255],[.725,1.265]],'deltaDarkSteel',.028,dir);
   poly(m,[[.739,1.153],[.957,1.153],[.971,1.237],[.739,1.246]],'reverse',.044,dir);
   poly(m,[[.859,1.159],[.951,1.159],[.965,1.230],[.859,1.237]],'amberLamp',.049,dir);
  }
  poly(fm,[[-.092,.755],[.092,.755],[.113,.948],[-.113,.948]],'deltaSteel',.046,dir);
  for(let k=0;k<6;k++)patch(fm,.780+k*.027,.792+k*.027,-.071,.071,-.075,.075,'deltaGrille',.058,1,1,dir);
  strip(fm,[-.958,.997],[.958,.997],.007,'deltaPanel',.017,dir);
 },'front');
 group('delta-steel-bumper',()=>{
  const dir=[0,0,1];
  const bumper=[[-.99,.515],[-1,.643],[-.95,.682],[.95,.682],[1,.643],[.99,.515],[.91,.492],[-.91,.492]];
  poly(fm,bumper,'deltaDarkSteel',.043,dir);poly(fm,[[-.969,.527],[-.99,.637],[-.93,.657],[.93,.657],[.99,.637],[.969,.527]],'deltaSteel',.058,dir);
  for(const x of [-.53,0,.53])poly(fm,[[x-.16,.549],[x+.16,.549],[x+.16,.606],[x-.16,.606]],'deltaGrille',.068,dir);
  poly(fm,[[-.29,.472],[.29,.472],[.29,.614],[-.29,.614]],'plateFrame',.081,dir);
  poly(fm,[[-.265,.485],[.265,.485],[.265,.600],[-.265,.600]],'plate',.091,dir);
  strip(fm,[-.88,.703],[.88,.703],.015,'deltaPanel',.016,dir);
  // The red farm marking on the supplied truck is represented as hand-painted
  // geometry in the front panel, separate from the model badge.
  const X=-.19,Y=1.125,k=.079,g=(a,c)=>[X+a*k,Y+c*k];
  const strokes=[[[ -.92,1.10],[.90,1.10]], [[-.48,1.25],[-.48,.78]], [[.46,1.25],[.46,.78]], [[-.76,.83],[.80,.83]], [[-.76,.83],[-.71,.33]], [[.80,.83],[.75,.33]], [[-.72,.57],[.76,.57]], [[-.72,.33],[.75,.33]], [[-.15,.83],[-.15,.33]], [[.29,.83],[.29,.33]], [[-.92,.12],[.88,.12]], [[-.60,.12],[-.65,-.63]], [[-.73,-.12],[.53,-.12]], [[-.66,-.40],[-.02,-.25]], [[-.65,-.63],[-.06,-.49]], [[-.05,.02],[.15,-.35]], [[.76,-.18],[.19,-.37]], [[.16,-.35],[.86,-.70]]];
  for(const [a,c] of strokes)strip(fm,g(...a),g(...c),.010,'deltaFarmRed',.018,dir);
 },'front');
 group('delta-ladder-frame',()=>{
  for(const s of [-1,1]){const x=s*.39;b.box(x-.070,x+.070,.45,.645,-2.246,2.10,'underbody');b.box(x-.046,x+.046,.285,.355,axles[0]-.53,axles[0]+.62,'deltaDarkSteel');b.box(x-.035,x+.035,.255,.30,axles[0]-.40,axles[0]+.47,'underbody');}
  for(const z of [-2.03,-1.51,-.68,.18,.68,1.73])b.box(-.57,.57,.46,.58,z-.06,z+.06,'underbody');
  const cyl=(x0,x1,y,z,r,m)=>grid((u,t)=>[mix(x0,x1,t),y+r*Math.cos(u*2*PI),z+r*Math.sin(u*2*PI)],hi?24:9,1,m);
  for(const z of axles)cyl(-.70,.70,cy,z,.060,'deltaDarkSteel');cyl(-.14,.14,cy,axles[0],.123,'underbody');
  b.box(-.31,.31,.31,.65,.92,1.69,'underbody');b.box(-.67,-.42,.39,.62,-.28,.58,'deltaDarkSteel');
  b.box(.37,.65,.43,.55,-.55,-.12,'deltaDarkSteel');b.box(-.043,.043,.35,.43,-.92,.94,'deltaDarkSteel');
  for(const s of [-1,1]){b.box(s>0?.55:-.80,s>0?.80:-.55,.19,.78,axles[0]-.43,axles[0]-.39,'rubber');}
 });
 group('delta-heavy-steel-wheels',()=>{
  const n=ultra?76:hi?28:10,wh=d.tireWidth;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const x=s*(i?d.trackFront:d.trackRear)/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],rings=hi?[[-wh*.53,.83],[-wh*.47,.95],[-wh*.31,1],[wh*.31,1],[wh*.47,.95],[wh*.53,.83]]:[[-wh*.52,.86],[-wh*.31,1],[wh*.31,1],[wh*.52,.86]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [oa,ra]=rings[j],[ob,rb]=rings[j+1],a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,R*ra,oa),pt(c,R*ra,oa),pt(c,R*rb,ob),pt(a,R*rb,ob)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),m,[s,0,0]);
   disc(R*.83,-wh*.54,'rubber');disc(R*.83,wh*.54,'rubber');disc(.224,wh*.55,'deltaDarkSteel');disc(.210,wh*.568,'deltaSteel');disc(.180,wh*.579,'deltaDarkSteel');disc(.075,wh*.65,'deltaSteel');disc(.046,wh*.68,'deltaDarkSteel');
   for(let k=0;k<6;k++){
    const a=k*PI/3;const hole=(r,rr,o,m)=>add(Array.from({length:hi?10:5},(_,j)=>{const t=j*2*PI/(hi?10:5);return [x+s*o,cy+r*Math.cos(a)+rr*Math.cos(t),z+r*Math.sin(a)+rr*Math.sin(t)];}),m,[s,0,0]);
    hole(.139,.026,wh*.586,'black');hole(.086,.012,wh*.663,'deltaSteel');
   }
  }
 });
 group('delta-open-flatbed',()=>{
  const st=-2.282,fi=.677,floor=.800,top=1.145,W=.835;
  b.box(-W,W,floor-.10,floor-.024,st,fi,'deltaDarkSteel');
  b.box(-W+.02,W-.02,floor-.025,floor,st+.02,fi-.02,'bed','deltaBed');
  // Separately modelled strips of aged floorboards, not a flat black panel.
  const lanes=hi?12:6;for(let i=0;i<lanes;i++){const x=mix(-.773,.773,(i+.5)/lanes);b.box(x-.773/lanes+.006,x+.773/lanes-.006,floor,floor+.006,st+.055,fi-.052,'deltaBed');}
  for(const s of [-1,1]){
   const x=s*(W-.015);
   b.box(x-.020,x+.020,floor,top,st,fi,'paint','paintHi');
   b.box(x-.035,x+.035,top-.022,top+.016,st,fi,'paintHi');b.box(x-.026,x+.026,floor+.072,floor+.106,st+.04,fi-.04,'paintHi');
   for(const z of [st+.13,-1.40,-.55,fi-.12]){b.box(x-.038,x+.038,floor-.025,floor+.06,z-.037,z+.037,'deltaDarkSteel');b.box(x-.030,x+.030,floor+.07,top-.045,z-.024,z+.024,'paintHi');}
   for(const z of [st+.06,fi-.04])b.box(x-.043,x+.043,top-.099,top-.045,z-.048,z+.048,'deltaSteel');
  }
  b.box(-W,W,floor,top,st-.020,st+.026,'paint');b.box(-W-.007,W+.007,top-.024,top+.012,st-.028,st+.03,'paintHi');
  b.box(-W,W,floor,top+.08,fi-.02,fi+.022,'paint');
  for(const x of [-.76,.76])b.box(x-.026,x+.026,top,1.45,fi-.052,fi-.004,'paint');
  b.box(-.786,.786,1.422,1.454,fi-.052,fi-.004,'paint');for(const x of [-.42,0,.42])b.box(x-.013,x+.013,top,1.422,fi-.044,fi-.012,'paint');
 });
 group('delta-tailgate-and-rear-lamps',()=>{
  b.box(-.83,.83,.441,.498,-2.302,-2.236,'deltaDarkSteel');
  for(const s of [-1,1]){
   const a=s*.53,c=s*.81,l=Math.min(a,c),r=Math.max(a,c);b.box(l,r,.527,.676,-2.322,-2.243,'deltaDarkSteel');
   b.box(l+.01,r-.01,.544,.661,-2.337,-2.322,'tail');
   b.box(s*.70-.059,s*.70+.059,.551,.651,-2.342,-2.336,'amberLamp');
   b.box(s*.59-.045,s*.59+.045,.559,.644,-2.344,-2.336,'ledRed');
   b.box(s*.73-.052,s*.73+.052,.912,.976,-2.322,-2.308,'deltaDarkSteel');
  }
  b.box(-.286,.286,.517,.657,-2.330,-2.289,'plateFrame');b.box(-.264,.264,.530,.642,-2.344,-2.329,'plate');
  b.box(-.75,.75,.868,.898,-2.315,-2.298,'paintHi');
 },'rear');
 return {faces:b.faces,precision:'DAIHATSU DELTA',construction:d.construction,axles,bt:1.23,R,plateFront:.548,plateRear:.588,badgeFront:1.060,badgeRear:1.035,cargoDimensions:[2.919,1.630]};
}
