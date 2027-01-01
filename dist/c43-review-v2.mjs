// Dedicated original W206 AMG C43 sedan. Authored in metres; real long hood,
// sculpted 3-box silhouette, vertical grille blades, AMG lower intakes,
// distinct rear light clusters and quad round exhausts.
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function interp(rows,t){
 let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),s=(x,y)=>x*y>0?2*x*y/(x+y):0;
 return a.slice(1).map((v,j)=>{j++;const d=(b[j]-v)/h,m=s((v-p[j])/Math.max(1e-6,a[0]-p[0]),d),n=s(d,(q[j]-b[j])/Math.max(1e-6,q[0]-b[0]));
  return clamp((2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*h*m+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*h*n,Math.min(v,b[j]),Math.max(v,b[j]));});
}
export function c43ReviewV2(v,d,detail,b){
 // Candidate R2: independent revised three-box greenhouse and bonnet/deck proportions.
 d={...d,
 body:[[0,.806,.808,0],[.03,.817,.852,.02],[.085,.824,.886,.022],[.15,.847,.912,.022],[.22,.858,.912,.024],[.30,.864,.891,.024],[.43,.858,.873,.023],[.55,.853,.878,.025],[.64,.866,.886,.03],[.73,.888,.908,.04],[.81,.869,.912,.036],[.88,.833,.906,.033],[.935,.795,.871,.025],[.974,.749,.825,.012],[1,.729,.794,0]],
 // Keep rear fascia original end height to maintain exact skin seams.
 cabin:[[-1.68,.879,.62,.60],[-1.54,.99,.702,.57],[-1.36,1.135,.75,.6],[-1.16,1.27,.776,.644],[-.96,1.368,.792,.675],[-.75,1.424,.803,.695],[-.51,1.448,.81,.700],[-.24,1.450,.813,.704],[.02,1.44,.807,.698],[.23,1.410,.80,.686],[.39,1.366,.783,.665],[.55,1.286,.76,.628],[.72,1.163,.735,.592],[.85,1.044,.694,.568],[.95,.920,.643,.538]]};
 // Blend tail-deck to fascia so no exposed gap.
 d.body[0][1]=.861;d.body[1][1]=.865;

 const hi=!!detail,ultra=detail==='ultra',R=d.tire,B=d.width/2,F=d.length/2-d.frontOverhang,axles=[F-d.wheelbase,F],radii=[d.tireRear,R];
 const nx=ultra?64:hi?17:7,ny=ultra?39:hi?9:4,nt=ultra?137:hi?26:10,ns=ultra?42:hi?6:3,gn=ultra?92:hi?23:8,gw=ultra?44:hi?10:4,gh=ultra?25:hi?5:2;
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
 const skin=(front,u,y,o=0)=>{const [w,z,r]=interp(front?d.nose:d.rear,y),s=front?1:-1;return [u*w,y,z-s*r*Math.abs(u)**3.25+s*o];};
 const fm=(u,y,o)=>skin(true,u,y,o),rm=(u,y,o)=>skin(false,u,y,o),body=t=>interp(d.body,clamp(t,0,1)),belt=t=>body(t)[0],bottom=.185;
 const side=(s,t,y,o=0)=>{t=clamp(t,0,1);const [h,w]=body(t),a=clamp((y-bottom)/(h-bottom),0,1),r=rm(1,mix(bottom,.861,a)),f=fm(1,mix(.182,.729,a)),fade=Math.sin(PI*t)**.5;
  const edge=mix(r[0],f[0],t),delta=w-mix(.808,.794,t),doorDip=-.042*Math.exp(-(((t-.46)/.27)**2))*Math.exp(-(((a-.40)/.26)**2)),
   crease=.016*Math.exp(-(((a-.80)/.087)**2)),sill=-.045*Math.exp(-(((a-.07)/.12)**2)),top=-.042*Math.exp(-(((a-1)/.11)**2));
  return [s*(Math.min(B,edge+delta+fade*(doorDip+crease+sill+top))+o),y,mix(r[2],f[2],t)];};
 const deck=(u,t,o=0)=>{t=clamp(t,0,1);u=clamp(u,-1,1);const [y,,c]=body(t),r=rm(u,.861),f=fm(u,.729),w=side(1,t,y)[0];
  // Twin pressed power domes in the long bonnet. No surface borrowed from Model 3.
  const dome=.024*Math.exp(-(((Math.abs(u)-.37)/.15)**2))*Math.exp(-(((t-.76)/.15)**2))*Math.sin(PI*t)**.25;
  return [u*w,y+c*(1-u*u)+dome+o,mix(r[2],f[2],t)];};
 const coord=(t,y)=>side(1,t,y)[2],tsFor=(z,y)=>clamp((z-coord(0,y))/(coord(1,y)-coord(0,y)),0,1);
 const arch=t=>{const yOf=i=>radii[i]+.004,values=(y,i)=>Math.hypot(coord(t,y)-axles[i],y-yOf(i)),eligible=axles.map((z,i)=>i).filter(i=>values(yOf(i),i)<radii[i]+.033);
  if(!eligible.length)return bottom;let h=bottom;for(const i of eligible){let l=yOf(i),r=belt(t)-.008;for(let k=0;k<15;k++){const m=(l+r)/2;if(values(m,i)<radii[i]+.033)l=m;else r=m;}h=Math.max(h,(l+r)/2);}return h;};
 group('c43-body-shell',()=>{
  for(const front of [false,true])grid((u,t)=>skin(front,mix(-1,1,u),mix(front?.182:bottom,front?.729:.861,t)),nx,ny,'paint',[0,0,front?1:-1]);
  for(const s of [-1,1]){
   const ts=new Set(Array.from({length:nt+1},(_,i)=>i/nt)),n=ultra?40:hi?14:5;
   for(const [i,z] of axles.entries())for(let k=0;k<=n;k++){const a=k*PI/n,r=radii[i]+.033,y=radii[i]+.004+r*Math.sin(a);ts.add(tsFor(z+r*Math.cos(a),y));}
   let prev;for(const t of [...ts].sort((a,b)=>a-b)){const y=arch(t),row=Array.from({length:ns+1},(_,i)=>side(s,t,mix(y,belt(t),i/ns)));if(prev)for(let k=0;k<ns;k++)add([prev[k],row[k],row[k+1],prev[k+1]],'paint',[s,0,0]);prev=row;}
   for(const [i,z] of axles.entries()){const ar=radii[i]+.033,cy=radii[i]+.004;
    grid((u,t)=>{const a=u*PI,y=cy+ar*Math.sin(a),zz=z+ar*Math.cos(a),p=side(s,tsFor(zz,y),y);return [s*mix(Math.abs(p[0])-.13,Math.abs(p[0]),t),p[1],p[2]];},hi?26:9,1,'underbody',[s,0,0]);
    grid((u,t)=>{const a=u*PI,r=ar+mix(.003,.034,t),y=cy+r*Math.sin(a);return side(s,tsFor(z+r*Math.cos(a),y),y,.009+.007*Math.sin(PI*t));},ultra?70:hi?26:9,hi?3:1,'paint',[s,0,0]);
   }
   grid((u,t)=>side(s,mix(.225,.77,u),mix(.191,.306,t),.022+.007*Math.sin(PI*t)),hi?22:7,hi?4:1,'paint',[s,0,0]);
   strip((t,y,o)=>side(s,t,y,o),[[.238,.218],[.48,.208],[.745,.217]],.018,'c43Black',.033,[s,0,0]);
  }
  grid((u,t)=>deck(mix(-1,1,u),t),nx,nt,'paint',[0,1,0]);
  b.box(-.68,.68,.155,.197,-1.99,1.98,'underbody');
 });
 group('c43-vertical-grille',()=>{
  // AMG Panamericana-inspired rounded shield: deep black opening, chrome
  // border and individual polished vertical blades projected on 3D curvature.
  const dir=[0,0,1],p=[[-.52,.480],[-.65,.501],[-.68,.543],[-.628,.670],[-.547,.715],[-.36,.729],[.36,.729],[.547,.715],[.628,.670],[.68,.543],[.65,.501],[.52,.480]];
  poly(fm,p,'c43Chrome',.024,3,dir);poly(fm,inset(p,.945),'c43Black',.044,3,dir);
  for(let k=-6;k<=6;k++){const u=k*.091,a=Math.abs(u),top=.710-.044*(a/.56)**2,low=.496+.018*(a/.56)**2;
   strip(fm,[[u*1.09,low],[u,low+(top-low)*.53],[u*.91,top]],.012,'c43Chrome',.057,dir);
  }
  // Centre circular mounting plaque with original unbranded medallion (text
  // renderer supplies the vehicle name; no official logo asset).
  const circle=ellipse(0,.604,.129,.101,hi?30:14);
  poly(fm,circle,'c43Chrome',.059,1,dir);poly(fm,inset(circle,.83),'c43Black',.074,1,dir);
  const core=ellipse(0,.604,.025,.020,hi?12:6);poly(fm,core,'c43Chrome',.080,1,dir);
 },'front');
 group('c43-amg-front-apron',()=>{
  const dir=[0,0,1],center=[[-.39,.227],[.39,.227],[.49,.284],[.45,.419],[.29,.449],[-.29,.449],[-.45,.419],[-.49,.284]];
  poly(fm,center,'c43Black',.027,2,dir);
  for(let k=-2;k<=2;k++){const u=k*.151;strip(fm,[[u,.243],[u,.344]],.019,'c43Fin',.044,dir);}
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),p=[[.45,.285],[.69,.246],[.91,.267],[.983,.326],[.965,.426],[.888,.467],[.67,.452],[.54,.397]];
   poly(m,p,'c43Black',.029,3,dir);poly(m,inset(p,.88),'grille',.045,2,dir);
   for(const y of [.302,.350,.400])strip(m,[[.68-(y-.30)*.4,y],[.93,y]],.015,'c43Fin',.056,dir);
   // Sweeping body-colour wing divides the black corner intake and central lip.
   poly(m,[[.435,.270],[.61,.293],[.79,.368],[.947,.397],[.903,.424],[.760,.388],[.559,.345],[.446,.320]],'paint',.065,2,dir);
  }
  strip(fm,[[-.963,.246],[-.75,.207],[-.42,.205],[0,.214],[.42,.205],[.75,.207],[.963,.246]],.019,'c43Black',.056,dir);
 },'front');
 group('c43-led-headlights',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>fm(s*u,y,o),dir=[0,0,1],p=[[.627,.617],[.736,.656],[.906,.696],[.988,.724],[.947,.654],[.897,.586],[.790,.575],[.681,.590]];
   poly(m,p,'lampHousing',.022,3,dir);poly(m,inset(p,.92),'c43Lens',.038,3,dir);
   strip(m,[[.643,.618],[.744,.650],[.883,.688],[.971,.712]],.013,'ledWhite',.053,dir);
   // Separate projector lenses and light bars; the outer edge wraps over fender.
   for(const [x,y,rx,ry] of [[.763,.620,.055,.027],[.868,.638,.052,.029]]){const lens=ellipse(x,y,rx,ry,hi?14:7);poly(m,lens,'lensSilver',.054,1,dir);poly(m,inset(lens,.61),'head',.066,1,dir);}
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[.876,.817],[.922,.788],[.974,.749],[1,.700],[.97,.644],[.927,.679]],'c43Lens',.015,2,[s,0,0]);
   strip(sm,[[.897,.810],[.947,.771],[.993,.725]],.009,'ledWhite',.026,[s,0,0]);
  }
 },'front');
 group('c43-power-domes-and-trunk-seams',()=>{
  strip(deck,[[-.92,.686],[-.90,.83],[-.88,.91],[-.74,.959],[-.40,.981],[0,.985],[.40,.981],[.74,.959],[.88,.91],[.90,.83],[.92,.686]],.004,'c43Seam',.012,[0,1,0]);
  strip(deck,[[-.79,.158],[-.79,.099],[-.65,.048],[-.36,.035],[0,.03],[.36,.035],[.65,.048],[.79,.099],[.79,.158]],.004,'c43Seam',.011,[0,1,0]);
 });
 const cmin=d.cabin[0][0],cmax=d.cabin.at(-1)[0],cs=z=>interp(d.cabin,z);
 const roof=(u,z,o=0)=>{u=clamp(u,-1,1);const [y,,w]=cs(z),fade=clamp((z-cmin)/.28,0,1)*clamp((cmax-z)/.26,0,1);return [u*w,y-.054*fade*u*u+o,z];};
 const base=z=>{const p=cs(z),t=clamp((z+2.177)/4.298,0,1),q=deck(clamp(p[1]/Math.max(.1,side(1,t,belt(t))[0]),0,1),t);return Math.min(q[1]-.012,roof(1,z)[1]-.006);};
 const window=(s,z,a,o=0)=>{a=clamp(a,0,1);const [,bw,rw]=cs(z),r=roof(s,z),y=base(z);return [s*(mix(bw,rw,a)+.014*Math.sin(PI*a)+o),mix(y,r[1],a),z];};
 group('c43-r2-framed-greenhouse',()=>{
  // Painted roof with distinct glass openings, not a continuous fastback canopy.
  grid((u,t)=>roof(mix(-1,1,u),mix(cmin,cmax,t)),gw,gn,'paint',[0,1,0]);
  const screen=(za,zb,w0,w1,m)=>{
   grid((u,t)=>{const z=mix(za,zb,t),f=mix(w0,w1,t);return roof(mix(-f,f,u),z,.008);},gw,Math.max(8,Math.round(gn*(zb-za)/(cmax-cmin))),m,[0,1,0]);
  };
  screen(-1.62,-.89,.94,.82,'glassSwift');
  screen(.28,.91,.84,.94,'glassSwift');
  screen(-.74,.19,.81,.80,'glassRoof');
  for(const s of [-1,1]){
   const dir=[s,0,0];
   grid((u,t)=>window(s,mix(cmin,cmax,t),u),gh,gn,'paint',dir);
   // 4-door window outlines follow diagonal A and broad painted C pillars.
   // The upper rear edge is intentionally well forward of the lower edge.
   const pane=(zlo,zhi,tlo,thi,o,mat)=>{
    grid((u,t)=>{const a=mix(.08,.91,t),l=mix(zlo,tlo,t),r=mix(zhi,thi,t);return window(s,mix(l,r,u),a,o);},Math.max(14,Math.floor(gn*.55)),gh,mat,dir);
   };
   pane(-1.36,-.35,-.94,-.36,.010,'c43Black');
   pane(-1.32,-.38,-.92,-.39,.015,'glassSwift');
   pane(-.30,.83,-.30,.43,.010,'c43Black');
   pane(-.27,.78,-.27,.41,.015,'glassSwift');
   // Slim chrome lower window trim with a pronounced chrome C-pillar contour.
   strip((z,a,o)=>window(s,z,a,o),[[-1.36,.085],[-.35,.085],[.83,.085]],.014,'c43Chrome',.019,dir);
   strip((z,a,o)=>window(s,z,a,o),[[-1.36,.085],[-1.30,.24],[-1.11,.62],[-.94,.91]],.014,'c43Chrome',.018,dir);
   strip((z,a,o)=>window(s,z,a,o),[[-.94,.91],[-.35,.91],[.43,.91],[.83,.085]],.011,'c43Black',.019,dir);
   strip((z,a,o)=>window(s,z,a,o),[[-.332,.08],[-.34,.92]],.044,'pillar',.02,dir);
  }
  for(const s of [-1,1])strip(roof,[[s*.08,.867],[s*.48,.855],[s*.82,.826]],.009,'black',.017,[0,1,0]);
  strip(roof,[[-.48,-1.565],[.48,-1.565]],.009,'ledRed',.017,[0,1,-1]);
 });
 group('c43-trunk-lip',()=>{
  // Modest painted lip at the rear, not an oversized racing wing.
  grid((u,t)=>{const p=deck(mix(-.88,.88,u),mix(.012,.050,t));p[1]+=.012+.022*Math.sin(PI*t);return p;},hi?18:6,hi?4:1,'paint',[0,1,-1]);
 });
 group('c43-split-tail-lamps',()=>{
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o),dir=[0,0,-1],p=[[.265,.785],[.465,.753],[.745,.707],[.916,.714],[.981,.772],[.935,.828],[.753,.848],[.465,.821]];
   poly(m,p,'lampHousing',.024,3,dir);poly(m,inset(p,.92),'c43Lens',.039,3,dir);
   poly(m,[[.287,.786],[.470,.762],[.748,.722],[.909,.727],[.962,.775],[.924,.813],[.75,.835],[.468,.81]],'tail',.052,2,dir);
   strip(m,[[.302,.790],[.49,.790],[.70,.787],[.91,.797],[.955,.779]],.019,'ledRed',.066,dir);
   // Articulated oblong lens cells inside the horizontal red signature.
   for(let k=0;k<7;k++){const u=.405+k*.074,y=.788+(k>3?.009:0);poly(m,[[u-.026,y-.011],[u+.025,y-.011],[u+.025,y+.01],[u-.026,y+.01]],'reverse',.070,1,dir);}
   strip(m,[[.587,.747],[.588,.815]],.005,'c43Seam',.072,dir);
   const sm=(t,y,o)=>side(s,t,y,o);
   poly(sm,[[0,.718],[.070,.734],[.135,.821],[.092,.856],[.020,.852],[0,.820]],'c43Lens',.018,2,[s,0,0]);
   poly(sm,[[.002,.748],[.087,.764],[.118,.826],[.083,.846],[.025,.841],[.003,.815]],'tail',.032,2,[s,0,0]);
   strip(sm,[[.005,.807],[.078,.823],[.112,.825]],.015,'ledRed',.044,[s,0,0]);
  }
 },'rear');
 group('c43-diffuser-and-quad-exhausts',()=>{
  const dir=[0,0,-1],p=[[-.97,.236],[-.84,.203],[-.45,.213],[0,.207],[.45,.213],[.84,.203],[.97,.236],[.93,.363],[.72,.405],[.46,.375],[-.46,.375],[-.72,.405],[-.93,.363]];
  poly(rm,p,'c43Black',.022,3,dir);
  const diffuser=[[-.45,.219],[.45,.219],[.51,.326],[.43,.345],[-.43,.345],[-.51,.326]];
  poly(rm,diffuser,'diffuser',.039,2,dir);
  for(let k=-2;k<=2;k++){const u=k*.16;poly(rm,[[u-.013,.217],[u+.013,.217],[u+.026,.331],[u-.026,.331]],'c43Fin',.063,1,dir);}
  for(const s of [-1,1]){
   const m=(u,y,o)=>rm(s*u,y,o);
   // Four individual round metal outlets, each with a hollow dark recess.
   for(const x of [.61,.783]){const ring=ellipse(x,.295,.080,.055,hi?24:12);
    if(hi){const inner=inset(ring,.79);for(let k=0;k<ring.length;k++){const j=(k+1)%ring.length;add([m(...ring[k],.047),m(...ring[j],.047),m(...ring[j],.073),m(...ring[k],.073)],'c43Black',dir);add([m(...ring[k],.073),m(...ring[j],.073),m(...inner[j],.073),m(...inner[k],.073)],'c43Chrome',dir);add([m(...inner[k],.073),m(...inner[j],.073),m(...inner[j],.047),m(...inner[k],.047)],'exhaust',dir);}poly(m,inner,'black',.049,1,dir);}else{poly(m,ring,'c43Chrome',.066,1,dir);poly(m,inset(ring,.79),'exhaust',.076,1,dir);poly(m,inset(ring,.56),'black',.081,1,dir);}}
   poly(m,[[.615,.437],[.887,.447],[.915,.472],[.634,.466]],'reflector',.021,1,dir);
   poly(m,[[.945,.469],[.982,.491],[.977,.617],[.953,.591]],'c43Black',.018,1,dir);
  }
 },'rear');
 group('c43-trunk-and-plates',()=>{
  for(const s of [-1,1])strip(rm,[[s*.60,.820],[s*.59,.742],[s*.71,.655],[s*.64,.615],[s*.36,.582]],.0045,'c43Seam',.017,[0,0,-1]);
  for(const front of [true,false]){const m=front?fm:rm,dir=[0,0,front?1:-1],y=front?.455:.667;
   poly(m,[[-.285,y-.065],[.285,y-.065],[.285,y+.065],[-.285,y+.065]],'plateFrame',.055,1,dir);
   poly(m,[[-.260,y-.052],[.260,y-.052],[.260,y+.052],[-.260,y+.052]],'plate',.067,1,dir);}
  // Narrow chrome trim above the rear plate, plus dark trunk release slot.
  strip(rm,[[-.32,.746],[.32,.746]],.012,'c43Chrome',.024,[0,0,-1]);
 });
 group('c43-door-details-and-mirrors',()=>{
  for(const s of [-1,1]){
   const m=(t,y,o)=>side(s,t,y,o),dir=[s,0,0];
   for(const p of [[[.245,.899],[.251,.822],[.288,.570],[.296,.301],[.314,.278],[.490,.274],[.49,.866]],[[.49,.866],[.49,.274],[.679,.276],[.712,.300],[.728,.484],[.744,.681],[.738,.858]]])strip(m,p,.004,'c43Seam',.016,dir);
   strip(m,[[.26,.328],[.44,.309],[.65,.316],[.73,.340]],.007,'paintHi',.021,dir);
   for(const t of [.335,.545]){const p=[[t-.029,.807],[t-.028,.834],[t+.031,.836],[t+.044,.823],[t+.028,.802]];
    poly(m,p,'c43Seam',.018,2,dir);poly(m,inset(p,.79),'paint',.031,2,dir);strip(m,[[t-.019,.828],[t+.028,.829]],.006,'c43Chrome',.041,dir);}
   if(s===-1){const p=[[.080,.826],[.142,.826],[.144,.874],[.08,.875]];strip(m,[...p,p[0]],.0035,'c43Seam',.016,dir);}
   poly(m,[[.735,.758],[.786,.764],[.788,.781],[.735,.778]],'c43Chrome',.022,1,dir);
   // Mirror pods mounted at the base of the front door, gloss black.
   const cx=s*.946,cz=.670,yy=1.020;b.box(Math.min(s*.77,cx),Math.max(s*.77,cx),.944,.983,cz-.047,cz+.042,'c43Black');
   const n=hi?18:8,ring=(z,k)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [cx+.070*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.75,yy+.054*k*Math.sin(a),z];});
   b.ringMesh([ring(cz-.083,.78),ring(cz-.043,1),ring(cz+.047,.93),ring(cz+.092,.38)],()=> 'c43Black','mirror','c43Black');
   add(ring(cz-.086,.75),'mirror',[0,0,-1]);b.box(cx-.053,cx+.053,yy-.014,yy-.005,cz+.063,cz+.074,'reverse');
  }
 });
 group('c43-cross-spoke-wheels',()=>{
  const n=ultra?72:hi?26:10;
  for(const [i,z] of axles.entries())for(const s of [-1,1]){
   const R=radii[i],cy=R+.004,wh=i?d.tireWidth:d.tireWidthRear,x=s*(i?d.trackFront:d.trackRear)/2,pt=(a,r,o)=>[x+s*o,cy+Math.cos(a)*r,z+Math.sin(a)*r],
    rings=hi?[[-wh*.5,.83],[-wh*.46,.95],[-wh*.31,1],[wh*.31,1],[wh*.46,.95],[wh*.5,.83]]:[[-wh*.5,.85],[-wh*.31,1],[wh*.31,1],[wh*.5,.85]];
   for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const [a,ra]=rings[j],[c,rc]=rings[j+1],q=k*2*PI/n,w=(k+1)*2*PI/n;add([pt(q,R*ra,a),pt(w,R*ra,a),pt(w,R*rc,c),pt(q,R*rc,c)],j===Math.floor((rings.length-1)/2)?'tread':'rubber');}
   const disc=(r,o,m)=>add(Array.from({length:n},(_,j)=>pt(j*2*PI/n,r,o)),m,[s,0,0]);
   disc(.274,-wh*.51,'rubber');disc(.274,wh*.51,'rubber');disc(.258,wh*.528,'rimDark');disc(.245,wh*.542,'black');disc(.204,wh*.551,'brakeDisc');
   // Ten split/machined slender spoke ends, black pockets and silvery faces.
   for(let k=0;k<5;k++){const a=2*PI*k/5,p=(r,t,o=wh*.56)=>pt(a+t,r,o);
    for(const h of [-1,1]){
     add([p(.065,h*.13),p(.138,h*.16),p(.25,h*.30),p(.253,h*.19),p(.138,h*.045),p(.067,h*.04)],'rimDark',[s,0,0]);
     add([p(.068,h*.132,wh*.572),p(.136,h*.167,wh*.572),p(.249,h*.29,wh*.572),p(.251,h*.23,wh*.572),p(.137,h*.09,wh*.572),p(.070,h*.077,wh*.572)],'rim',[s,0,0]);
     add([p(.082,h*.08,wh*.573),p(.183,h*.02,wh*.573),p(.251,-h*.13,wh*.573),p(.249,-h*.09,wh*.573),p(.187,h*.063,wh*.573)],'rim',[s,0,0]);
    }
   }
   for(let k=0;k<n;k++){const a=k*2*PI/n,c=(k+1)*2*PI/n;add([pt(a,.258,wh*.57),pt(c,.258,wh*.57),pt(c,.246,wh*.57),pt(a,.246,wh*.57)],'rim',[s,0,0]);}
   disc(.062,wh*.592,'rim');disc(.035,wh*.607,'rimDark');
  }
 });
 return {faces:b.faces,precision:'MERCEDES C-CLASS',construction:d.construction,axles,bt:.87,R,plateFront:.455,plateRear:.667,badgeFront:.604,badgeRear:.842};
}
