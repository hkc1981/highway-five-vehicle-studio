// Original 2024 Taiwan Suzuki Swift visual reconstruction. Model-specific
// compound surfaces, wrap-around lights, clamshell hood, inset wheel openings,
// painted crown and dark pillars; no generic passenger shell or photographs.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function sample(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1);
 return a.slice(1).map((v,k)=>{k++;const d=(b[k]-v)/h,dp=(v-p[k])/Math.max(1e-6,a[0]-p[0]),dq=(q[k]-b[k])/Math.max(1e-6,q[0]-b[0]),m=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m(dp,d)+(-2*u**3+3*u*u)*b[k]+(u**3-u*u)*h*m(d,dq),Math.min(v,b[k]),Math.max(v,b[k]));});
}
export function swiftMesh(v,d,detail,b){
 const twoTone=!!(v.roofBlack||d.roofBlack),roofMat=twoTone?'swiftBlackRoof':'paint';
 const high=!!detail,ultra=detail==='ultra',R=d.tire,cy=R+.003,frontAxle=d.length/2-d.frontOverhang,rearAxle=frontAxle-d.wheelbase,axles=[rearAxle,frontAxle],B=d.width/2;
 const bodyN=ultra?94:high?25:8,bodyV=ultra?46:high?8:3,endU=ultra?60:high?18:7,endV=ultra?44:high?12:5,cabH=ultra?59:high?15:5,cabN=ultra?65:high?17:6,cabF=ultra?50:high?13:5,cabCorner=ultra?18:high?5:2;
 let part='',fascia=null;
 const group=(name,fn,end=null)=>{const old=part,oldEnd=fascia;part=name;fascia=end;fn();part=old;fascia=oldEnd;};
 const add=(p,m,dir)=>{if(dir){const a=p[0],x=p[1].map((n,i)=>n-a[i]),y=p[2].map((n,i)=>n-a[i]);if((x[1]*y[2]-x[2]*y[1])*dir[0]+(x[2]*y[0]-x[0]*y[2])*dir[1]+(x[0]*y[1]-x[1]*y[0])*dir[2]<0)p.reverse();}
 const n=b.faces.length;b.add(p,m,true);if(b.faces.length>n){const f=b.faces.at(-1);f.part=part;if(fascia)f.fascia=fascia;}};
 const grid=(fn,nu,nv,mat,dir)=>{let prev;for(let j=0;j<=nv;j++){const row=Array.from({length:nu+1},(_,i)=>fn(i/nu,j/nv));if(prev)for(let i=0;i<nu;i++)add([prev[i],prev[i+1],row[i+1],row[i]],mat,dir);prev=row;}};
 const end=(front,u,y,o=0)=>{const [w,z,wrap]=sample(front?d.nose:d.rear,y),s=front?1:-1,cheek=front?.034*Math.exp(-(((y-.37)/.105)**2))*Math.exp(-(((Math.abs(u)-.76)/.19)**2)):0;return [w*u,y,z-s*(wrap*Math.pow(Math.abs(u),2.65)+cheek)+s*o];};
 const shoulder=t=>sample(d.body,t),topY=t=>shoulder(t)[0];
 // Exact matching of end and side edges, with concave door pressings, a
 // sculpted upper shoulder and narrower lower rockers.
 const side=(s,t,y,o=0)=>{
  const vv=clamp((y-.155)/(topY(t)-.155),0,1),a=end(false,1,mix(.155,.965,vv)),c=end(true,1,mix(.155,.89,vv)),z=mix(a[2],c[2],t);
  const edge=mix(a[0],c[0],t),topEdge=mix(d.rear.at(-1)[1],d.nose.at(-1)[1],t),envelope=Math.sin(PI*t)**.45,delta=shoulder(t)[1]-topEdge;
  const rocker=-.035*Math.exp(-(((vv-.085)/.16)**2)),door=-.040*Math.sin(PI*vv)*Math.exp(-(((t-.48)/.29)**2)),crease=.013*Math.exp(-(((vv-.86)/.07)**2));
  return [s*(Math.min(B,edge+delta+envelope*(rocker+door+crease+.008*Math.sin(PI*vv)))+o),y,z];
 };
 const arch=t=>{const r=R+.038,dist=y=>Math.min(...axles.map(z=>Math.hypot(side(1,t,y)[2]-z,y-cy)));if(dist(cy)>=r)return .158;
 let lo=cy,hi=topY(t)-.030;for(let i=0;i<13;i++){const y=(lo+hi)/2;if(dist(y)<r)lo=y;else hi=y;}return (lo+hi)/2;};
 const skinTop=(t,u,o=0)=>{const a=end(false,u,.965),c=end(true,u,.890),w=side(1,t,topY(t))[0],z=mix(a[2],c[2],t),crown=.030*(1-u*u)*Math.sin(PI*t);return [w*u,topY(t)+crown+o,z];};
 group('body-shell',()=>{
  for(const front of [false,true])grid((u,t)=>end(front,mix(-1,1,u),mix(.155,front?.89:.965,t)),endU,endV,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:bodyN+1},(_,i)=>i/bodyN)),n=ultra?32:high?12:5;
   for(const z of axles)for(let i=0;i<=n;i++){const a=PI*i/n,p=z+(R+.038)*Math.cos(a),t=clamp((p-end(false,1,.40)[2])/(end(true,1,.40)[2]-end(false,1,.40)[2]),0,1);ts.add(t);}
   const sorted=[...ts].sort((a,b)=>a-b);let prev;
   for(const t of sorted){const floor=arch(t),row=Array.from({length:bodyV+1},(_,i)=>side(s,t,mix(floor,topY(t),i/bodyV)));if(prev)for(let j=0;j<bodyV;j++)add([prev[j],row[j],row[j+1],prev[j+1]],'paint',[s,0,0]);prev=row;}
   for(const z of axles)grid((u,t)=>{const a=u*PI;return [s*mix(.66,.80,t),cy+(R+.039)*Math.sin(a),z+(R+.039)*Math.cos(a)];},high?22:8,high?2:1,'rubber',[s,0,0]);
  }
  grid((u,t)=>skinTop(t,mix(-1,1,u)),endU,bodyN,'paint',[0,1,0]);
  b.box(-.62,.62,.155,.20,-1.54,1.55,'underbody');
 });
 // Curved polygon patches project directly onto the real bumper or glazing.
 const polygon=(map,pts,mat,o,sub=high?2:1,dir=null)=>{
  if(sub===1){add(pts.map(p=>map(...p,o)),mat,dir);return;}
  const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  for(let k=0;k<pts.length;k++){
   const a=pts[k],z=pts[(k+1)%pts.length],pt=(i,j)=>[c[0]+(a[0]-c[0])*i/sub+(z[0]-c[0])*j/sub,c[1]+(a[1]-c[1])*i/sub+(z[1]-c[1])*j/sub],p=(i,j)=>map(...pt(i,j),o);
   for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){add([p(i,j),p(i+1,j),p(i,j+1)],mat,dir);if(i+j<sub-1)add([p(i+1,j),p(i+1,j+1),p(i,j+1)],mat,dir);}
  }
 };
 const strip=(map,pts,width,mat,o,dir=null)=>{
  for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l*width/2,dx/l*width/2],steps=Math.max(1,Math.ceil(l*(high?16:5)));
   let prev;for(let j=0;j<=steps;j++){const t=j/steps,x=mix(a[0],c[0],t),y=mix(a[1],c[1],t),row=[map(x+n[0],y+n[1],o),map(x-n[0],y-n[1],o)];if(prev)add([prev[0],row[0],row[1],prev[1]],mat,dir);prev=row;}
  }
 };
 const inset=(p,k)=>{const c=p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);return p.map(q=>[mix(c[0],q[0],k),mix(c[1],q[1],k)]);};
 const ellipse=(x,y,rx,ry,n=high?14:8)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n)]);
 const fm=(u,y,o)=>end(true,u,y,o),rm=(u,y,o)=>end(false,u,y,o);
 const inside=(p,poly)=>{let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],c=poly[j];if((a[1]>p[1])!==(c[1]>p[1])&&p[0]<(c[0]-a[0])*(p[1]-a[1])/(c[1]-a[1])+a[0])yes=!yes;}return yes;};
 group('swift-grille',()=>{
  const g=[[-.62,.582],[-.59,.641],[-.50,.677],[-.33,.692],[0,.698],[.33,.692],[.50,.677],[.59,.641],[.62,.582],[.60,.510],[.53,.448],[.44,.406],[.24,.385],[0,.380],[-.24,.385],[-.44,.406],[-.53,.448],[-.60,.510]];
  polygon(fm,g,'chromeDark',.018,high?2:2,[0,0,1]);const inner=inset(g,.953);polygon(fm,inner,'grille',.035,high?2:2,[0,0,1]);
  if(high)for(let row=0,y=.418;y<.68;y+=.055,row++)for(let x=-.53+(row%2)*.057;x<.55;x+=.114){const hex=ellipse(x,y,.055,.027,6);if(hex.every(p=>inside(p,inner)))strip(fm,[...hex,hex[0]],.005,'swiftGrilleRib',.048,[0,0,1]);}
  else for(const y of [.435,.49,.545,.60])strip(fm,[[-.44,y],[.44,y]],.005,'swiftGrilleRib',.05,[0,0,1]);
  const low=[[-.70,.254],[-.55,.224],[-.31,.208],[.31,.208],[.55,.224],[.70,.254],[.63,.296],[.42,.31],[-.42,.31],[-.63,.296]];
  polygon(fm,low,'bumper',.025,high?2:1,[0,0,1]);polygon(fm,inset(low,.84),'grille',.040,high?2:1,[0,0,1]);
  for(const s of [-1,1])polygon(fm,[[s*.61,.324],[s*.94,.408],[s*.96,.326],[s*.79,.268]],'paint',.017,high?2:1,[0,0,1]);
 },'front');
 group('swift-headlamps',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),p=[[.435,.695],[.475,.748],[.635,.824],[.827,.875],[.943,.879],[.985,.852],[.959,.796],[.899,.729],[.799,.682],[.657,.663],[.543,.665],[.467,.679]];
   polygon(m,p,'lampHousing',.028,2,[0,0,1]);polygon(m,inset(p,.91),'swiftLens',.044,2,[0,0,1]);
   polygon(m,[[.482,.698],[.63,.777],[.81,.846],[.93,.844],[.880,.776],[.78,.716],[.63,.695]],'swiftLensMetal',.055,high?2:1,[0,0,1]);
   polygon(m,inset([[.68,.744],[.736,.807],[.866,.821],[.889,.786],[.81,.743],[.72,.735]],.9),'swiftLens',.064,high?2:1,[0,0,1]);
   polygon(m,ellipse(.797,.776,.048,.030),'chromeDark',.070,high?2:1,[0,0,1]);polygon(m,ellipse(.797,.776,.029,.018),'head',.076,1,[0,0,1]);
   strip(m,[[.479,.694],[.582,.684],[.675,.686],[.784,.705],[.867,.740],[.924,.794],[.956,.842]],.014,'ledWhite',.079,[0,0,1]);
  }
 },'front');
 group('bonnet-seam',()=>{
  strip((u,t,o)=>skinTop(t,u,o),[[-.95,.72],[-.96,.87],[-.89,.946],[-.66,.97],[-.33,.978],[0,.98],[.33,.978],[.66,.97],[.89,.946],[.96,.87],[.95,.72]],.0045,'panelGap',.017,[0,1,0]);
  for(const s of [-1,1])strip((u,y,o)=>side(s,u,y,o),[[.68,.937],[.76,.931],[.86,.918],[.93,.896]],.0045,'panelGap',.020,[s,0,0]);
 });
 group('swift-tail-lamps',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),p=[[.465,.934],[.605,.961],[.84,.964],[.962,.943],[.983,.89],[.966,.808],[.892,.756],[.725,.75],[.555,.773],[.475,.815]];
   polygon(m,p,'lampHousing',.027,2,[0,0,-1]);polygon(m,inset(p,.91),'swiftLens',.045,2,[0,0,-1]);
   polygon(m,[[.505,.918],[.645,.935],[.855,.935],[.935,.909],[.93,.855],[.887,.812],[.743,.793],[.596,.808],[.527,.836]],'tail',.058,high?2:1,[0,0,-1]);
   polygon(m,[[.584,.895],[.817,.914],[.866,.884],[.816,.852],[.628,.848]],'swiftLens',.067,high?2:1,[0,0,-1]);
   strip(m,[[.520,.920],[.629,.940],[.841,.940],[.927,.914],[.935,.855],[.887,.803],[.761,.786],[.607,.807]],.018,'ledRed',.073,[0,0,-1]);
   strip(m,[[.597,.858],[.795,.872]],.017,'reverse',.075,[0,0,-1]);
   polygon(m,[[.64,.339],[.887,.339],[.907,.372],[.675,.384]],'reflector',.035,1,[0,0,-1]);
  }
  polygon(rm,[[-.74,.216],[.74,.216],[.84,.31],[.69,.316],[-.69,.316],[-.84,.31]],'bumper',.031,high?2:1,[0,0,-1]);
 },'rear');
 group('plates',()=>{for(const front of [true,false]){const map=front?fm:rm,y=front?.438:.48,dir=[0,0,front?1:-1];polygon(map,[[-.257,y-.060],[.257,y-.060],[.257,y+.060],[-.257,y+.060]],'plateFrame',.065,1,dir);polygon(map,[[-.244,y-.049],[.244,y-.049],[.244,y+.049],[-.244,y+.049]],'plate',.072,1,dir);}});
 // Real painted roof and continuous dark floating-roof pillar band.
 const cs=y=>sample(d.cabin,y);
 const cf=(front,u,y,o=0)=>{const [w,f,r,c]=cs(y),bow=.032*(1-u*u);return [u*(w-c),y,front?f+bow+o:r-bow-o];};
 const cw=(s,t,y,o=0)=>{const [w,f,r,c]=cs(y);return [s*(w+.005*Math.sin(PI*t)+o),y,mix(r+c,f-c,t)];};
 const cc=(s,front,u,y,o=0)=>{const [w,f,r,c]=cs(y),a=u*PI/2;return [s*(w-c+(c+o)*Math.cos(a)),y,front?f-c+(c+o)*Math.sin(a):r+c-(c+o)*Math.sin(a)];};
 group('roof-and-pillars',()=>{
  const bands=[[.92,.953,'paint',Math.max(1,Math.round(cabH*.08))],[.953,1.419,'pillar',Math.max(3,Math.round(cabH*.80))],[1.419,1.48,roofMat,Math.max(2,Math.round(cabH*.22))]];
  for(const [y0,y1,mat,n] of bands){
   for(const front of [false,true])grid((u,t)=>cf(front,mix(-1,1,u),mix(y0,y1,t)),cabF,n,mat,[0,0,front?1:-1]);
   for(const s of [-1,1]){
    grid((u,t)=>cw(s,u,mix(y0,y1,t)),cabN,n,mat,[s,0,0]);
    for(const front of [false,true])grid((u,t)=>cc(s,front,u,mix(y0,y1,t)),cabCorner,n,mat,[s,0,front?1:-1]);
   }
  }
  const [w,f,r,c]=cs(1.48),center=[0,1.48,(f+r)/2],cap=(fn,n)=>{for(let i=0;i<n;i++)add([center,fn(i/n),fn((i+1)/n)],roofMat,[0,1,0]);};
  for(const front of [false,true])cap(u=>cf(front,mix(-1,1,u),1.48),cabF);
  for(const s of [-1,1]){cap(u=>cw(s,u,1.48),cabN);for(const front of [false,true])cap(u=>cc(s,front,u,1.48),cabCorner);}
 });
 const pane=(map,y0,y1,l0,r0,l1,r1,mat,o,nu,nv,dir)=>grid((u,t)=>map(mix(mix(l0,l1,t),mix(r0,r1,t),u),mix(y0,y1,t),o),nu,nv,mat,dir);
 group('swift-windscreen',()=>{
  const map=(u,y,o)=>cf(true,u,y,o);
  pane(map,.980,1.392,-1,1,-1,1,'glassSwift',.030,high?10:4,high?8:3,[0,0,1]);
  for(const s of [-1,1])grid((u,t)=>cc(s,true,mix(.48,1,u),mix(.980,1.392,t),.030),high?5:2,high?8:3,'glassSwift',[s,0,1]);
  for(const s of [-1,1]){
   strip(map,[[s*.10,1.002],[s*.56,1.003],[s*.88,1.010]],.009,'black',.045,[0,0,1]);
   strip(map,[[s*.27,.974],[s*.12,1.002]],.008,'black',.046,[0,0,1]);
  }
 });
 group('side-glazing',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>cw(s,t,y,o);
   for(const [lo,hi] of [[.129,.515],[.554,.981]])pane(m,.982,1.394,lo,hi,lo+.026,hi-.02,'glassSwift',.032,high?9:3,high?7:3,[s,0,0]);
   strip(m,[[.02,.962],[.36,.963],[.68,.965],[.99,.965]],.006,'chromeDark',.026,[s,0,0]);
  }
 });
 group('hatch-window',()=>{
  const m=(u,y,o)=>cf(false,u,y,o);
  pane(m,.997,1.387,-.955,.955,-.948,.948,'glassSwift',.033,high?10:4,high?7:3,[0,0,-1]);
  strip(m,[[-.50,1.028],[.34,1.028]],.010,'black',.048,[0,0,-1]);
  grid((u,t)=>{const q=cf(false,mix(-.95,.95,u),1.425-t*.023,.002+t*.061);q[1]+=t*.013;return q;},high?12:5,high?4:2,roofMat,[0,1,-1]);
  strip(m,[[-.36,1.406],[.36,1.406]],.010,'ledRed',.071,[0,0,-1]);
 });
 group('four-doors-and-detail',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   const outline=[[[.155,.944],[.153,.823],[.175,.681],[.208,.38],[.265,.286],[.49,.277],[.49,.94]],[[.49,.94],[.49,.277],[.73,.28],[.758,.338],[.778,.70],[.795,.842],[.795,.925]]];
   for(const line of outline)strip(m,line,.0045,'swiftPanelGap',.030,dir);
   strip(m,[[.03,.94],[.17,.938],[.33,.929],[.52,.919],[.74,.913],[.94,.885]],.006,'paintHi',.022,dir);
   strip(m,[[.205,.260],[.31,.243],[.53,.238],[.72,.255],[.78,.285]],.013,'paintHi',.022,dir);
   for(const t of [.22,.535]){
    const p=[[t-.032,.849],[t-.03,.875],[t+.035,.880],[t+.041,.861],[t+.025,.85]];
    polygon(m,p,'panelGap',.031,high?2:1,dir);polygon(m,inset(p,.77),'paint',.043,high?2:1,dir);
   }
   if(s===-1){const p=ellipse(.08,.822,.025,.068,high?18:9);strip(m,[...p,p[0]],.004,'panelGap',.031,dir);}
   const base=cw(s,.89,1.005),x=base[0]+s*.105,y=1.047,z=base[2]-.014;
   b.box(Math.min(base[0],x),Math.max(base[0],x),.993,1.023,z-.028,z+.042,'bumper');
   const n=high?16:8,ring=(zz,scale)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n,sq=n=>Math.sign(n)*Math.pow(Math.abs(n),.72);return [x+.112*scale*sq(Math.cos(a)),y+.061*scale*sq(Math.sin(a)),zz];});
   b.ringMesh([ring(z-.084,.74),ring(z-.055,1),ring(z+.028,.95),ring(z+.106,.42)],()=> roofMat,'mirror',roofMat);add(ring(z-.088,.69),'mirror',[0,0,-1]);
  }
 });
 group('swift-alloy-wheels',()=>{
  const n=ultra?64:high?28:13,wh=d.tireWidth;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const x=s*(i?d.trackFront:d.trackRear)/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],rings=high?[[-wh*.51,.83],[-wh*.47,.93],[-wh*.31,1],[wh*.31,1],[wh*.47,.93],[wh*.51,.83]]:[[-wh*.51,.86],[-wh*.34,1],[wh*.34,1],[wh*.51,.86]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [oa,ra]=rings[j],[ob,rb]=rings[j+1],a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,R*ra,oa),pt(c,R*ra,oa),pt(c,R*rb,ob),pt(a,R*rb,ob)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,i)=>pt(i*2*PI/n,r,o)),m,[s,0,0]);
   disc(R*.83,-wh*.515,'rubber');disc(R*.829,wh*.516,'rubber');disc(.205,wh*.535,'rim');disc(.183,wh*.544,'rimDark');
   for(let k=0;k<5;k++){
    const a=2*PI*k/5,p=(r,da,o=wh*.59)=>pt(a+da,r,o);
    add([p(.051,-.37),p(.137,-.34),p(.198,-.24),p(.199,-.045),p(.122,.20),p(.057,.26)],'rim',[s,0,0]);
    add([p(.063,.13),p(.122,.19),p(.197,.06),p(.197,.18),p(.128,.42),p(.059,.30)],'swiftSpokeDark',[s,0,0]);
   }
   disc(.052,wh*.615,'rimDark');disc(.033,wh*.625,'rim');
   if(high)for(let k=0;k<5;k++){const a=k*2*PI/5;add([pt(a-.11,.033,wh*.64),pt(a+.11,.033,wh*.64),pt(a+.08,.050,wh*.64),pt(a-.08,.05,wh*.64)],'chrome',[s,0,0]);}
  }
 });
 return {faces:b.faces,precision:'SUZUKI SWIFT',construction:d.construction,axles,bt:.94,R,plateFront:.438,plateRear:.48,badgeFront:.727,badgeRear:.685};
}
