// Original bespoke automotive surface modelling. Each make has its own measured
// body and greenhouse stations and authored fascia assemblies in models/*.mjs.
// The shared code only lofts and tessellates those authored surfaces and adds
// mechanical components. No stock car shell, billboard, or manufacturer image.
const P=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
function sample(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],u=clamp((t-a[0])/(b[0]-a[0]),0,1),u2=u*u,u3=u2*u;
 return a.map((v,k)=>k===0?t:clamp(.5*((2*v)+(-p[k]+b[k])*u+(2*p[k]-5*v+4*b[k]-q[k])*u2+(-p[k]+3*v-3*b[k]+q[k])*u3),Math.min(v,b[k]),Math.max(v,b[k])));
}
function stationSamples(rows,detail,extra=[]){
 const ts=new Set([...rows.map(r=>r[0]),...extra]);for(let i=0;i<rows.length-1;i++){const a=rows[i][0],b=rows[i+1][0],n=detail?Math.max(2,Math.ceil((b-a)*(detail==='ultra'?193:55))):1;for(let k=1;k<n;k++)ts.add(mix(a,b,k/n));}
 return [...ts].filter(t=>t>=rows[0][0]&&t<=rows.at(-1)[0]).sort((a,b)=>a-b);
}
// Extra samples evaluate a continuous cross-section, rather than splitting existing planes.
function roundedHalf(half,segments){
 if(segments===1)return half;
 const out=[];for(let i=0;i<half.length-1;i++){const p=half[Math.max(0,i-1)],a=half[i],b=half[i+1],q=half[Math.min(half.length-1,i+2)];
  for(let j=0;j<segments;j++){const t=j/segments,t2=t*t,t3=t2*t;out.push(a.map((x,k)=>clamp(.5*((2*x)+(-p[k]+b[k])*t+(2*p[k]-5*x+4*b[k]-q[k])*t2+(-p[k]+3*x-3*b[k]+q[k])*t3),Math.min(x,b[k]),Math.max(x,b[k]))));}
 }return [...out,half.at(-1)];
}
const inside=(p,poly)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
const polygonArea=p=>p.reduce((s,v,i)=>{const q=p[(i+1)%p.length];return s+v[0]*q[1]-q[0]*v[1]},0)/2;
function triangulate(p){
 if(p.length===3)return [p];const out=[],indices=p.map((_,i)=>i),sign=Math.sign(polygonArea(p))||1;
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let limit=p.length*p.length;
 while(indices.length>3&&limit--){let found=false;for(let i=0;i<indices.length;i++){const ids=[indices[(i+indices.length-1)%indices.length],indices[i],indices[(i+1)%indices.length]],a=p[ids[0]],b=p[ids[1]],c=p[ids[2]];if(sign*cross(a,b,c)<1e-9)continue;
  if(indices.some(k=>!ids.includes(k)&&sign*cross(a,b,p[k])>0&&sign*cross(b,c,p[k])>0&&sign*cross(c,a,p[k])>0))continue;
  out.push([a,b,c]);indices.splice(i,1);found=true;break;
 }if(!found)break;}
 if(indices.length===3)out.push(indices.map(i=>p[i]));if(!out.length)for(let i=1;i<p.length-1;i++)out.push([p[0],p[i],p[i+1]]);return out;
}
function ellipse(cx,cy,rx,ry,n=12){return Array.from({length:n},(_,i)=>[cx+Math.cos(i*2*P/n)*rx,cy+Math.sin(i*2*P/n)*ry]);}
function fasciaTools(b,position,detail,side){
 function patch(p,mat,offset=.010){
  // Small curved skin polygons are actual triangles in the same 3D coordinates as the body.
  const addTri=(a,c,d,split)=>{if(!split){const n=b.faces.length;b.add([position(...a,offset),position(...c,offset),position(...d,offset)],mat,true);if(b.faces.length>n){b.faces.at(-1).fascia=side;b.faces.at(-1).fasciaLayer=offset;}return;}
    const ac=[(a[0]+c[0])/2,(a[1]+c[1])/2],cd=[(c[0]+d[0])/2,(c[1]+d[1])/2],da=[(d[0]+a[0])/2,(d[1]+a[1])/2];
    addTri(a,ac,da,0);addTri(ac,c,cd,0);addTri(da,cd,d,0);addTri(ac,cd,da,0);
  };
  for(const tri of triangulate(p))addTri(...tri,detail&&Math.max(...tri.map(x=>x[0]))-Math.min(...tri.map(x=>x[0]))>.34?1:0);
 }
 const pair=(p,mat,o)=>{patch(p,mat,o);patch(p.map(([x,y])=>[-x,y]),mat,o);};
 const strip=(a,c,w,mat,o)=>{const dx=c[0]-a[0],dy=c[1]-a[1],len=Math.hypot(dx,dy);if(len<1e-6)return;const u=-dy/len*w,v=dx/len*w;patch([[a[0]-u,a[1]-v],[c[0]-u,c[1]-v],[c[0]+u,c[1]+v],[a[0]+u,a[1]+v]],mat,o);};
 function grille(p,border,kind,n){
  patch(p,border,.014);const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length,inner=p.map(([x,y])=>[mix(cx,x,.935),mix(cy,y,.88)]);
  patch(inner,'grille',.020);
  const minX=Math.min(...inner.map(q=>q[0])),maxX=Math.max(...inner.map(q=>q[0])),minY=Math.min(...inner.map(q=>q[1])),maxY=Math.max(...inner.map(q=>q[1]));
  if(!detail||kind==='slats'||kind==='vertical'){
   const count=detail?n:3;
   for(let k=1;k<=count;k++){
    const v=mix(kind==='vertical'?minX:minY,kind==='vertical'?maxX:maxY,k/(count+1)),intersections=[];
    for(let i=0;i<inner.length;i++){const a=inner[i],c=inner[(i+1)%inner.length],u=kind==='vertical'?0:1,other=1-u;if((a[u]<=v&&c[u]>v)||(c[u]<=v&&a[u]>v))intersections.push(mix(a[other],c[other],(v-a[u])/(c[u]-a[u])));}
    intersections.sort((a,b)=>a-b);
    if(intersections.length>=2){const a=intersections[0],c=intersections.at(-1);strip(kind==='vertical'?[v,a]:[a,v],kind==='vertical'?[v,c]:[c,v],kind==='vertical'?.013:.0045,'grilleSlat',.025);}
   }
  }else{
   const stepX=(maxX-minX)/n,stepY=stepX*.31;
   for(let row=0,y=minY+stepY;y<maxY-stepY*.55;y+=stepY,row++)for(let x=minX+stepX*.55+(row%2)*stepX*.5;x<maxX-stepX*.45;x+=stepX){
    const pts=ellipse(x,y,stepX*.34,stepY*.42,kind==='hex'?6:4);if(!pts.every(q=>inside(q,inner)))continue;
    if(kind==='diamond'||kind==='mesh')patch(pts,'grilleSlat',.025);
    else for(let i=0;i<pts.length;i++)strip(pts[i],pts[(i+1)%pts.length],.003,'grilleSlat',.025);
   }
  }
 }
 function projectors(cx,cy,count,rad){
  for(let k=0;k<count;k++){const x=cx+(k-(count-1)/2)*rad*1.8;
   pair(ellipse(x,cy,rad,rad*.48,detail?12:6),'lampHousing',.033);
   pair(ellipse(x,cy,rad*.73,rad*.34,detail?12:6),'lensSilver',.040);
   pair(ellipse(x,cy,rad*.4,rad*.22,detail?12:6),'head',.046);
  }
 }
 function rings(cx,cy,count,rx,ry){
  for(let k=0;k<count;k++){const x=cx+(k-(count-1)/2)*rx*1.52;
   pair(ellipse(x,cy,rx,ry,detail?16:8),'ledRed',.034);
   pair(ellipse(x,cy,rx*.70,ry*.68,detail?16:8),'tail',.040);
  }
 }
 return {patch,pair,grille,projectors,rings};
}
export function precisionVehicleMesh(v,design,detail,b,makeWheel){
 const L=v.length,B=v.width/2,H=v.height,R=design.tire,tireW=design.tireWidth,ultra=detail==='ultra',segments=ultra?6:1;
 const yz=t=>(t-.5)*L,axles=[1-(design.frontOverhang+design.wheelbase)/L,1-design.frontOverhang/L],
 clearance=.14,deck=t=>sample(design.body,t),archR=R+.043,cy=R+.025;
 // Rounds the fore and aft cross-sections into the side skin, with compound curvature.
 const endPosition=(t,x,y)=>{const edge=Math.min(t,1-t),fade=clamp(1-edge/.079,0,1),s=t>.5?1:-1;return [x,y,yz(t)-s*fade*(.105*Math.pow(Math.abs(x)/B,2)+.037*Math.pow((y/H-.39)/.31,2))];};
 function arch(t){const d=Math.min(...axles.map(a=>Math.abs(yz(t)-yz(a))));return d<archR?Math.max(clearance+.02,cy+Math.sqrt(archR**2-d*d)):clearance+.025;}
 function bodyHalf(t){
  const [_,scale,ht,sh,lower]=deck(t),w=B*scale,top=ht*H,shoulder=sh*H,base=Math.min(shoulder-.068,arch(t)),delta=shoulder-base;
  return [[w*.57,clearance],[w*.71,Math.min(base-.01,clearance+.07)],[w*.93*lower,base],[w*.985,base+.016],[w,mix(base,shoulder,.38)],[w*(1.002-design.edge*.35),mix(base,shoulder,.73)],[w*.991,shoulder-.028],[w*.957,shoulder],[w*.86,mix(shoulder,top,.43)],[w*.65,mix(shoulder,top,.85)],[w*.34,top-.008],[0,top]];
 }
 const samples=stationSamples(design.body,detail,axles.flatMap(a=>Array.from({length:ultra?35:detail?19:7},(_,k)=>a+Math.cos(k*P/(ultra?34:detail?18:6))*archR/L)));
 const rings=samples.map(t=>{const full=bodyHalf(t),half=detail?roundedHalf(full,segments):full.filter((_,i)=>[0,2,4,6,7,9,11].includes(i)),positive=half.map(([x,y])=>endPosition(t,x,y));return [...positive,...half.slice(0,-1).reverse().map(([x,y])=>endPosition(t,-x,y))];});
 // Side skin, hood and rear shoulder are contiguous. The raised lower boundary
 // around each axle is a real opening in the side silhouette.
 b.ringMesh(rings,(j,i)=>design.flatbed&&samples[j]<.59?'underbody':i===rings[0].length-1?'underbody':i<2*segments||i>=rings[0].length-1-2*segments?'paintDark':'paint',null,null);
 // Close end faces with horizontal skin strips matching the curved body edges.
 const facePositions={};
 for(const front of [false,true]){
  if(!front&&design.flatbed)continue;
  const t=front?1:0,sgn=front?1:-1,half=bodyHalf(t);
  const maxW=y=>{let m=0;for(let i=0;i<half.length-1;i++){const a=half[i],c=half[i+1];if(y>=Math.min(a[1],c[1])&&y<=Math.max(a[1],c[1]))m=Math.max(m,mix(a[0],c[0],Math.abs(c[1]-a[1])<1e-8?1:(y-a[1])/(c[1]-a[1])));}return m;};
  const top=half.at(-1)[1],bottom=clearance;
  const capWidth=deck(t)[1]*B;
  const surface=(u,h,offset=0)=>{
   const y=h*H,usable=Math.min(capWidth,Math.max(capWidth*.74,maxW(clamp(y,bottom,top-.001)))),x=u*usable;
   const p=endPosition(t,x,y);
   // Lens ends can wrap toward the hood rather than float above its edge.
   p[2]+=sgn*(.026+offset-Math.max(0,y-top)*.42);return p;
  };
  facePositions[front?'front':'rear']=surface;
  const ys=[...new Set([...half.map(q=>q[1]),...Array.from({length:ultra?27:detail?17:7},(_,i)=>mix(bottom,top,i/(ultra?26:detail?16:6)))])].sort((a,b)=>a-b);
  const n=ultra?30:detail?16:6;
  for(let j=0;j<ys.length-1;j++){const y=ys[j],y1=ys[j+1],w=maxW(y),w1=maxW(y1);for(let i=0;i<n;i++){const u=-1+2*i/n,u1=-1+2*(i+1)/n;const quad=[endPosition(t,u*w,y),endPosition(t,u1*w,y),endPosition(t,u1*w1,y1),endPosition(t,u*w1,y1)];if(!front)quad.reverse();b.add(quad,'paint',true);}}
  const fascia=fasciaTools(b,surface,detail,front?'front':'rear');(front?design.fascia:design.tail)(fascia);
  if(!front){fascia.patch([[-.84,.115],[.84,.115],[.93,.19],[-.93,.19]],'bumper',.012);if(detail)fascia.patch([[-.78,.438],[.78,.438],[.78,.444],[-.78,.444]],'panelGap',.018);}
  else fascia.patch([[-.88,.105],[.88,.105],[.94,.145],[-.94,.145]],'bumper',.011);
  const plateH=front?(design.plateFront??.305):(design.plateRear??.373),plateW=.265/capWidth;
  const plateX=Math.min(.41,plateW);
  fascia.patch([[-plateX,plateH-.043],[plateX,plateH-.043],[plateX,plateH+.043],[-plateX,plateH+.043]],'plateFrame',.040);
  fascia.patch([[-plateX*.94,plateH-.035],[plateX*.94,plateH-.035],[plateX*.94,plateH+.035],[-plateX*.94,plateH+.035]],'plate',.046);
  if(detail)for(const x of [-.79,-.43,.43,.79])fascia.patch(ellipse(x,.286,.015,.009,10),'sensor',.034);
 }
 // Loft individual glasshouse silhouettes: full roof crown, quarter glass, raked
 // windscreens, painted C pillars and separate side-window surrounds.
 const cabT=stationSamples(design.cabin,detail,design.pillars.flatMap(([t,w])=>[t-w*.5,t+w*.5]));
 function cabHalf(t){
  const [_,roofH,roofW,baseW]=sample(design.cabin,t),baseTop=deck(t)[2]*H,roof=Math.max(baseTop+.052,roofH*H),baseY=Math.max(deck(t)[3]*H+.023,baseTop-.020),delta=Math.max(.028,roof-baseY);
  return [[baseW*B,baseY],[mix(baseW,roofW,.23)*B,baseY+delta*.34],[mix(baseW,roofW,.76)*B,baseY+delta*.79],[roofW*B,roof-.015],[roofW*B*.82,roof+.001],[roofW*B*.45,roof+.012],[0,roof+.019]];
 }
 const cabRings=cabT.map(t=>{const half=roundedHalf(cabHalf(t),segments);return [...half.map(([x,y])=>[x,y,yz(t)]),...half.slice(0,-1).reverse().map(([x,y])=>[-x,y,yz(t)])];});
 const cn=cabRings[0].length;
 b.ringMesh(cabRings,(j,i)=>{
  if(i===cn-1)return 'black';
  const slot=Math.floor((i>=cn/2?cn-i-2:i)/segments),t=(cabT[j]+cabT[j+1])*.5,isEnd=t<design.roof[0]||t>design.roof[1],pillar=design.pillars.findIndex(([at,w],k)=>Math.abs(t-at+(slot===2?(k===0?-.020:k===design.pillars.length-1?.020:0):0))<w/2);
  if(design.flatbed&&t<.646){if(slot<=2)return slot===1?'glass':'paint';return slot===3?'paint':'glass';}
  if(slot<=2&&design.cargoSideUntil&&t<design.cargoSideUntil)return 'paint';
  if(slot<=2)return pillar>=0?(pillar===0||pillar===design.pillars.length-1?(design.brand==='TESLA'?'pillar':'paint'):'pillar'):'glass';
  if(isEnd)return 'glass';if(slot===3)return design.brand==='TESLA'?'pillar':'paint';return design.glassRoof?'glassRoof':design.roofContrast?'paintDark':'paint';
 },'glass','glass');
 // Side trim follows sculpted skin. Longitudinal lines and individual handles
 // make the door outline legible without painting fake rectangles on the body.
 function side(t,y,sign,offset=.009){const h=bodyHalf(t);let xx=0;
  for(let i=0;i<h.length-1;i++){const a=h[i],c=h[i+1];if(y>=Math.min(a[1],c[1])&&y<=Math.max(a[1],c[1]))xx=Math.max(xx,mix(a[0],c[0],Math.abs(c[1]-a[1])<1e-8?1:(y-a[1])/(c[1]-a[1])));}return [sign*(xx+offset),y,yz(t)];
 }
 for(const sign of [-1,1]){
  // Continuous lower window surround, metal on the combustion SUVs and black on Model Y.
  for(let i=0;i<cabT.length-1;i++){const a=cabT[i],c=cabT[i+1],pa=cabHalf(a)[0],pc=cabHalf(c)[0],x1=sign*(pa[0]+.008),x2=sign*(pc[0]+.008);b.add([[x1,pa[1],yz(a)],[x2,pc[1],yz(c)],[x2,pc[1]+.016,yz(c)],[x1,pa[1]+.016,yz(a)]],design.brand==='TESLA'?'black':'chromeDark',true);}
  // Lower sill, fender cladding, and separate wheel-arch flange.
  for(let i=0;i<samples.length-1;i++){const a=samples[i],c=samples[i+1],ma=arch(a),mc=arch(c),ya=Math.max(ma,H*design.sill),yc=Math.max(mc,H*design.sill);
   if(Math.max(ma,mc)<H*design.clad+.055){b.add([side(a,ya,sign,.010),side(c,yc,sign,.010),side(c,yc+.047,sign,.014),side(a,ya+.047,sign,.014)],'bumper',true);}
   const sa=deck(a)[3]*H-.072,sc=deck(c)[3]*H-.072;
   if(detail&&a>.09&&c<.91)b.add([side(a,sa,sign,.012),side(c,sc,sign,.012),side(c,sc+.009,sign,.013),side(a,sa+.009,sign,.013)],'paintHi',true);
  }
  for(const axle of axles){
   const n=ultra?48:detail?24:10;
   for(let i=0;i<n;i++){const a=i*P/n,c=(i+1)*P/n;
    const arc=(ang,r)=>{const z=yz(axle)+Math.cos(ang)*r,t=z/L+.5,y=cy+Math.sin(ang)*r;return side(clamp(t,0,1),y,sign,.018);};
    b.add([arc(a,archR),arc(c,archR),arc(c,archR+.043),arc(a,archR+.043)],design.brand==='MERCEDES'||design.brand==='BMW'?'paintDark':'bumper',true);
   }
   makeWheel(b,sign*(B-tireW*.55),yz(axle),R,tireW*.89,sign,detail,design.trim,design.spokes);
  }
  if(detail){
   const cuts=design.doorSeams||[.265,.447,.633];
   for(const t of cuts){
    const upper=deck(t)[3]*H-.039,lower=H*design.clad+.069;
    const a=side(t,lower,sign,.015),c=side(t,upper,sign,.018),d=side(t+.0017,upper,sign,.018),e=side(t+.0017,lower,sign,.015);
    b.add([a,c,d,e],'seam',true);
    if(t===cuts[0])continue;const handleT=t-.053,handleY=upper-.045,p=side(handleT,handleY,sign,.019),q=side(handleT+.038,handleY,sign,.019);
    b.add([p,q,[q[0],q[1]+.029,q[2]],[p[0],p[1]+.029,p[2]]],design.brand==='TESLA'?'chromeDark':'paintHi',true);
    const inset=side(handleT+.004,handleY+.004,sign,.026),inset2=side(handleT+.039,handleY+.004,sign,.026);b.add([inset,inset2,[inset2[0],inset2[1]+.010,inset2[2]],[inset[0],inset[1]+.010,inset[2]]],'seam',true);
   }
   // Hood shut lines, windshield wiper arms, a sculpted mirror with reflective back.
   const mt=design.cabin.at(-1)[0]-.05,base=cabHalf(mt)[0],mx=sign*(base[0]+.073),my=base[1]+.071,mz=yz(mt);
   b.box(Math.min(mx,sign*(base[0]-.01)),Math.max(mx,sign*(base[0]-.01)),my-.028,my+.012,mz-.044,mz+.039,'pillar');
   const mirrorRings=[[-.095,.49],[-.073,1],[.05,1],[.092,.55]].map(([dz,k])=>Array.from({length:12},(_,n)=>{const a=n*2*P/12;return [mx+sign*.067*k*Math.cos(a),my+.044*k*Math.sin(a),mz+dz]}));
   b.ringMesh(mirrorRings,()=> 'paint','mirror','paint');
   const wiperT=design.cabin.at(-1)[0]-.007,wiperY=deck(wiperT)[2]*H+.042;
   b.add([[sign*.07,wiperY,yz(wiperT)],[sign*B*.62,wiperY+.041,yz(wiperT-.024)],[sign*B*.62,wiperY+.049,yz(wiperT-.024)],[sign*.07,wiperY+.008,yz(wiperT)]],'black',true);
   if(design.roofRails){
    const a=design.roof[0]+.036,c=design.roof[1]-.035,railX=sign*B*.59;for(let i=0;i<9;i++){const t=mix(a,c,i/9),t2=mix(a,c,(i+1)/9),y=sample(design.cabin,t)[1]*H+.027,y2=sample(design.cabin,t2)[1]*H+.027;b.add([[railX-.025,y,yz(t)],[railX+.025,y,yz(t)],[railX+.025,y2,yz(t2)],[railX-.025,y2,yz(t2)]],'rail',true);}
   }
  }
  // Wrap-around illumination follows the actual side surface instead of a front-facing flat patch.
  for(const lamp of design.sideLamps||[]){
   const p=lamp.p.map(([t,h])=>side(t,Math.min(h*H,deck(t)[3]*H-.005),sign,.018));
   b.add(p,'lampHousing',true);
   const cx=lamp.p.reduce((a,q)=>a+q[0],0)/lamp.p.length,cy=lamp.p.reduce((a,q)=>a+q[1],0)/lamp.p.length;
   const lens=lamp.p.map(([t,h])=>{const u=mix(cx,t,.85),y=mix(cy,h,.73);return side(u,Math.min(y*H,deck(u)[3]*H-.006),sign,.025);});
   b.add(lens,lamp.mat,true);
   if(detail){const a=lens[0],c=lens[1];b.add([a,c,[...c.slice(0,1),c[1]-.012,c[2]],[...a.slice(0,1),a[1]-.012,a[2]]],lamp.end==='front'?'ledWhite':'ledRed',true);}
  }
  if(detail){
   // A panel line below the doors and a subtle rocker profile preserve the side silhouette.
   for(let j=0;j<samples.length-1;j++){const a=samples[j],c=samples[j+1];if(a<axles[0]+archR/L||c>axles[1]-archR/L)continue;
    const ya=H*(design.sill+.07),yb=ya+.009;b.add([side(a,ya,sign,.014),side(c,ya,sign,.014),side(c,yb,sign,.015),side(a,yb,sign,.015)],'paintDark',true);
   }
   // Sculpted wheel arch highlights and bonnet shutline taper back toward the windshield.
   const t0=design.cabin.at(-1)[0],t1=.973;
   for(let k=0;k<14;k++){const a=mix(t0,t1,k/14),c=mix(t0,t1,(k+1)/14);
    const hood=(t,k)=>{const row=bodyHalf(t),x=sign*B*mix(.656,.635,(t-t0)/(t1-t0))+sign*k,y=mix(row[8][1],row[9][1],.75)+.008;return endPosition(t,x,y);};
    b.add([hood(a,-.006),hood(c,-.006),hood(c,.006),hood(a,.006)],'panelGap',true);
   }
  }
  // CR-V's distinctive tall outer C-pillar rear lamps follow its actual glasshouse, not the tail cap.
  if(design.tailPillars){const t=.071,rows=[.65,.72,.81,.90,.95];for(let i=0;i<rows.length-1;i++){const p=(h,shift)=>[sign*(B*(.805-h*.02)+shift),h*H,yz(t+(h-.65)*.14)];b.add([p(rows[i],-.045),p(rows[i],.02),p(rows[i+1],.02),p(rows[i+1],-.045)],'tail',true);b.add([p(rows[i],-.014),p(rows[i],.003),p(rows[i+1],.003),p(rows[i+1],-.014)],'ledRed',true);}}
 }
 // Real open flatbed: an elevated ribbed deck, three drop sides, hinges and underbody.
 if(design.flatbed){
  const z0=yz(.012),z1=yz(.614),w=.830,y=.755,railTop=1.04;
  b.box(-w,w,y-.047,y,z0,z1,'paintDark','bed');
  for(const sign of [-1,1]){
   const x=sign*w;b.box(x-.022,x+.022,y,railTop,z0,z1,'paint','chromeDark');
   b.box(x-.032,x+.032,railTop-.019,railTop+.017,z0,z1,'paintHi');
   for(const t of [.04,.18,.32,.46,.59]){const z=yz(t);b.box(x-.027,x+.027,y+.03,railTop-.025,z-.018,z+.018,'rail');}
   for(const t of [.14,.37,.57]){const z=yz(t);b.box(x-.045,x+.045,y-.022,y+.05,z-.065,z+.065,'chromeDark');}
   // Chassis frame, step and mudguard in front of each axle.
   b.box(sign*B*.37-.05,sign*B*.37+.05,.28,.61,z0+.14,z1+.4,'underbody');
   const axle=yz(axles[0]);b.box(sign*B*.83-.09,sign*B*.83+.09,.63,.69,axle-.32,axle+.32,'bumper');
   b.box(sign*B*.90-.105,sign*B*.90+.105,.26,.31,yz(.65),yz(.82),'tread');
   const lampX=sign*.68;b.box(lampX-.14,lampX+.14,.37,.48,z0-.025,z0+.035,'lampHousing');b.box(lampX-.13,lampX+.13,.385,.465,z0-.032,z0-.025,'tail');
   b.box(lampX-.12,lampX+.055,.435,.462,z0-.039,z0-.033,'ledRed');
  }
  b.box(-w,w,y,railTop,z0-.023,z0+.025,'paint','paintHi');
  b.box(-w,w,y,railTop+.05,z1-.045,z1+.019,'paint','rail');
  for(let k=0;k<17;k++){const x=mix(-w+.05,w-.05,k/16);b.box(x-.008,x+.008,y+.001,y+.012,z0+.04,z1-.06,'cargoLine');}
  for(const x of [-.62,.62]){b.box(x-.055,x+.055,.83,.89,z0-.043,z0-.025,'chromeDark');}
  b.box(-.74,.74,.35,.47,z0-.025,z0+.09,'underbody');
  b.box(-.27,.27,.462,.58,z0-.050,z0-.037,'plateFrame');b.box(-.245,.245,.471,.568,z0-.056,z0-.05,'plate');
 }
 if(design.cargoSideUntil){for(const sign of [-1,1]){const x=sign*(B*.995),yy=.98;b.box(x-.007,x+.007,yy,yy+.025,yz(.13),yz(.60),'rail');b.box(x-.012,x+.012,1.25,1.28,yz(.55),yz(.60),'chromeDark');}}
 // Rear roof lip and compact third brake light.
 const rt=design.roof[0]-.017,roofH=sample(design.cabin,rt)[1]*H,wing=B*sample(design.cabin,rt)[2]*.95;
 if(design.rearSpoiler>0){b.add([[-wing,roofH-.014,yz(rt)-design.rearSpoiler],[wing,roofH-.014,yz(rt)-design.rearSpoiler],[wing*.98,roofH+.017,yz(rt) ],[-wing*.98,roofH+.017,yz(rt)]],'paint',true);
 b.add([[-wing*.48,roofH-.028,yz(rt)-design.rearSpoiler-.003],[wing*.48,roofH-.028,yz(rt)-design.rearSpoiler-.003],[wing*.48,roofH-.013,yz(rt)-design.rearSpoiler-.003],[-wing*.48,roofH-.013,yz(rt)-design.rearSpoiler-.003]],'ledRed',true);}else{const t=design.cabin[1][0],y=sample(design.cabin,t)[1]*H+.01,w=B*.25;b.add([[-w,y-.012,yz(t)-.005],[w,y-.012,yz(t)-.005],[w,y,yz(t) ],[-w,y,yz(t)]],'tail',true);}
 if(v.profile==='taxi'){b.box(-.19,.19,H+.015,H+.106,-.13,.17,'taxiSign','taxiTop');}
 const plateFront=(design.plateFront??.305)*H,plateRear=(design.plateRear??.373)*H;
 return {faces:b.faces,bt:H*.60,R,plateFront,plateRear,badgeFront:(design.badgeFront??.55)*H,badgeRear:(design.badgeRear??.455)*H,precision:design.brand+' '+design.model,axles:axles.map(yz)};
}
