// Dedicated original BMW 3 Series Sedan (G20 LCI, 320i/330i M Sport) — Candidate R1.
// Authored in metres from manufacturer G20 LCI dimensions (4.713 x 1.827 x 1.440 m,
// wheelbase 2.851 m, front overhang 0.803 m, rear overhang 1.059 m, track 1.583/1.568 m).
// Classic RWD 3-box proportions: long sculpted bonnet, taut framed greenhouse with
// Hofmeister kink, twin kidney grille, LCI inverted-L LED DRLs, 3D L-shaped taillights,
// M Sport aprons, dual exhausts, and 5 twin-spoke bi-color wheels.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-p[j])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[j]-b[j])/Math.max(1e-6,q[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}

const G20_LCI={
 length:4.713,width:1.827,height:1.440,wheelbase:2.851,frontOverhang:.803,
 trackFront:1.583,trackRear:1.568,tire:.330,tireRear:.330,tireWidth:.225,tireWidthRear:.255,
 // rear to front: t, shoulder height (m), half-width (m), deck crown (m)
 body:[
  [0,.895,.810,0],[.035,.906,.856,.015],[.095,.913,.894,.021],[.175,.920,.9135,.023],
  [.255,.916,.910,.023],[.36,.900,.885,.022],[.49,.885,.879,.023],[.61,.878,.888,.027],
  [.70,.887,.904,.035],[.79,.870,.9135,.034],[.875,.828,.903,.029],[.935,.784,.870,.021],
  [.974,.747,.836,.010],[1,.720,.812,0]
 ],
 // Front nose profile: y (m), half-width (m), centre z (m), corner sweep (m)
 nose:[
  [.165,.720,2.240,.175],[.225,.822,2.326,.192],[.330,.874,2.3565,.205],
  [.450,.892,2.352,.206],[.555,.888,2.346,.192],[.648,.866,2.300,.164],
  [.700,.836,2.246,.126],[.720,.812,2.215,.102]
 ],
 // Rear fascia profile: y (m), half-width (m), centre z (m), corner sweep (m)
 rear:[
  [.175,.735,-2.230,.180],[.245,.832,-2.312,.198],[.385,.890,-2.3565,.212],
  [.535,.906,-2.345,.200],[.675,.894,-2.318,.172],[.795,.858,-2.292,.132],
  [.860,.828,-2.275,.110],[.895,.810,-2.265,.100]
 ],
 // Greenhouse stations: z (m), roof crown y (m), lower-glass half-width (m), roof-rail half-width (m)
 cabin:[
  [-1.63,.920,.615,.575],[-1.50,1.025,.695,.565],[-1.32,1.160,.745,.595],
  [-1.12,1.286,.774,.636],[-.92,1.376,.790,.666],[-.70,1.422,.800,.684],
  [-.44,1.438,.806,.692],[-.18,1.440,.808,.694],[.08,1.427,.802,.686],
  [.28,1.390,.792,.670],[.46,1.322,.774,.642],[.64,1.210,.746,.606],
  [.80,1.084,.708,.574],[.92,.966,.658,.544],[.97,.916,.622,.524]
 ]
};

export function bmw3ReviewR1(v,origDesign,detail,b){
 const d=G20_LCI;
 const hi=!!detail,ultra=detail==='ultra',R=d.tire,B=d.width/2,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F],radii=[d.tireRear,R];
 const nx=ultra?64:hi?17:7,ny=ultra?39:hi?9:4,nt=ultra?137:hi?26:10,ns=ultra?42:hi?6:3,gn=ultra?92:hi?24:8,gw=ultra?44:hi?10:4,gh=ultra?25:hi?5:2;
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
 const ellipse=(x,y,rx,ry,n)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n)]);

 const skin=(front,u,y,o=0)=>{const [w,z,r]=interp(front?d.nose:d.rear,y),s=front?1:-1;return [u*w,y,z-s*r*Math.abs(u)**3.1+s*o];};
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o),body=t=>interp(d.body,clamp(t,0,1)),belt=t=>body(t)[0],bottom=.175;
 const side=(s,t,y,o=0)=>{t=clamp(t,0,1);const [h,w]=body(t),a=clamp((y-bottom)/(h-bottom),0,1),r=rm(1,mix(bottom,.895,a)),f=fm(1,mix(.165,.720,a)),fade=Math.sin(PI*t)**.5;
  const edge=mix(r[0],f[0],t),delta=w-mix(.810,.812,t),
   // Sculpted BMW G20 side flanks: crisp shoulder character line, recessed door lower body, rising rocker crease
   doorDip=-.044*Math.exp(-(((t-.47)/.26)**2))*Math.exp(-(((a-.42)/.25)**2)),
   upperCrease=.019*Math.exp(-(((a-.82)/.075)**2)),
   lowerCrease=.014*Math.exp(-(((a-(.22+.08*(1-t)))/.065)**2))*Math.exp(-(((t-.48)/.28)**2)),
   sill=-.042*Math.exp(-(((a-.06)/.11)**2)),
   top=-.036*Math.exp(-(((a-1)/.10)**2));
  return [s*(Math.min(B,edge+delta+fade*(doorDip+upperCrease+lowerCrease+sill+top))+o),y,mix(r[2],f[2],t)];};
 const deck=(u,t,o=0)=>{t=clamp(t,0,1);u=clamp(u,-1,1);const [y,,c]=body(t),r=rm(u,.895),f=fm(u,.720),w=side(1,t,y)[0];
  // BMW G20 V-shaped bonnet character lines converging toward the twin kidney grille
  const vPos=mix(.54,.24,clamp((t-.68)/.30,0,1));
  const vCrease=.014*Math.exp(-(((Math.abs(u)-vPos)/.11)**2))*Math.exp(-(((t-.82)/.13)**2))*Math.sin(PI*t)**.25;
  return [u*w,y+c*(1-u*u)+vCrease+o,mix(r[2],f[2],t)];};
 const coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 const arch=t=>{const yOf=i=>radii[i]+.005,values=(y,i)=>Math.hypot(coord(t,y)-axles[i],y-yOf(i)),eligible=axles.map((z,i)=>i).filter(i=>values(yOf(i),i)<radii[i]+.035);
  if(!eligible.length)return bottom;let h=bottom;for(const i of eligible){let l=yOf(i),r=belt(t)-.010;for(let k=0;k<15;k++){const m=(l+r)/2;if(values(m,i)<radii[i]+.035)l=m;else r=m;}h=Math.max(h,(l+r)/2);}return h;};

 group('bmw3-body-shell',()=>{
  for(const front of [false,true])grid((u,t)=>skin(front,mix(-1,1,u),mix(front?.165:bottom,front?.720:.895,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?40:hi?14:5;
   for(const [i,z] of axles.entries())for(let k=0;k<=n;k++){const a=k*PI/n,r=radii[i]+.035,y=radii[i]+.005+r*Math.sin(a);ts.add(tsFor(z+r*Math.cos(a),y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));if(prev)for(let k=0;k<ns;k++)add([prev[k],row[k],row[k+1],prev[k+1]],'paint',[s,0,0]);prev=row;}
   for(const [i,z] of axles.entries()){const ar=radii[i]+.035,cy=radii[i]+.005;
    grid((u,t)=>{const a=u*PI,y=cy+ar*Math.sin(a),zz=z+ar*Math.cos(a),p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-.13,Math.abs(p[0]),t),p[1],p[2]];},hi?26:9,1,'underbody',[s,0,0]);
    grid((u,t)=>{const a=u*PI,r=ar+mix(.003,.032,t),y=cy+r*Math.sin(a);return side(s,tsFor(z+r*Math.cos(a),y),y,.008+.007*Math.sin(PI*t));},ultra?70:hi?26:9,hi?3:1,'paint',[s,0,0]);
   }
   // Sculpted M Sport side skirt with gloss-black lower accent blade (cleanly between wheel arches)
   grid((u,t)=>side(s,mix(.31,.74,u),mix(.175,.275,t),.018+.007*Math.sin(PI*t)),hi?20:7,hi?4:1,'paint',[s,0,0]);
   strip((t,y,o)=>side(s,t,y,o),[[.315,.198],[.52,.192],[.735,.198]],.020,'c43Black',.030,[s,0,0]);
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'paint',[0,1,0]);
  b.box(-.68,.68,.145,.185,-1.96,1.96,'underbody');
 });

 group('bmw3-kidney-grille',()=>{
  // Prominent G20 LCI 3D sculpted twin kidney grille (+15% larger): distinct top/bottom
  // center V-notch, extruded bright chrome surround, deep black cavity, and 9 vertical slats.
  const dir=[0,0,1];
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   // Classic BMW pinched kidney contour scaled +15% (u: 0.018..0.517, y: 0.422..0.728)
   const outer=[
    [.018,.468],[.108,.422],[.360,.424],[.502,.508],[.518,.616],
    [.448,.706],[.280,.728],[.096,.716],[.018,.666]
   ];
   const inner=[
    [.064,.486],[.134,.452],[.342,.454],[.454,.520],[.468,.608],
    [.410,.678],[.268,.696],[.120,.686],[.064,.650]
   ];
   // 3D extruded outer chrome rim wall (bold shark-nose relief)
   for(let k=0;k<outer.length;k++){
    const j=(k+1)%outer.length;
    add([m(...outer[k],.014),m(...outer[j],.014),m(...outer[j],.055),m(...outer[k],.055)],'chrome',dir);
    add([m(...outer[k],.055),m(...outer[j],.055),m(...inner[j],.052),m(...inner[k],.052)],'chrome',dir);
    add([m(...inner[k],.052),m(...inner[j],.052),m(...inner[j],.030),m(...inner[k],.030)],'c43Black',dir);
   }
   // Deep recessed dark grille opening
   poly(m,inner,'black',.030,3,dir);
   // 9 crisp vertical BMW slats (dark backing + bright metallic front edge)
   for(let k=0;k<9;k++){
    const frac=k/8,u=mix(.102,.422,frac);
    const low=frac<.18?mix(.482,.456,frac/.18):frac>.76?mix(.458,.514,(frac-.76)/.24):.456;
    const top=frac<.18?mix(.656,.684,frac/.18):frac>.76?mix(.682,.618,(frac-.76)/.24):.690;
    strip(m,[[u,low],[u+.004,top]],.018,'c43Black',.042,dir);
    strip(m,[[u,low+.008],[u+.004,top-.008]],.008,'c43Chrome',.053,dir);
   }
  }
  // Pinched center bridge between the twin nostrils (clearly notched top & bottom)
  poly(fm,[[-.030,.482],[.030,.482],[.026,.654],[-.026,.654]],'chrome',.055,1,dir);
  // Crisp hood nose medallion right above the center V-notch
  const outerRing=ellipse(0,.732,.046,.019,hi?20:8);
  poly(fm,outerRing,'chrome',.028,1,dir);
  poly(fm,inset(outerRing,.78),'black',.033,1,dir);
  poly(fm,inset(outerRing,.46),'lensSilver',.037,1,dir);
 },'front');

 group('bmw3-msport-front-apron',()=>{
  // G20 LCI M Sport large hexagonal central lower intake + sharp vertical side air curtains
  const dir=[0,0,1];
  const center=[[-.56,.205],[.56,.205],[.62,.275],[.52,.385],[.38,.410],[-.38,.410],[-.52,.385],[-.62,.275]];
  poly(fm,center,'c43Black',.024,3,dir);
  poly(fm,inset(center,.92),'grille',.036,2,dir);
  for(const y of [.248,.295,.342])strip(fm,[[-.49,y],[.49,y]],.008,'c43Fin',.045,dir);
  // Center ACC radar sensor housing
  poly(fm,[[-.085,.225],[.085,.225],[.085,.295],[-.085,.295]],'c43Black',.050,1,dir);
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o);
   // Vertical gloss-black L-shaped M Sport air curtain trim on outer corners
   const curtain=[[.64,.225],[.87,.238],[.945,.310],[.925,.460],[.835,.475],[.795,.340],[.67,.295]];
   poly(m,curtain,'c43Black',.028,2,dir);
   poly(m,[[.81,.315],[.905,.328],[.895,.445],[.835,.455]],'grille',.042,1,dir);
  }
  // Low gloss-black M Sport chin splitter edge
  strip(fm,[[-.92,.215],[-.65,.186],[0,.188],[.65,.186],[.92,.215]],.018,'c43Black',.048,dir);
 },'front');

 group('bmw3-lci-headlights',()=>{
  // G20 LCI slim horizontal LED headlights meeting the outer edges of the +15% twin kidneys
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1];
   const p=[[.522,.582],[.70,.578],[.905,.598],[.980,.658],[.936,.696],[.765,.686],[.526,.670]];
   poly(m,p,'lampHousing',.022,3,dir);
   poly(m,inset(p,.91),'c43Lens',.038,3,dir);
   // Dual LED projector modules
   for(const [x,y,rx,ry] of [[.645,.624,.044,.024],[.815,.634,.048,.025]]){
    const lens=ellipse(x,y,rx,ry,hi?14:7);
    poly(m,lens,'lensSilver',.050,1,dir);
    poly(m,inset(lens,.58),'head',.060,1,dir);
   }
   // G20 LCI signature inverted-L white LED DRL light guides
   strip(m,[[.545,.658],[.695,.666],[.722,.612]],.012,'ledWhite',.058,dir);
   strip(m,[[.742,.668],[.912,.678],[.945,.632]],.012,'ledWhite',.058,dir);
   // Side fender wrap-around headlight lens aligned with front fascia LCI lamps
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[.905,.722],[.952,.708],[.995,.686],[1,.636],[.955,.632],[.912,.678]],'c43Lens',.014,2,[s,0,0]);
   strip(sm,[[.916,.706],[.960,.694],[.994,.674]],.009,'ledWhite',.024,[s,0,0]);
  }
 },'front');

 group('bmw3-hood-and-trunk-seams',()=>{
  strip(deck,[[-.92,.700],[-.90,.835],[-.87,.915],[-.72,.962],[-.38,.982],[0,.985],[.38,.982],[.72,.962],[.87,.915],[.90,.835],[.92,.700]],.004,'c43Seam',.012,[0,1,0]);
  strip(deck,[[-.79,.165],[-.79,.100],[-.66,.046],[-.36,.032],[0,.028],[.36,.032],[.66,.046],[.79,.100],[.79,.165]],.004,'c43Seam',.011,[0,1,0]);
 });

 // Framed 3-box greenhouse with painted A-pillar, roof rail, wide C-pillar & BMW Hofmeister kink
 const cmin=d.cabin[0][0],cmax=d.cabin.at(-1)[0],cs=z=>interp(d.cabin,z);
 const roof=(u,z,o=0)=>{u=clamp(u,-1,1);const [y,,w]=cs(z),fade=clamp((z-cmin)/.28,0,1)*clamp((cmax-z)/.26,0,1);return [u*w,y-.048*fade*u*u+o,z];};
 const base=z=>{const p=cs(z),t=clamp((z+2.265)/4.480,0,1),q=deck(clamp(p[1]/Math.max(.1,side(1,t,belt(t))[0]),0,1),t);return Math.min(q[1]-.010,roof(1,z)[1]-.006);};
 const win=(s,z,a,o=0)=>{a=clamp(a,0,1);const [,bw,rw]=cs(z),r=roof(s,z),y=base(z);return [s*(mix(bw,rw,a)+.014*Math.sin(PI*a)+o),mix(y,r[1],a),z];};

 group('bmw3-framed-greenhouse',()=>{
  grid((u,t)=>roof(mix(-1,1,u),mix(cmin,cmax,t)),gw,gn,'paint',[0,1,0]);
  const screen=(za,zb,w0,w1,m)=>{
   grid((u,t)=>{const z=mix(za,zb,t),f=mix(w0,w1,t);return roof(mix(-f,f,u),z,.008);},gw,Math.max(8,Math.round(gn*(zb-za)/(cmax-cmin))),m,[0,1,0]);
  };
  // Rear windshield, front windshield, and optional dark sunroof panel
  screen(-1.56,-.86,.93,.82,'glassSwift');
  screen(.30,.92,.83,.93,'glassSwift');
  screen(-.58,.18,.78,.78,'glassRoof');

  // Classic BMW tapered roof shark-fin antenna seated flush on roof crown
  const fy0=roof(0,-.78)[1]-.008,fy1=roof(0,-.62)[1]-.008;
  const fBase=[[-.016,fy0,-.78],[.016,fy0,-.78],[.010,fy1,-.62],[-.010,fy1,-.62]];
  const fTop=[[-.004,fy0+.044,-.77],[.004,fy0+.044,-.77],[.002,fy1+.012,-.64],[-.002,fy1+.012,-.64]];
  for(let k=0;k<4;k++){const j=(k+1)%4;add([fBase[k],fBase[j],fTop[j],fTop[k]],'c43Black');}
  add(fTop,'c43Black',[0,1,0]);

  for(const s of [-1,1]){
   const dir=[s,0,0];
   // Continuous painted side greenhouse skin (A-pillar, cantrail, broad BMW C-pillar)
   grid((u,t)=>win(s,mix(cmin,cmax,t),u),gh,gn,'paint',dir);

   // Front door window (raked A-pillar to vertical B-pillar)
   const frontPane=(zlo,zhi,tlo,thi,o,mat)=>{
    grid((u,t)=>{const a=mix(.08,.91,t),l=mix(zlo,tlo,t),r=mix(zhi,thi,t);return win(s,mix(l,r,u),a,o);},Math.max(12,Math.floor(gn*.5)),gh,mat,dir);
   };
   frontPane(-.25,.84,-.25,.42,.010,'c43Black');
   frontPane(-.22,.79,-.22,.40,.015,'glassSwift');

   // Rear door + quarter window with signature BMW Hofmeister kink at lower rear corner!
   const rearPane=(o,mat,pad=0)=>{
    grid((u,t)=>{
     const a=mix(.08+pad,.91-pad,t);
     // Hofmeister kink: rear edge kicks forward sharply near beltline then sweeps up to roof
     const kink=t<.24?mix(-1.31+pad*.4,-1.20+pad*.4,t/.24):mix(-1.20+pad*.4,-.92+pad*.4,(t-.24)/.76);
     const rEdge=-.30-pad*.35;
     return win(s,mix(kink,rEdge,u),a,o);
    },Math.max(14,Math.floor(gn*.55)),gh,mat,dir);
   };
   rearPane(.010,'c43Black',0);
   rearPane(.015,'glassSwift',.03);

   // Shadowline gloss-black window surround + Hofmeister kink trim + B-pillar
   strip((z,a,o)=>win(s,z,a,o),[[-1.31,.085],[-.30,.085],[.84,.085]],.016,'c43Black',.020,dir);
   strip((z,a,o)=>win(s,z,a,o),[[-1.31,.085],[-1.20,.28],[-1.06,.60],[-.92,.91]],.018,'c43Black',.020,dir);
   strip((z,a,o)=>win(s,z,a,o),[[-.92,.91],[-.30,.91],[.42,.91],[.84,.085]],.013,'c43Black',.020,dir);
   strip((z,a,o)=>win(s,z,a,o),[[-.275,.08],[-.275,.92]],.046,'c43Black',.022,dir);
   // Rear door quarter glass divider bar
   strip((z,a,o)=>win(s,z,a,o),[[-.96,.085],[-.93,.89]],.016,'c43Black',.020,dir);
  }
  for(const s of [-1,1])strip(roof,[[s*.08,.87],[s*.48,.86],[s*.82,.83]],.009,'black',.017,[0,1,0]);
  strip(roof,[[-.44,-1.50],[.44,-1.50]],.009,'ledRed',.017,[0,1,-1]);
 });

 group('bmw3-msport-trunk-lip',()=>{
  // Subtle gloss-black M Sport trunk lid lip spoiler
  grid((u,t)=>{const p=deck(mix(-.85,.85,u),mix(.008,.044,t));p[1]+=.010+.022*Math.sin(PI*t);return p;},hi?18:6,hi?4:1,'c43Black',[0,1,-1]);
 });

 group('bmw3-l-shaped-taillights',()=>{
  // BMW G20 signature 3D L-shaped LED taillights (dark upper section + bold red L blade)
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1];
   const p=[[.23,.742],[.58,.740],[.93,.746],[.965,.858],[.66,.865],[.30,.852],[.23,.815]];
   poly(m,p,'lampHousing',.022,3,dir);
   poly(m,inset(p,.92),'c43Lens',.036,3,dir);
   // Lower red housing + crisp L-shaped glowing red LED light blade
   poly(m,[[.255,.755],[.915,.760],[.945,.838],[.62,.845],[.265,.815]],'tail',.046,2,dir);
   strip(m,[[.26,.782],[.86,.788],[.92,.828],[.935,.770]],.020,'ledRed',.060,dir);
   // White reverse light bar inside inner cluster
   poly(m,[[.33,.816],[.54,.820],[.54,.838],[.33,.834]],'reverse',.056,1,dir);
   strip(m,[[.555,.745],[.555,.856]],.005,'c43Seam',.064,dir);
   // Wrap-around rear quarter taillight
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0,.745],[.075,.762],[.118,.835],[.082,.868],[.018,.862],[0,.845]],'c43Lens',.017,2,[s,0,0]);
   poly(sm,[[.002,.764],[.072,.780],[.106,.834],[.075,.854],[.020,.848],[.003,.832]],'tail',.030,2,[s,0,0]);
   strip(sm,[[.004,.790],[.074,.804],[.102,.834]],.016,'ledRed',.042,[s,0,0]);
  }
 },'rear');

 group('bmw3-msport-diffuser-and-exhausts',()=>{
  // G20 LCI M Sport sculpted gloss-black rear diffuser + dual large round chrome exhausts + vertical L-reflectors
  const dir=[0,0,-1];
  const apron=[[-.94,.215],[-.80,.192],[-.46,.202],[0,.198],[.46,.202],[.80,.192],[.94,.215],[.90,.365],[.66,.398],[.46,.368],[-.46,.368],[-.66,.398],[-.90,.365]];
  poly(rm,apron,'c43Black',.022,3,dir);
  const diff=[[-.46,.208],[.46,.208],[.50,.330],[.42,.350],[-.42,.350],[-.50,.330]];
  poly(rm,diff,'diffuser',.038,2,dir);
  for(let k=-2;k<=2;k++){const u=k*.155;poly(rm,[[u-.012,.206],[u+.012,.206],[u+.022,.335],[u-.022,.335]],'c43Fin',.058,1,dir);}
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o);
   // Single large round/sport chrome exhaust tip per side (G20 320i/330i signature)
   const ring=ellipse(.66,.278,.092,.062,hi?24:12);
   if(hi){
    const inner=inset(ring,.78);
    for(let k=0;k<ring.length;k++){
     const j=(k+1)%ring.length;
     add([m(...ring[k],.044),m(...ring[j],.044),m(...ring[j],.074),m(...ring[k],.074)],'c43Black',dir);
     add([m(...ring[k],.074),m(...ring[j],.074),m(...inner[j],.074),m(...inner[k],.074)],'c43Chrome',dir);
     add([m(...inner[k],.074),m(...inner[j],.074),m(...inner[j],.044),m(...inner[k],.044)],'exhaust',dir);
    }
    poly(m,inner,'black',.046,1,dir);
   }else{
    poly(m,ring,'c43Chrome',.064,1,dir);poly(m,inset(ring,.78),'exhaust',.074,1,dir);
   }
   // G20 LCI M Sport vertical outer red reflectors
   poly(m,[[.875,.415],[.925,.425],[.935,.555],[.895,.545]],'reflector',.022,1,dir);
  }
 },'rear');

 group('bmw3-trunk-and-plates',()=>{
  for(const s of [-1,1])strip(rm,[[s*.56,.852],[s*.55,.742],[s*.68,.635],[s*.60,.575],[s*.34,.555]],.0045,'c43Seam',.017,[0,0,-1]);
  for(const front of [true,false]){const m=front?fm:rm,dir=[0,0,front?1:-1],y=front?.345:.625;
   poly(m,[[-.285,y-.064],[.285,y-.064],[.285,y+.064],[-.285,y+.064]],'plateFrame',.052,1,dir);
   poly(m,[[-.260,y-.051],[.260,y-.051],[.260,y+.051],[-.260,y+.051]],'plate',.064,1,dir);}
 });

 group('bmw3-doors-and-mirrors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   // Front & rear door shut lines
   for(const p of [
    [[.255,.910],[.260,.830],[.295,.565],[.302,.295],[.320,.272],[.488,.270],[.488,.882]],
    [[.488,.882],[.488,.270],[.675,.272],[.708,.298],[.722,.485],[.735,.682],[.728,.874]]
   ])strip(m,p,.004,'c43Seam',.016,dir);
   // Crisp BMW lower rocker highlight line
   strip(m,[[.27,.315],[.45,.300],[.65,.308],[.72,.332]],.007,'paintHi',.021,dir);
   // Door handles aligned with the BMW shoulder crease
   for(const t of [.345,.545]){
    const p=[[t-.028,.795],[t-.027,.822],[t+.030,.824],[t+.042,.812],[t+.028,.790]];
    poly(m,p,'c43Seam',.018,2,dir);poly(m,inset(p,.79),'paint',.030,2,dir);
   }
   // Fuel filler door on right rear quarter
   if(s===1){const p=[[.105,.828],[.165,.828],[.167,.878],[.105,.879]];strip(m,[...p,p[0]],.0035,'c43Seam',.016,dir);}
   // Aerodynamic BMW side mirrors mounted on A-pillar triangle
   const cx=s*.902,cz=.665,yy=1.008;
   b.box(Math.min(s*.74,cx),Math.max(s*.74,cx),.940,.974,cz-.042,cz+.038,'c43Black');
   const n=hi?18:8,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+.062*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.75,yy+.046*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-.076,.78),ring(cz-.038,1),ring(cz+.044,.92),ring(cz+.086,.36)],()=>'paint','mirror','paint');
   add(ring(cz-.079,.75),'mirror',[0,0,-1]);
   b.box(cx-.046,cx+.046,yy-.011,yy-.003,cz+.056,cz+.067,'reverse');
  }
 });

 group('bmw3-msport-wheels',()=>{
  // BMW M Sport 5 twin-spoke (Style 791M) bi-color wheels
  const n=ultra?72:hi?26:10;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const rr=radii[i],cy=rr+.005,wh=i?d.tireWidth:d.tireWidthRear,x=s*(i?d.trackFront:d.trackRear)/2,
    pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],
    rings=hi?[[-wh*.5,.83],[-wh*.46,.95],[-wh*.31,1],[wh*.31,1],[wh*.46,.95],[wh*.5,.83]]:[[-wh*.5,.85],[-wh*.31,1],[wh*.31,1],[wh*.5,.85]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [a,ra]=rings[j],[c,rc]=rings[j+1],q=k*2*PI/n,w=(k+1)*2*PI/n;add([pt(q,rr*ra,a),pt(w,rr*ra,a),pt(w,rr*rc,c),pt(q,rr*rc,c)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,j)=>pt(j*2*PI/n,r,o)),m,[s,0,0]);
   disc(.268,-wh*.51,'rubber');disc(.268,wh*.51,'rubber');disc(.254,wh*.528,'rimDark');disc(.242,wh*.542,'black');disc(.200,wh*.551,'brakeDisc');
   for(let k=0;k<5;k++){const a=2*PI*k/5,p=(r,t,o=wh*.56)=>pt(a+t,r,o);
    for(const h of [-1,1]){
     add([p(.062,h*.12),p(.145,h*.16),p(.246,h*.28),p(.249,h*.18),p(.145,h*.05),p(.064,h*.04)],'rimDark',[s,0,0]);
     add([p(.066,h*.125,wh*.572),p(.142,h*.165,wh*.572),p(.245,h*.275,wh*.572),p(.247,h*.215,wh*.572),p(.142,h*.095,wh*.572),p(.068,h*.075,wh*.572)],'rim',[s,0,0]);
    }
   }
   for(let k=0;k<n;k++){const a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,.254,wh*.57),pt(c,.254,wh*.57),pt(c,.242,wh*.57),pt(a,.242,wh*.57)],'rim',[s,0,0]);}
   disc(.058,wh*.590,'rim');disc(.032,wh*.604,'rimDark');
  }
 });

 return {faces:b.faces,precision:'BMW 3 SERIES',construction:'bmw3-g20-lci-r1',axles,bt:.885,R,plateFront:.385,plateRear:.625,badgeFront:.718,badgeRear:.862};
}
