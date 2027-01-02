const roadCenter=()=>0;
import {designFor,vehicleMeshKey} from './model-designs.mjs';
import {modelFascia} from './model-fascia.mjs';
import {precisionVehicleMesh} from './precision-vehicle.mjs';
import {carryMesh} from './carry-mesh.mjs';
import {deltaMesh} from './daihatsu-delta-mesh.mjs';
import {swiftMesh} from './swift-mesh.mjs';
import {crvMesh} from './crv-mesh.mjs';
import {model3Mesh} from './model3-mesh.mjs';
import {model3ReviewV2} from './model3-review-v2.mjs';
import {c43Mesh} from './c43-mesh.mjs';
import {c43ReviewV2} from './c43-review-v2.mjs';
import {c43ReviewV3} from './c43-review-v3.mjs';
import {c43ReviewV4} from './c43-review-v4.mjs';
import {truckReviewV2} from './truck-review-v2.mjs';
import {bmw3ReviewR1} from './bmw3-review-r1.mjs';
import {deliveryReviewV2} from './delivery-review-v2.mjs';
import {townAceVanReviewR1} from './town-ace-van-review-r1.mjs';
import {mazda3ReviewR2} from './mazda3-review-r2.mjs';
import {highwayPoliceBmw5R1} from './highway-police-bmw5-r1.mjs';
import {highwayEngineeringTmaR1} from './highway-engineering-tma-r1.mjs';
import {corollaCrossMesh} from './corolla-cross-mesh.mjs';
import {coachMesh} from './coach-mesh.mjs';
import {coachReviewV2} from './coach-review-v2.mjs';
import {m1a2tReviewV2} from './m1a2t-review-v2.mjs';
import {mgHsMesh} from './mg-hs-mesh.mjs';
import {assignSurfaceNormals} from './vehicle-surface.mjs';
import {rasterVehicle,drawRaster} from './vehicle-raster.mjs';
// Original, cached, multi-LOD detailed 3D vehicle meshes. All dimensions and geometry are game approximations.
const P=Math.PI,cache=new Map();let ultraCache=null;const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const PROFILES={
 sedan:{back:.17,roofBack:.34,roofFront:.57,fore:.77,belt:.56,roofWidth:.74,hood:.91,wheel:.23},
 swift:{back:.035,roofBack:.14,roofFront:.62,fore:.82,belt:.57,roofWidth:.82,hood:.84,wheel:.223},
 hatch:{back:.045,roofBack:.15,roofFront:.59,fore:.76,belt:.57,roofWidth:.79,hood:.88,wheel:.218},
 suv:{back:.05,roofBack:.15,roofFront:.57,fore:.77,belt:.60,roofWidth:.83,hood:.93,wheel:.24},
 wagon:{back:.045,roofBack:.15,roofFront:.58,fore:.77,belt:.57,roofWidth:.80,hood:.92,wheel:.22},
 van:{back:.026,roofBack:.08,roofFront:.68,fore:.85,belt:.59,roofWidth:.87,hood:.87,wheel:.21},
 coupe:{back:.20,roofBack:.39,roofFront:.55,fore:.71,belt:.56,roofWidth:.72,hood:.89,wheel:.27},
 taxi:{back:.17,roofBack:.34,roofFront:.57,fore:.77,belt:.56,roofWidth:.74,hood:.91,wheel:.23},
 pickup:{back:.43,roofBack:.46,roofFront:.68,fore:.84,belt:.59,roofWidth:.83,hood:.95,wheel:.245}
};
function normal(v){const [a,b,c]=v;const x=b.map((n,i)=>n-a[i]),y=c.map((n,i)=>n-a[i]);return [x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];}
function builder(){
 let faces=[];
 const add=(v,mat='paint',two=false)=>{const n=normal(v),mag=Math.hypot(...n);if(mag<.000001)return;faces.push({v,mat,n:n.map(x=>x/mag),two});};
 const box=(x1,x2,y1,y2,z1,z2,mat,top=mat)=>{
   const a=[x1,y1,z1],b=[x2,y1,z1],c=[x2,y2,z1],d=[x1,y2,z1],e=[x1,y1,z2],f=[x2,y1,z2],g=[x2,y2,z2],h=[x1,y2,z2];
   add([d,c,b,a],mat);add([e,f,g,h],mat);add([a,e,h,d],mat);add([b,c,g,f],mat);add([d,h,g,c],top);add([a,b,f,e],mat);
 };
 const ringMesh=(rings,matFn,capNear='paint',capFar='paint')=>{
   const n=rings[0].length;for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)add([rings[j][i],rings[j][(i+1)%n],rings[j+1][(i+1)%n],rings[j+1][i]],matFn(j,i));
   if(capNear)add([...rings[0]].reverse(),capNear);if(capFar)add(rings.at(-1),capFar);
 };
 return {faces,add,box,ringMesh};
}
function wheel(b,x,z,R,w,side,detail,trim,spokeCount){
 const n=detail==='ultra'?64:detail?32:10,cy=R+.025;
 const rings=[],positions=[[-.68,.87],[-.5,1],[.48,1],[.66,.88]];
 for(const [offset,k] of positions){const a=[];for(let j=0;j<n;j++){const t=j*2*P/n;a.push([x+side*offset*w,cy+Math.cos(t)*R*k,z+Math.sin(t)*R*k]);}rings.push(a);}
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++)b.add([rings[k][j],rings[k][(j+1)%n],rings[k+1][(j+1)%n],rings[k+1][j]],k===1?'tread':'rubber',true);
 if(detail)for(let j=0;j<n;j++){const a=j*2*P/n,rad=R*1.003,pt=(off,t)=>[x+side*off*w,cy+Math.cos(t)*rad,z+Math.sin(t)*rad];b.add([pt(-.43,a),pt(.43,a+.025),pt(.43,a+.053),pt(-.43,a+.029)],'treadGroove',true);}
 const outer=x+side*w*.68,disc=(radius,offset,mat)=>{const vs=[];for(let j=0;j<n;j++){const t=j*2*P/n;vs.push([outer+side*offset,cy+Math.cos(t)*R*radius,z+Math.sin(t)*R*radius]);}b.add(vs,mat,true);};
 disc(.88,.002,'rubber');disc(.63,.005,'rimDark');disc(.57,.008,'brakeDisc');
 if(detail){
  const spokes=spokeCount||[5,6,7,10,5,6][trim%6];for(let j=0;j<spokes;j++){const t=j*2*P/spokes,pt=(rad,a)=>[outer+side*.015,cy+Math.cos(a)*R*rad,z+Math.sin(a)*R*rad];b.add([pt(.15,t-.22),pt(.58,t-.075),pt(.59,t+.075),pt(.15,t+.22)],trim===4?'rimDark':'rim',true);}
  if(spokeCount){for(let i=0;i<n;i++){const a=i*2*P/n,c=(i+1)*2*P/n,pt=(r,t)=>[outer+side*.018,cy+Math.cos(t)*R*r,z+Math.sin(t)*R*r];b.add([pt(.65,a),pt(.65,c),pt(.59,c),pt(.59,a)],'rim',true);}}disc(.17,.024,'rim');disc(.09,.026,'rimDark');for(let j=0;j<5;j++){const t=j*2*P/5;const pt=(a,rad)=>[outer+side*.028,cy+Math.cos(a)*R*rad,z+Math.sin(a)*R*rad];b.add([pt(t-.14,.12),pt(t,.16),pt(t+.14,.12)],'chrome',true);}
 }else disc(.45,.01,'rim');
}
// Smooth subdivision of the paint/body shell without copying any branded model.
// Catmull-Rom interpolation preserves original sample points and introduces additional curved facets.
function subdivideBody(rings){
 const n=rings[0].length,curve=(p0,p1,p2,p3,t)=>p1.map((v,k)=>.5*((2*v)+(-p0[k]+p2[k])*t+(2*p0[k]-5*v+4*p2[k]-p3[k])*t*t+(-p0[k]+3*v-3*p2[k]+p3[k])*t*t*t));
 const expanded=rings.map(r=>r.flatMap((p,i)=>[p,curve(r[(i+n-1)%n],p,r[(i+1)%n],r[(i+2)%n],.5)]));
 const out=[];
 for(let j=0;j<expanded.length-1;j++){
  const row=expanded[j],next=expanded[j+1],prev=expanded[Math.max(0,j-1)],last=expanded[Math.min(expanded.length-1,j+2)];
  out.push(row,row.map((p,i)=>{const q=curve(prev[i],p,next[i],last[i],.5);q[2]=(p[2]+next[i][2])*.5;q[0]=clamp(q[0],Math.min(p[0],next[i][0])-.035,Math.max(p[0],next[i][0])+.035);q[1]=clamp(q[1],Math.min(p[1],next[i][1])-.035,Math.max(p[1],next[i][1])+.035);return q;}));
 }
 out.push(expanded.at(-1));return out;
}
function carMesh(v,detail){
 const b=builder(),B=v.width/2,H=v.height,L=v.length,design=designFor(v),profile=design?.profile||v.profile||'sedan',original=PROFILES[profile]||PROFILES.sedan,trim=v.trim||0,
 cfg={...original,...(design?.shape||{})},z=t=>(t-.5)*L,bt=H*cfg.belt,R=clamp(H*cfg.wheel,.26,.45),w=.19+(v.width-1.75)*.2,
 wheelbase=design?.wheelbase||L*.58,axleCenter=profile==='pickup'?.51:profile==='van'?.50:profile==='coupe'?.49:.50,wheels=[axleCenter-wheelbase/L/2,axleCenter+wheelbase/L/2];
 const rugged=['rugged','boxy'].includes(design?.style),creased=['creased','muscle'].includes(design?.style);
 const shape=(t,k,yScale)=>{const wheelLift=Math.max(...wheels.map(wt=>Math.sqrt(Math.max(0,(R+.045)**2-(z(t)-z(wt))**2))));const arch=wheelLift>0?R+.045+wheelLift:.15;const bottom=Math.max(.13,arch);const y=bt*yScale,base=Math.min(y-.07,bottom),sx=B*k;
 return [[-sx*.66,rugged?.23:.16,z(t)],[sx*.66,rugged?.23:.16,z(t)],[sx*.91,Math.max(.22,base-.09),z(t)],[sx*.99,Math.max(.29,base),z(t)],[sx,y-.15,z(t)],[sx*(creased?.985:.95),y-.075,z(t)],[sx*(rugged?.92:.85),y-.025,z(t)],[sx*.55,y+.012,z(t)],[0,y+.025,z(t)],[-sx*.55,y+.012,z(t)],[-sx*(rugged?.92:.85),y-.025,z(t)],[-sx*(creased?.985:.95),y-.075,z(t)],[-sx,y-.15,z(t)],[-sx*.99,Math.max(.29,base),z(t)],[-sx*.91,Math.max(.22,base-.09),z(t)]];};
 const ts=new Map([[0,[rugged?.93:.85,.87]],[.018,[rugged?.985:.94,.955]],[.05,[.985,1]],[.085,[1,1]],[.17,[1,1]],[.35,[1,1]],[.55,[1,1]],[.72,[1,1]],[.88,[1,cfg.hood]],[.94,[.98,cfg.hood*.985]],[.98,[.92,cfg.hood*.94]],[1,[rugged?.93:.83,cfg.hood*.88]]]);
 if(detail)for(const wt of wheels)for(const d of [-1,-.75,-.45,0,.45,.75,1]){const t=wt+d*(R+.06)/L;if(t>0&&t<1&&!ts.has(t))ts.set(t,[1, t>.83?cfg.hood:1]);}
 let rings=[...ts.entries()].sort((a,b)=>a[0]-b[0]).map(([t,[w,y]])=>shape(t,w,y));
 if(detail&&!rugged)rings=subdivideBody(rings);
 b.ringMesh(rings,(j,i)=>{i=detail&&!rugged?Math.floor(i/2):i;return i===0?'underbody':i===1||i===13?'paintDark':i===7||i===8?'paintHi':'paint';},'paint','paint');
 for(const side of[-1,1])for(const wt of wheels)wheel(b,side*(B-w*.51),z(wt),R,w,side,detail,trim);
 // Curved glazed cabin with sloped windscreens, rounded roof, distinct silhouette per profile.
 const A=cfg.back,rb=cfg.roofBack,rf=cfg.roofFront,F=cfg.fore,rw=B*cfg.roofWidth;
 const cabinRing=(t,h,wide=1)=>{const roof=bt+(H-bt)*h,bb=B*.895*wide,top=rw*wide;
  return [[-bb,bt+.031,z(t)],[bb,bt+.031,z(t)],[bb*.985,bt+.052,z(t)],[top*1.04,roof-.04,z(t)],[top*.85,roof-.006,z(t)],[top*.45,roof+.014,z(t)],[0,roof+.022,z(t)],[-top*.45,roof+.014,z(t)],[-top*.85,roof-.006,z(t)],[-top*1.04,roof-.04,z(t)],[-bb*.985,bt+.052,z(t)]];
 };
 const cts=[[A,.14,.88],[A+(rb-A)*.28,.45,.95],[rb,.97,1],[rb+.038,1,1],[rf-.038,1,1],[rf,.97,1],[rf+(F-rf)*.70,.36,.96],[F,.14,.88]];
 const cabin=cts.map(t=>cabinRing(...t));
 b.ringMesh(cabin,(j,i)=>{
  const glassEnds=j<2||j>4,roof=i>=3&&i<=8,side=i===2||i===9;
  if(i===0)return 'black';if(i===1||i===10)return 'chromeDark';
  if(roof&&glassEnds)return 'glass';if(side)return 'glass';
  return design?.style==='floatingRoof'&&roof&&j>=2&&j<=4?'paintDark':design?.style==='roadster'&&roof&&j>=2&&j<=4?'black':trim===4&&roof&&j>=2&&j<=4?'glassRoof':'paint';
 },'glass','glass');
 // Side window frames, B/C pillars and door shut lines.
 if(detail)for(const side of [-1,1]){
  const lower=side*B*.898,upper=side*rw*1.045;
  for(const t of [rb+.035,(rb+rf)*.5,rf-.025]){
   const width=.012+(profile==='van'?.007:0);
   b.add([[lower,bt+.042,z(t-width)],[lower,bt+.042,z(t+width)],[upper,H-.055,z(t+width)],[upper,H-.055,z(t-width)]],'pillar',true);
  }
  for(const t of profile==='coupe'?[(rb+rf)*.55]:[rb+(rf-rb)*.28,rb+(rf-rb)*.83]){
   b.add([[side*B*1.004,.31,z(t)-.009],[side*B*1.004,bt-.10,z(t)-.009],[side*B*1.004,bt-.10,z(t)+.009],[side*B*1.004,.31,z(t)+.009]],'seam',true);
   b.box(side<0?-B-.012:B-.010,side<0?-B+.010:B+.012,bt-.17,bt-.133,z(t)-.09,z(t)+.045,trim===4?'paintDark':'chromeDark');
  }
  const mir=z(F-.07);b.box(side<0?-B-.135:B-.013,side<0?-B+.013:B+.135,bt+.03,bt+.115,mir-.11,mir+.09,'paintDark','paintHi');
  b.box(side<0?-B-.13:B+.02,side<0?-B-.02:B+.13,bt+.047,bt+.102,mir-.119,mir-.111,'mirror');
  b.add([[side*B*.97,bt-.235,z(.085)],[side*B*1.006,bt-.235,z(.92)],[side*B*1.006,bt-.20,z(.92)],[side*B*.97,bt-.20,z(.085)]],'paintHi',true);
 }
 if(detail){
  for(const side of [-1,1]){
   const xx=side*B*.976;
   b.add([[xx,bt-.20,z(.07)],[xx,bt-.20,z(.93)],[xx,bt-.19,z(.93)],[xx,bt-.19,z(.07)]],'paintHi',true);
   b.add([[xx,bt-.40,z(.08)],[xx,bt-.40,z(.91)],[xx,bt-.378,z(.91)],[xx,bt-.378,z(.08)]],'paintDark',true);
   b.add([[side*B*1.001,bt-.15,z(.89)],[side*B*1.001,bt-.15,z(.925)],[side*B*1.001,bt-.11,z(.925)],[side*B*1.001,bt-.11,z(.89)]],'reflector',true);
  }
 }
 // Model-specific pressed metal character lines and separate lower sill.
 if(detail&&design)for(const side of [-1,1]){
  const x=side*B*.997,a=z(.12),c=z(.86),y=bt-(creased?.17:.22);
  b.add([[x,y+(rugged?.075:0),a],[x,y-.03,c],[x,y-.014,c],[x,y+.019+(rugged?.075:0),a]],creased?'paintDark':'paintHi',true);
  if(!rugged)b.add([[side*B*.94,.23,z(.31)],[side*B*.94,.23,z(.68)],[side*B*.99,.29,z(.68)],[side*B*.99,.29,z(.31)]],'paintDark',true);
  // Cut lines trace the bonnet instead of using a flat generic front panel.
  const f1=cfg.fore+.035,f2=.94;
  const hx=side*B*(design.style==='muscle'?.54:.63);
  b.add([[hx,bt*cfg.hood-.016,z(f1)],[hx*.77,bt*cfg.hood-.012,z(f2)],[hx*.77+side*.012,bt*cfg.hood-.012,z(f2)],[hx+side*.012,bt*cfg.hood-.016,z(f1)]],'seam',true);
 }
 // Roof accessories communicate different kinds of vehicle.
 if(['suv','wagon'].includes(profile)&&detail&&design?.grille!=='closed'&&design?.style!=='fastback'){for(const side of[-1,1]){b.box(side*rw*.71-.022,side*rw*.71+.022,H+.005,H+.059,z(rb+.02),z(rf-.02),'rail','chrome');}}
 if(v.profile==='taxi'){b.box(-.24,.24,H+.006,H+.13,z(.44),z(.57),'taxiSign','taxiTop');}
 if(profile==='pickup')b.box(-B*.65,B*.65,bt+.025,bt+.037,z(.065),z(.39),'bed');
 // Distinct wheelarch surrounds and lower cladding; these follow actual wheel positions.
 if(rugged)for(const side of [-1,1])for(const wt of wheels){
  const x=side*B*1.003;
  for(let k=0;k<12;k++){const a=k*P/12,a1=(k+1)*P/12,pt=(angle,r)=>[x,R+.025+Math.sin(angle)*r,z(wt)+Math.cos(angle)*r];b.add([pt(a,R+.035),pt(a1,R+.035),pt(a1,R+.092),pt(a,R+.092)],'bumper',true);}
 }
 if(design?.style==='scoop'&&detail){b.box(-B*.24,B*.24,bt*.99,bt*1.055,z(.83),z(.89),'paintDark','grille');}
 if(design){for(const front of [false,true])modelFascia(b,design,front,B,L,bt*(front?cfg.hood*.88:.87),detail);return {faces:b.faces,bt,R,plateFront:bt*cfg.hood*.88*.40,plateRear:bt*.87*.60};}
 // Fascia components laid slightly outside each endcap, not flat textures on the 3D silhouette.
 for(const side of [-1,1]){
   const end=side*L*.5,front=side===1,faceZ=end+side*.016,capW=B*.80,capY=bt*(front?cfg.hood*.88:.87),low=.25;
   const decal=(pts,material,offset=0)=>b.add(pts.map(([x,y])=>[x,y,faceZ+side*offset]),material,true);
   if(detail){
    // Subtle pressed-panel gap, textured lower valance, inset parking sensors and brightwork.
    const y=capY*.67,ww=capW*.93;
    decal([[-ww,y-.009],[ww,y-.009],[ww,y+.006],[-ww,y+.006]],'panelGap',.007);
    decal([[-ww*.8,low+.025],[ww*.8,low+.025],[ww*.92,low+.071],[-ww*.92,low+.071]],'diffuser',.019);
    for(const x of [-capW*.68,-capW*.3,capW*.3,capW*.68]){
      const pts=Array.from({length:8},(_,i)=>[x+.015*Math.cos(i*P/4),low+.145+.015*Math.sin(i*P/4)]);
      decal(pts,'sensor',.024);
    }
    if(!front){
      decal([[-capW*.91,capY*.52],[capW*.91,capY*.52],[capW*.91,capY*.532],[-capW*.91,capY*.532]],'paintDark',.011);
      if(trim!==4)for(const x of [-capW*.57,capW*.57]){
       const pts=Array.from({length:12},(_,i)=>[x+.072*Math.cos(i*P/6),low+.022+.033*Math.sin(i*P/6)]);
       decal(pts,'chromeDark',.025);decal(pts.map(([xx,yy])=>[x+(xx-x)*.69,low+.022+(yy-low-.022)*.63]),'exhaust',.031);
      }
    }
   }
   // Rounded bumper insert.
   decal([[-capW*.88,low+.015],[capW*.88,low+.015],[capW*.95,low+.13],[-capW*.95,low+.13]],'bumper',.008);
   if(front&&trim!==4){const gw=capW*(trim===1?.53:trim===3?.67:.71);decal([[-gw,capY*.52],[gw,capY*.52],[gw*.89,capY*.83],[-gw*.89,capY*.83]],'grille',.008);
    if(detail)for(let k=0;k<4;k++){const yy=capY*(.54+k*.069);decal([[-gw*.91,yy],[gw*.91,yy],[gw*.88,yy+.012],[-gw*.88,yy+.012]],trim===2?'chrome':'grilleSlat',.012);}
   }else if(front)decal([[-capW*.58,capY*.40],[capW*.58,capY*.40],[capW*.65,capY*.50],[-capW*.65,capY*.50]],'grille',.009);
   for(const lr of[-1,1]){
    const x=lr*capW*.70,hw=capW*(trim===3?.26:trim===4?.34:.32),lo=capY*.68,hi=capY*.96,mid=lo+(hi-lo)*.58;
    decal([[x-hw,lo],[x+hw,lo],[x+hw,hi-.025],[x-hw,hi]],'lampHousing',.014);
    if(trim===3&&!front){ // rounded separated lens pair
      for(let k=0;k<2;k++){const xx=x+(k-.5)*hw*.86,pts=[];for(let i=0;i<12;i++){const a=i*2*P/12;pts.push([xx+Math.cos(a)*hw*.48,(lo+hi)/2+Math.sin(a)*(hi-lo)*.42]);}decal(pts,'tail',.018);}
    }else{
      const lens=front?'head':'tail';decal([[x-hw*.92,lo+.018],[x+hw*.92,lo+.018],[x+hw*.86,hi-.025],[x-hw*.86,hi-.006]],lens,.018);
      if(detail){decal([[x-hw*.83,mid],[x+hw*.83,mid],[x+hw*.83,mid+.014],[x-hw*.83,mid+.014]],front?'ledWhite':'ledRed',.022);
       for(let k=0;k<5;k++){const q=x-hw*.69+k*hw*.33;decal([[q,lo+.025],[q+.012,lo+.025],[q+.009,mid-.012],[q-.004,mid-.012]],front?'lensSilver':'lensRib',.023);}
       decal([[x-hw*.81,hi-.036],[x+hw*.79,hi-.045],[x+hw*.79,hi-.035],[x-hw*.81,hi-.026]],'lensSilver',.024);
       if(trim===1||trim===2){const edge=x+lr*hw*.74;decal([[edge-.018,lo+.02],[edge+.018,lo+.02],[edge+.018,hi-.012],[edge-.018,hi-.012]],front?'ledWhite':'ledRed',.024);}
      }
    }
    if(detail&&!front&&trim!==3){
      const bx=lr*B,lo2=lo+.01,hi2=hi-.03;
      b.add([[bx*.85,lo2,end-.008],[bx*.963,lo2+.022,end+.061*L],[bx*.963,hi2+.018,end+.061*L],[bx*.85,hi2,end-.008]],'tail',true);
      b.add([[bx*.858,mid,end-.011],[bx*.967,mid+.01,end+.059*L],[bx*.967,mid+.024,end+.059*L],[bx*.858,mid+.014,end-.011]],'ledRed',true);
    }
    if(!front){decal([[x-hw*.45,lo+.022],[x+hw*.45,lo+.022],[x+hw*.45,lo+.051],[x-hw*.45,lo+.051]],'reverse',.026);if(detail)decal([[x-hw*.75,lo-.047],[x+hw*.75,lo-.047],[x+hw*.75,lo-.018],[x-hw*.75,lo-.018]],'reflector',.014);}
   }
   if(profile==='swift'){
    for(const lr of [-1,1]){
     if(front){const xx=lr*capW*.73;decal([[xx-.13,capY*.93],[xx+.13,capY*.96],[xx+.16,capY*.83],[xx-.13,capY*.86]],'head',.035);}
     else{const xx=lr*capW*.79;decal([[xx-.070,capY*.70],[xx+.072,capY*.70],[xx+.085,capY+.025],[xx-.085,capY+.025]],'tail',.035);
      decal([[xx-.027,capY*.75],[xx+.027,capY*.75],[xx+.027,capY-.015],[xx-.027,capY-.015]],'ledRed',.039);}
    }
   }
   if(trim===4||trim===5)decal([[-capW*.50,capY*.82],[capW*.50,capY*.82],[capW*.50,capY*.85],[-capW*.50,capY*.85]],front?'ledWhite':'ledRed',.030);
   const plateY=front?capY*.40:capY*.60;
   decal([[-.275,plateY-.055],[.275,plateY-.055],[.275,plateY+.085],[-.275,plateY+.085]],'plateFrame',.04);
   decal([[-.258,plateY-.042],[.258,plateY-.042],[.258,plateY+.072],[-.258,plateY+.072]],'plate',.045);
   if(detail&&!front){for(const x of [-.29,.29])decal([[x-.015,plateY+.085],[x+.015,plateY+.085],[x+.015,plateY+.105],[x-.015,plateY+.105]],'chrome',.045);}
 }
 return {faces:b.faces,bt,R};
}
function commercialMesh(v,detail){
 const b=builder(),design=designFor(v),B=v.width/2,H=v.height,L=v.length,r=-L/2,f=L/2,coach=v.kind==='bus',delivery=v.profile==='delivery',trim=v.trim||0,R=coach?.48:delivery?.41:.51;
 const box=(...args)=>b.box(...args);
 const shape=(z,w,h,lo=.53)=>{const x=B*w;return [[-x*.87,lo,z],[x*.87,lo,z],[x,lo+.16,z],[x,h-.18,z],[x*.94,h-.05,z],[x*.75,h,z],[-x*.75,h,z],[-x*.94,h-.05,z],[-x,h-.18,z],[-x,lo+.16,z]]};
 if(coach){
  const curve=design?.style==='coachCurve',slope=design?.style==='coachSlope',rings=[shape(r,curve?.86:.94,H-(curve?.17:.06)),shape(r+.23,1,H),shape(r+1.05,1,H),shape(f-1.05,1,H),shape(f-.23,1,H),shape(f,curve?.87:slope?.91:.96,H-(curve?.20:slope?.14:.045))];
  b.ringMesh(rings,(j,i)=>i===4||i===5||i===6?'paintHi':i===0?'underbody':'paint','paint','paint');
  for(const side of[-1,1]){
   const x=side*(B+.009);
   b.add([[x,H*.45,r+.48],[x,H*.45,f-.48],[x,H*.87,f-.48],[x,H*.87,r+.48]],'glass',true);
   // Original sky-blue and navy scenic sweep inspired by Kamalan highway coaches.
   b.add([[x,.55,r+.22],[x,.55,f-.22],[x,1.03,f-.22],[x,1.03,r+.22]],'coachBlue',true);
   b.add([[x,1.03,r+.22],[x,1.03,f-.22],[x,1.35,f-.22],[x,1.12,r+2.3],[x,1.37,r+.22]],'coachSky',true);
   b.add([[x+side*.006,.69,r+.28],[x+side*.006,1.18,r+3.1],[x+side*.006,1.40,r+4.5],[x+side*.006,.92,r+4.1],[x+side*.006,.56,r+2.25]],'coachDeep',true);
   b.add([[x+side*.008,1.07,r+3.0],[x+side*.008,1.31,r+4.05],[x+side*.008,1.42,r+5.3],[x+side*.008,1.29,r+4.3]],'coachWhite',true);
   if(detail){for(let z=r+1.3;z<f-.6;z+=1.4){b.add([[x,H*.45,z],[x,H*.45,z+.055],[x,H*.87,z+.055],[x,H*.87,z]],'pillar',true);b.add([[x,.68,z],[x,1.18,z],[x,1.18,z+.021],[x,.68,z+.021]],'seam',true);}
    for(let k=0;k<8;k++)b.add([[x,.58+k*.068,r+.55],[x,.58+k*.068,r+1.68],[x,.60+k*.068,r+1.68],[x,.60+k*.068,r+.55]],'grille',true);
   }
  }
 }else{
  const cabDepth=design?.style==='minicab'?1.30:design?.style==='narrowcab'?1.68:delivery?1.83:2.12;const boxEnd=f-cabDepth;
  b.ringMesh([shape(r,.94,H-.08,.72),shape(r+.15,1,H,.72),shape(boxEnd,1,H,.72)],(j,i)=>i===4||i===5||i===6?'paintHi':'cargo','cargo','cargo');
  const cabH=H*(design?.style==='minicab'?.84:design?.style==='narrowcab'?.91:delivery?.88:.91);
  b.ringMesh([shape(boxEnd-.03,.86,cabH,.38),shape(boxEnd+.24,.96,cabH,.38),shape(f-.24,.98,cabH,.38),shape(f,.91,cabH-.09,.38)],(j,i)=>i===4||i===5||i===6?'paintHi':'paint','paint','paint');
  if(detail)for(const side of [-1,1]){
    const x=side*(B+.009);for(let z=r+.35;z<boxEnd-.2;z+=.48)b.add([[x,.79,z],[x,H-.10,z],[x,H-.10,z+.022],[x,.79,z+.022]],'cargoLine',true);
    b.add([[x,cabH*.53,boxEnd+.35],[x,cabH*.53,f-.25],[x,cabH*.90,f-.25],[x,cabH*.90,boxEnd+.35]],'glass',true);
    box(side<0?-B-.19:B-.02,side<0?-B+.02:B+.19,cabH*.52,cabH*.69,f-.34,f-.20,'paintDark');
  }
 }
 for(const side of [-1,1])for(const t of coach?[.18,.78,.86]:delivery?[.20,.79]:[.16,.24,.80])wheel(b,side*(B-.13),r+t*L,R,.25,side,detail,trim);
 for(const side of[-1,1]){
  const end=side*L/2,front=side===1,z=end+side*.02,rect=(x1,x2,y1,y2,mat,offset=0)=>b.add([[x1,y1,z+side*offset],[x2,y1,z+side*offset],[x2,y2,z+side*offset],[x1,y2,z+side*offset]],mat,true);
  if(coach||front){const hh=coach?H:H*(delivery?.83:.87);rect(-B*.78,B*.78,hh*(front?.43:.55),hh*.88,'glass',.01);rect(-B*.75,B*.75,hh*.83,hh*.86,'glassReflect',.014);if(front){rect(-B*.76,B*.76,hh*.44,hh*.47,'pillar',.015);rect(-B*.55,B*.55,hh*.35,hh*.405,'grille',.017);}}
  else{for(const x of [-B*.85,-.025,B*.82])rect(x,x+.035,.76,H-.15,'chromeDark',.007);}
  rect(-B*.84,B*.84,.42,.56,'bumper',.015);rect(-.30,.30,.61,.78,'plate',.030);
  if(coach){rect(-B*.85,B*.85,.71,1.37,'coachBlue',.019);rect(-B*.85,B*.85,1.38,1.49,'coachSky',.021);rect(-B*.85,B*.85,.66,.75,'coachDeep',.022);}
  if(detail){
   rect(-B*.84,B*.84,.59,.606,'panelGap',.024);
   rect(-B*.83,B*.83,1.51,1.528,'chromeDark',.022);
   for(const x of [-B*.69,B*.65])rect(x,x+.035,.58,.76,'chromeDark',.036);
  }
  if(!design&&detail)for(let k=0;k<7;k++)rect(-B*.6,B*.6,(coach?1.30:.95)+k*.04,(coach?1.315:.965)+k*.04,'grille',.020);
  if(!design)for(const s of[-1,1]){const x=s*B*.75;rect(x-.18,x+.18,.82,1.11,'lampHousing',.023);rect(x-.15,x+.15,.86,1.06,front?'head':'tail',.029);rect(x-.12,x+.12,.90,.945,front?'ledWhite':'ledRed',.031);if(!front)rect(x-.10,x+.10,.87,.90,'reverse',.034);}
  if(design)modelFascia(b,{...design,rear:(!coach||design.rear==='pillar')?'rectangle':design.rear},front,B,L,coach?1.55:Math.min(1.40,H*.51),detail);
 }
 return {faces:b.faces,bt:coach?H*.6:.9,R,...(design?{plateFront:(coach?1.55:Math.min(1.40,H*.51))*.40,plateRear:(coach?1.55:Math.min(1.40,H*.51))*.60}:{})};
}
// M1A2T-inspired exterior, based solely on publicly visible proportions and paint.
// Game dimensions and mechanics are intentionally unchanged; not an engineering model.
function camouflagePanels(faces,detail){
 const result=[],eligible=new Set(['paint','paintHi','paintDark','armorTop','armorEdge']);
 // Low frequency organic Woodland-like shapes defined on each hull/turret's local 3D coordinates.
 const value=([x,y,z])=>Math.sin(x*2.4+z*1.15+Math.sin(y*3.8+z*.67)*1.8)+.57*Math.sin(z*2.8-x*1.7+y*2.6)+.24*Math.cos(x*5.8+z*2.1);
 const colour=a=>a>.75?'camoBlack':a<-.62?'camoBrown':'camoGreen';
 const add=(v,f,mat)=>{if(v.length<3)return;const n=normal(v),l=Math.hypot(...n);if(l<1e-7)return;result.push({...f,v,n:n.map(x=>x/l),mat});};
 // Clip patch polygons to the camouflage thresholds, creating curved-contour boundaries instead of square tiles.
 function clip(poly,threshold,above){const out=[];
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ai=above?a.s>=threshold:a.s<=threshold,bi=above?b.s>=threshold:b.s<=threshold;
   if(ai)out.push(a);if(ai!==bi){const t=(threshold-a.s)/(b.s-a.s);out.push({p:a.p.map((x,k)=>x+(b.p[k]-x)*t),s:threshold});}
  }return out;
 }
 function tile(v,f){const points=v.map(p=>({p,s:value(p)})),lo=Math.min(...points.map(q=>q.s)),hi=Math.max(...points.map(q=>q.s));
  if(!detail||hi<-.62||lo>.75||lo>=-.62&&hi<=.75){add(v,f,colour(points.reduce((a,q)=>a+q.s/points.length,0)));return;}
  add(clip(points,-.62,false).map(q=>q.p),f,'camoBrown');
  add(clip(clip(points,-.62,true),.75,false).map(q=>q.p),f,'camoGreen');
  add(clip(points,.75,true).map(q=>q.p),f,'camoBlack');
 }
 const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),step=detail?.26:.72;
 for(const f of faces){
  if(!eligible.has(f.mat)){result.push(f);continue;}
  const v=f.v;
  if(v.length===4){const nx=Math.max(1,Math.min(16,Math.ceil(Math.max(distance(v[0],v[1]),distance(v[2],v[3]))/step))),ny=Math.max(1,Math.min(16,Math.ceil(Math.max(distance(v[0],v[3]),distance(v[1],v[2]))/step))),p=(u,t)=>v[0].map((x,k)=>(x*(1-u)+v[1][k]*u)*(1-t)+(v[3][k]*(1-u)+v[2][k]*u)*t);
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)tile([p(i/nx,j/ny),p((i+1)/nx,j/ny),p((i+1)/nx,(j+1)/ny),p(i/nx,(j+1)/ny)],f);
  }else{
   const center=v.reduce((a,q)=>a.map((x,i)=>x+q[i]/v.length),[0,0,0]);
   for(let k=0;k<v.length;k++){const a=v[k],b=v[(k+1)%v.length],n=Math.max(1,Math.min(10,Math.ceil(Math.max(distance(center,a),distance(center,b),distance(a,b))/step))),p=(i,j)=>center.map((x,l)=>x+(a[l]-x)*i/n+(b[l]-x)*j/n);
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){tile([p(i,j),p(i+1,j),p(i,j+1)],f);if(i+j<n-1)tile([p(i+1,j),p(i+1,j+1),p(i,j+1)],f);}
   }
  }
 }
 return result;
}
function makeTankMesh(v,detail=true){
 const b=builder(),t=builder(),B=v.width/2,L=v.length/2,H=v.height;
 const beveled=(owner,sections,mat='paint')=>{
  const rings=sections.map(([z,w,y0,y1])=>[[-w*.78,y0,z],[w*.78,y0,z],[w,y0+.17,z],[w,y1-.14,z],[w*.78,y1,z],[-w*.78,y1,z],[-w,y1-.14,z],[-w,y0+.17,z]]);
  owner.ringMesh(rings,(j,i)=>i===4?'paintHi':i===1||i===7?'armorDark':mat,mat,mat);
 };
 const cylinderX=(owner,x1,x2,y,z,r,mat='hub',n=16)=>{
  const rings=[x1,x2].map(x=>Array.from({length:n},(_,j)=>[x,y+Math.cos(j*2*P/n)*r,z+Math.sin(j*2*P/n)*r]));
  for(let j=0;j<n;j++)owner.add([rings[0][j],rings[0][(j+1)%n],rings[1][(j+1)%n],rings[1][j]],mat,true);
  for(const ring of rings)owner.add(ring,mat,true);
 };
 const cylinderZ=(owner,z1,z2,x,y,r1,r2,mat,n=16,cap='muzzle')=>{
  const rings=[[z1,r1],[z2,r2]].map(([z,r])=>Array.from({length:n},(_,j)=>[x+Math.cos(j*2*P/n)*r,y+Math.sin(j*2*P/n)*r,z]));
  for(let j=0;j<n;j++)owner.add([rings[0][j],rings[0][(j+1)%n],rings[1][(j+1)%n],rings[1][j]],mat,true);
  if(cap)owner.add(rings[1],cap,true);
 };
 const cylinderY=(owner,x,z,y1,y2,r,mat,n=16)=>{
  const rings=[y1,y2].map(y=>Array.from({length:n},(_,j)=>[x+Math.cos(j*2*P/n)*r,y,z+Math.sin(j*2*P/n)*r]));
  for(let j=0;j<n;j++)owner.add([rings[0][j],rings[0][(j+1)%n],rings[1][(j+1)%n],rings[1][j]],mat,true);
  owner.add(rings[1],mat,true);
 };
 for(const side of [-1,1]){
  const outside=side*B,inside=side*(B-.49),lo=Math.min(outside,inside),hi=Math.max(outside,inside);
  const ends=L-.69,rad=.43,cy=.56;
  // One continuous wraparound track, with individually beveled links, rollers and hub circles.
  const path=[];
  for(let j=0;j<=10;j++){const q=Math.PI*j/10;path.push([cy+Math.sin(q)*rad,ends+Math.cos(q)*rad]);}
  for(let j=1;j<=24;j++)path.push([cy+rad,ends-j*ends*2/24]);
  for(let j=1;j<=10;j++){const q=Math.PI+Math.PI*j/10;path.push([cy+Math.sin(q)*rad,-ends+Math.cos(q)*rad]);}
  // Rebuild the capsule with a uniform perimeter to avoid discontinuity on the end turns.
  path.length=0;for(let j=0;j<=12;j++){const q=-P/2+P*j/12;path.push([cy+Math.sin(q)*rad,ends+Math.cos(q)*rad]);}
  for(let j=1;j<=26;j++)path.push([cy+rad,ends-j*ends*2/26]);
  for(let j=1;j<=12;j++){const q=P/2+P*j/12;path.push([cy+Math.sin(q)*rad,-ends+Math.cos(q)*rad]);}
  for(let j=1;j<26;j++)path.push([cy-rad,-ends+j*ends*2/26]);
  for(let j=0;j<path.length;j++){
   const [y,z]=path[j],[yn,zn]=path[(j+1)%path.length],p1=[lo,y,z],p2=[hi,y,z],p3=[hi,yn,zn],p4=[lo,yn,zn];
   b.add([p1,p2,p3,p4],j%2?'track':'trackLink',true);
   const y2=y+(y-cy)*.025,z2=z+(z>ends?.012:z<-ends?-.012:0);b.add([[lo,y2,z2],[hi,y2,z2],[hi,y2+(yn-y)*.13,z2+(zn-z)*.13],[lo,y2+(yn-y)*.13,z2+(zn-z)*.13]],'trackRidge',true);
  }
  for(let j=0;j<7;j++){const z=-ends+j*2*ends/6,r=j===0||j===6?.34:.36;
   cylinderX(b,lo+.035,hi-.035,.55,z,r,'track',14);
   cylinderX(b,outside-side*.035,outside+side*.012,.55,z,r*.75,'hub',14);
   cylinderX(b,outside+side*.014,outside+side*.03,.55,z,r*.48,'hubDark',12);
   cylinderX(b,outside+side*.031,outside+side*.052,.55,z,r*.22,'hub',10);
  }
  for(let j=0;j<7;j++){
   const z=-L+.44+j*(L*2-.88)/7,zz=z+(L*2-.88)/7-.025,lower=j<3?.86:.74;
   b.box(lo-.025,hi+.034,lower,1.28,z,zz,'paint','armorEdge');
   b.box(outside-.020,outside+.034,lower+.04,1.23,z+.032,zz-.032,'paint','armorEdge');
   for(const zz2 of [z+.08,zz-.08])b.box(outside-.025,outside+.04,1.16,1.20,zz2-.022,zz2+.022,'armorDark');
  }
 }
 beveled(b,[[-L,.83*B,.43,1.10],[-L+.34,B*.98,.42,1.38],[-L+1.0,B*.99,.43,1.42],[L-1.04,B*.99,.47,1.40],[L-.43,B*.94,.40,1.08],[L,.89*B,.39,.76]]);
 // Broad sloped glacis and full-width front bumper, shaded as distinct flat armored surfaces.
 b.add([[-B*.85,.79,L],[B*.85,.79,L],[B*.93,1.39,L-1.02],[-B*.93,1.39,L-1.02]],'paint',true);
 b.box(-B*.79,B*.79,.49,.78,L-.045,L+.035,'paint','armorEdge');
 for(const sign of [-1,1]){const x=sign*B*.64;b.box(x-.09,x+.09,.54,.74,L+.035,L+.075,'armorDark');b.box(x-.045,x+.045,.58,.70,L+.076,L+.091,'armorEdge');}

 // Rear deck panels, vents, fittings and layered armored plates.
 for(const side of [-1,1]){
  const x=side*.63;
  b.box(x-.43,x+.43,1.405,1.44,-L+.85,-1.55,'armorDark','armorEdge');
  for(let k=0;k<12;k++)b.box(x-.37,x+.37,1.444,1.47,-L+.89+k*.105,-L+.93+k*.105,'vent','armorTop');
  b.box(x-.24,x+.24,1.12,1.19,L-.83,L-.47,'armorEdge');
  b.box(x-.145,x+.145,.74,.90,-L-.035,-L+.024,'lampHousing');
  b.add([[x-.11,.79,-L-.04],[x+.11,.79,-L-.04],[x+.11,.87,-L-.04],[x-.11,.87,-L-.04]],'tail',true);
  b.add([[x-.13,.65,L+.015],[x+.13,.65,L+.015],[x+.13,.76,L+.015],[x-.13,.76,L+.015]],'head',true);
  for(let j=0;j<3;j++)b.box(x-.18,x+.18,1.38,1.435,L-1.6+j*.22,L-1.45+j*.22,'armorEdge');
 }
 cylinderY(b,0,.08,1.39,1.52,B*.76,'turretRing',24);
 // The silhouette is a broad rectangular rear bustle with an angled pair of forward cheeks.
 const outline=[[-B*.89,-1.56],[B*.89,-1.56],[B*.99,-1.17],[B*.99,.59],[B*.79,1.12],[B*.19,1.39],[-B*.19,1.39],[-B*.79,1.12],[-B*.99,.59],[-B*.99,-1.17]];
 const lower=outline.map(([x,z])=>[x,1.54,z]),ridge=outline.map(([x,z])=>[x*1.005,1.78,z+.02]),top=outline.map(([x,z])=>[x*.91,2.34,z*.88]);
 for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;t.add([lower[i],lower[j],ridge[j],ridge[i]],'paintDark',true);t.add([ridge[i],ridge[j],top[j],top[i]],'paint',true);}
 t.add(top,'paintHi',true);t.add(lower,'armorDark',true);
 // Visual facets on the angled front cheeks and prominent optical housings.
 for(const sign of [-1,1]){t.add([[sign*B*.22,1.69,1.37],[sign*B*.80,1.69,1.12],[sign*B*.71,2.28,.99],[sign*B*.25,2.28,1.23]],'paint',true);
  t.box(sign*.68-.16,sign*.68+.16,2.25,2.46,.31,.65,'armorDark','armorTop');t.box(sign*.68-.108,sign*.68+.108,2.29,2.43,.65,.683,'optic');}

 for(const side of[-1,1]){
  const x=side*.59;
  cylinderY(t,x,-.34,2.35,2.43,.32,'armorEdge',18);cylinderY(t,x,-.34,2.43,2.47,.25,'paintHi',18);
  t.box(x-.14,x+.14,2.34,2.51,.33,.57,'armorDark','armorTop');
  t.box(x-.11,x+.11,2.40,2.49,.57,.585,'optic');
  for(let k=0;k<5;k++)t.box(side*B*.72-.06,side*B*.72+.06,2.09,2.17,-.80+k*.24,-.65+k*.24,'armorEdge');
 }
 // Articulated turret basket, armored rear modules, bolts and top panel detail.
 for(const side of [-1,1]){
  const x=side*.70;
  t.box(x-.35,x+.35,1.72,2.14,-1.54,-1.27,'paintDark','armorEdge');
  for(let k=0;k<3;k++)t.box(x-.28+k*.21,x-.24+k*.21,1.77,2.09,-1.56,-1.54,'armorEdge');
  t.box(x-.18,x+.18,2.32,2.37,-.93,-.66,'armorDark','armorTop');
  b.box(x-.21,x+.21,.89,1.12,-L-.07,-L+.01,'armorDark','armorEdge');
  b.box(x-.15,x+.15,.94,1.08,-L-.08,-L-.06,'vent');
 }
 t.box(-B*.85,B*.85,1.68,1.76,-1.85,-1.45,'armorDark');
 for(let k=0;k<11;k++){const x=-B*.82+k*B*1.64/10;t.box(x-.020,x+.020,1.76,2.12,-1.88,-1.835,'armorEdge');}
 for(const y of [1.79,2.10])t.box(-B*.89,B*.89,y,y+.046,-1.88,-1.827,'armorDark','armorEdge');
 for(const sign of [-1,1]){const x=sign*B*.86;t.box(x-.023,x+.023,1.76,2.13,-1.87,-1.33,'armorEdge');}
 t.box(-.18,.18,1.80,2.13,-1.54,-1.41,'armorEdge','paintHi');

 for(let j=0;j<7;j++)b.box(-.47+j*.14,-.42+j*.14,1.02,1.12,-L+.10,-L+.31,'armorDark','armorEdge');
 // Stylized rotating barrel with segmented silhouette, no real-world weapon specifications.
 t.box(-.27,.27,1.83,2.17,1.02,1.31,'armorDark','armorEdge');
 cylinderZ(t,1.12,1.56,0,2.03,.20,.16,'barrel',16,null);
 cylinderZ(t,1.50,2.83,0,2.03,.135,.105,'barrel',20,null);
 cylinderZ(t,1.68,1.85,0,2.03,.17,.17,'barrelBand',16,null);
 cylinderZ(t,2.79,3.25,0,2.03,.115,.112,'barrel',20,'muzzle');
 // Muzzle ring, dark center and distinct top/side shading.
 cylinderZ(t,3.16,3.27,0,2.03,.137,.137,'barrelBand',20,'muzzle');
 return {faces:camouflagePanels(b.faces,detail),turret:camouflagePanels(t.faces,detail),bt:1.4,reference:'M1A2T'};
}
export function getTankMesh(v,detail=true){
 if(v.reviewRevision==='r2'||v.reviewRevision==='r3'){const key='tank-'+v.reviewRevision+':'+detail;if(!cache.has(key))cache.set(key,m1a2tReviewV2(v,detail,builder));return cache.get(key);}
 const key='tank:'+v.width+':'+v.length+':'+v.height+':'+detail;if(!cache.has(key))cache.set(key,makeTankMesh(v,detail));return cache.get(key);
}
// Impact deformation and rotation share the same projection for vehicles, wheels, lamps and badges.
export function transformVehicle(v,x,y,z){
 const L=v.length/2,B=v.width/2,H=v.height||1.5;
 const front=(v.damageFront||0)/100,rear=(v.damageRear||0)/100,side=(v.damageSide||0)/100;
 if(front&&z>L*.52){const q=(z/L-.52)/.48;z-=front*q*q*.52;y-=front*q*.12*Math.sin(x*4.1+1);}
 if(rear&&z< -L*.52){const q=(-z/L-.52)/.48;z+=rear*q*q*.53;y-=rear*q*.13*Math.cos(x*4.9);}
 if(side&&Math.abs(x)>B*.67){x-=Math.sign(x)*side*.20*Math.max(0,Math.cos(z*1.8));y+=side*.055*Math.sin(z*3);}
 if(v.burnt){y*=.68+.17*Math.abs(Math.sin(z*2.1+x*3.1));x*=.89+.06*Math.cos(z*4+x);z*=.91;y=Math.max(.07,y);}
 const roll=v.roll||0;if(roll){const cy=H*.48,xx=x*Math.cos(roll)-(y-cy)*Math.sin(roll);y=(y-cy)*Math.cos(roll)+x*Math.sin(roll)+Math.abs(Math.cos(roll))*cy+Math.abs(Math.sin(roll))*B+.035;x=xx;}
 const yaw=v.yaw||0;if(yaw){const xx=x*Math.cos(yaw)+z*Math.sin(yaw);z=z*Math.cos(yaw)-x*Math.sin(yaw);x=xx;}
 return [x,Math.max(.025,y)+(v.groundY||0)+(v.airY||0),z];
}
export function drawTankMesh(renderer,v,project,cs,front,night){
 const c=renderer.ctx,mesh=getTankMesh(v,renderer.previewVehicle||v.id===-1||Math.abs(v.s-cs)<35),angle=v.turretAngle||0,co=Math.cos(angle),si=Math.sin(angle),dir=front?-1:1,rendered=[];
 const faceList=[[mesh.faces,false],[mesh.turret,true]];
 for(const [faces,rotating] of faceList)for(const face of faces){
  const vs=face.v.map(([x,y,z])=>rotating?[x*co+z*si,y,z*co-x*si]:[x,y,z]);
  const transformed=vs.map(p=>transformVehicle(v,...p));let pts=transformed.map(([x,y,z])=>project(v.x+x,y,v.s+z));if(pts.some(p=>!p)&&project.clipWorld){const q=project.clipWorld(transformed.map(([x,y,z])=>[roadCenter(v.s+z)+v.x+x,y,v.s+z]));if(q)pts=q.points;}if(pts.some(p=>!p)||Math.abs(area(pts))<.14||!face.two&&area(pts)<0)continue;
  const n=rotating?[face.n[0]*co+face.n[2]*si,face.n[1],face.n[2]*co-face.n[0]*si]:face.n;
  rendered.push({pts,depth:transformed.reduce((a,p)=>a+(project.depth?project.depth(v.x+p[0],v.s+p[2]):p[2]*dir),0)/transformed.length,color:surface(face.mat,n,v,night,renderer.sceneInside,renderer.scenePower)});
 }
 rendered.sort((a,b)=>b.depth-a.depth);
 c.save();for(const f of rendered){c.beginPath();c.moveTo(...f.pts[0]);for(const p of f.pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=f.color;c.fill();c.strokeStyle=f.color;c.lineWidth=.65;c.lineJoin='round';c.stroke();}c.restore();
}
export function getVehicleMesh(v,detail){
 if(v.brand==='TESLA'&&v.reviewRevision==='r2'){const key='model3-review-r2:'+detail;if(!cache.has(key)){const m=model3ReviewV2(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='MERCEDES'&&v.reviewRevision==='r4'){const key='c43-review-r4:'+detail;if(!cache.has(key)){const m=c43ReviewV4(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='MERCEDES'&&v.reviewRevision==='r3'){const key='c43-review-r3:'+detail;if(!cache.has(key)){const m=c43ReviewV3(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='MERCEDES'&&v.reviewRevision==='r2'){const key='c43-review-r2:'+detail;if(!cache.has(key)){const m=c43ReviewV2(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='BMW'&&v.model==='3 SERIES'&&v.reviewRevision==='r1'){const key='bmw3-review-r1:'+detail;if(!cache.has(key)){const m=bmw3ReviewR1(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='BMW'&&v.model==='520I NHPB'){const key='highway-police-bmw5-r1:'+detail;if(!cache.has(key)){const m=highwayPoliceBmw5R1(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='HINO'&&v.model==='300 TMA'){const key='highway-engineering-tma-r1:'+detail;if(!cache.has(key)){const m=highwayEngineeringTmaR1(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.reviewRevision==='r2'&&(v.profile==='truck'||v.model==='大型貨車')){const key='truck-review-r2:'+detail;if(!cache.has(key)){const m=truckReviewV2(v,detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if((v.reviewRevision==='r2'||v.reviewRevision==='r3')&&(v.profile==='delivery'||v.model==='輕型廂式貨車')){const key='delivery-review-'+v.reviewRevision+':'+detail;if(!cache.has(key)){const m=deliveryReviewV2(v,detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='TOYOTA'&&v.model==='TOWN ACE VAN'&&v.reviewRevision==='r1'){const key='town-ace-van-review-r1:'+detail;if(!cache.has(key)){const m=townAceVanReviewR1(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.brand==='MAZDA'&&v.reviewRevision==='r2'){const key='mazda3-review-r2:'+detail;if(!cache.has(key)){const m=mazda3ReviewR2(v,designFor(v),detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 if(v.coachVariant&&v.kind==='bus'&&v.reviewRevision==='r2'){const key='coach-review-r2:'+v.coachVariant+':'+detail;if(!cache.has(key)){const m=coachReviewV2(v,v.coachVariant,detail,builder());assignSurfaceNormals(m.faces);m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);cache.set(key,m);}return cache.get(key);}
 const key=vehicleMeshKey(v,detail);
 if(detail==='ultra'&&ultraCache?.key===key)return ultraCache.mesh;
 const ultra=detail==='ultra'&&!!designFor(v)&&v.kind==='car';
 if(ultra||!cache.has(key)){const model=designFor(v),m=v.coachVariant&&v.kind==='bus'?coachMesh(v,v.coachVariant,detail,builder(),wheel):model?.construction==='c43-w206'&&v.kind==='car'?c43Mesh(v,model,detail,builder()):model?.construction==='delta-vintage-flatbed'&&v.kind==='car'?deltaMesh(v,model,detail,builder()):model?.construction==='corolla-cross-facelift'&&v.kind==='car'?corollaCrossMesh(v,model,detail,builder()):model?.construction==='model3-highland'&&v.kind==='car'?model3Mesh(v,model,detail,builder()):model?.construction==='crv-long-hood'&&v.kind==='car'?crvMesh(v,model,detail,builder()):model?.construction==='mg-hs-trophy'&&v.kind==='car'?mgHsMesh(v,model,detail,builder()):model?.construction==='swift-clamshell'&&v.kind==='car'?swiftMesh(v,model,detail,builder()):model?.flatbed&&v.kind==='car'?carryMesh(v,model,detail,builder()):model&&v.kind==='car'?precisionVehicleMesh(v,model,detail,builder(),wheel):v.kind==='bus'||v.kind==='truck'||v.truck?commercialMesh(v,detail):carMesh(v,detail);
  if(v.emergency){const b=builder(),B=v.width/2,H=v.height,L=v.length/2,police=v.emergency==='police',stripe=police?'rescueBlue':v.emergency==='ambulance'?'rescueRed':'rescueWhite';b.box(-B*.59,B*.59,H-.02,H+.055,-.21,.16,'lampHousing');b.box(-B*.61,-.035,H+.055,H+.16,-.2,.15,'rescueRed');b.box(.035,B*.61,H+.055,H+.16,-.2,.15,police?'rescueBlue':'rescueRed');for(const sign of [-1,1]){const x=sign*B;b.box(x-.015,x+.015,H*.41,H*.48,-L*.56,L*.58,stripe);const z=sign*L;b.box(-B*.66,B*.66,H*.39,H*.46,z-.022,z+.022,stripe);}m.faces.push(...b.faces);}
  if(m.precision)assignSurfaceNormals(m.faces);
  m.triangleCount=m.faces.reduce((n,f)=>n+f.v.length-2,0);
  if(ultra){ultraCache={key,mesh:m};return m;}
  cache.set(key,m);if(cache.size>250)cache.delete(cache.keys().next().value);}
 return cache.get(key);
}
export const vehicleMats={capitalBlue:[24,78,146],capitalDark:[14,46,98],kamTeal:[28,148,168],ledAmber:[246,172,42],swiftBlackRoof:[22,25,30],engOrange:[238,94,18],engWhite:[244,245,240],engRedReflect:[214,32,36],engBoardBlack:[22,25,29],engSteel:[146,154,160],engSteelDark:[56,62,68],engYellowDim:[196,144,18],engAmberStrobe:[255,194,32],engAmberStrobeB:[255,194,32],engArrow1:[255,198,34],engArrow2:[255,198,34],engArrow3:[255,198,34],nhpbRed:[204,24,34],nhpbRedDark:[148,16,24],nhpbWhite:[244,245,242],nhpbBlue:[24,86,214],nhpbRedGlow:[248,42,38],nhpbBlueGlow:[46,136,255],nhpbAmberGlow:[248,176,36],nhpbGold:[224,174,46],nhpbNavy:[24,40,82],truckGrime:[118,110,98],truckDust:[148,140,127],truckSoot:[68,66,63],truckRust:[112,78,58],cargoGrime:[154,148,137],cargoStreak:[138,134,126],tireDust:[54,51,47],c43Black:[25,29,34],c43Chrome:[177,188,191],c43Fin:[48,54,59],c43Lens:[44,51,57],c43Seam:[68,77,83],deltaSteel:[133,141,138],deltaDarkSteel:[72,80,77],deltaGasket:[42,48,46],glassDelta:[74,91,95],deltaWiper:[36,42,43],deltaPanel:[66,76,65],deltaGrille:[34,40,39],deltaLensRib:[165,173,169],deltaFarmRed:[145,54,38],deltaBed:[108,103,84],deltaMud:[88,72,52],deltaMudDark:[54,44,33],deltaDust:[128,118,96],deltaRust:[118,60,33],deltaRustDark:[76,40,25],deltaBedWorn:[80,72,54],deltaGlassDust:[96,108,101],mgRedCaliper:[196,28,34],mgGrille:[28,32,36],mgGlossBlack:[20,24,28],tankMud:[84,68,48],tankMudDark:[48,39,28],tankSoot:[24,24,25],tankScorch:[52,42,34],tankExposedSteel:[148,152,156],tankRust:[112,58,32],crossClad:[39,44,48],crossCladEdge:[53,61,65],crossLens:[40,48,56],crossGrilleEdge:[89,99,105],crossSkid:[166,176,180],crossSeam:[69,77,82],model3Aero:[29,34,39],model3Lens:[42,50,57],model3Seam:[67,74,80],model3Wheel:[74,80,87],model3WheelEdge:[104,111,117],crvGrille:[39,44,48],crvLens:[38,46,51],crvSeam:[71,78,83],crvWheel:[47,52,57],glassSwift:[63,79,89],swiftLensMetal:[93,108,116],swiftPanelGap:[73,82,87],swiftLens:[38,49,57],swiftGrilleRib:[37,42,45],swiftSpokeDark:[40,46,51],traySteel:[156,164,164],trayRib:[172,180,180],amberLamp:[211,153,57],camoGreen:[82,100,68],camoBrown:[105,76,56],camoBlack:[43,51,44],rescueRed:[198,28,42],rescueBlue:[32,85,187],rescueWhite:[237,228,192],treadGroove:[13,17,19],panelGap:[41,45,45],diffuser:[25,30,29],sensor:[95,100,96],exhaust:[17,21,21],lensSilver:[155,166,162],lensRib:[111,34,33],coachBlue:[38,121,183],coachSky:[90,190,224],coachDeep:[17,66,133],coachWhite:[226,242,247],kamGreen:[34,132,72],kamRed:[202,42,42],capGold:[236,198,46],kuoPurple:[138,44,108],kuoNavy:[42,58,118],armorDark:[55,61,49],armorTop:[126,136,105],armorEdge:[92,101,76],track:[43,47,43],trackLink:[80,85,74],trackRidge:[113,120,103],hub:[93,102,78],hubDark:[48,54,44],optic:[44,74,77],vent:[32,41,36],turretRing:[34,42,34],barrel:[91,101,77],barrelBand:[116,125,99],muzzle:[31,37,30],rubber:[21,24,27],tread:[31,35,39],underbody:[21,26,29],rim:[174,186,193],rimDark:[43,50,58],brakeDisc:[99,105,108],chrome:[195,207,212],chromeDark:[90,105,112],glass:[40,54,56],glassReflect:[96,128,141],glassRoof:[20,33,37],pillar:[22,34,41],mirror:[121,151,167],seam:[49,60,66],black:[21,27,32],bumper:[42,49,54],grille:[23,30,35],grilleSlat:[90,104,112],lampHousing:[40,49,54],plateFrame:[51,60,62],plate:[224,232,221],taxiSign:[250,225,127],taxiTop:[253,229,137],bed:[35,43,46],cargo:[195,203,206],cargoLine:[126,141,147],rail:[79,92,99],reflector:[147,32,31]};
function rgb(a){return 'rgb('+a.map(x=>Math.round(clamp(x,0,255))).join(',')+')';}
function hex(a){const t=parseInt((a||'#b7c0c9').slice(1),16);return [t>>16&255,t>>8&255,t&255];}
function surface(mat,n,v,night,inside=false,power=1){
 if(v.burnt){const b=18+Math.abs(Math.sin(n[0]*8.5+n[2]*5.2))*18+Math.max(0,n[1])*13;return rgb([b+8,b+4,b]);}
 const base=hex(v.kind==='bus'?'#d1e8f2':v.color),paint=mat==='paint'||mat==='paintHi'||mat==='paintDark';
 if(mat==='tail'&&(v.damageRear||0)>48)return '#4e2830';
 if(mat==='head'&&(v.damageFront||0)>48)return '#565e60';
 if(mat==='tail')return v.brake?'#ff4e31':'#a51e24';
 if(mat==='ledRed')return v.brake?'#ffb19c':'#ff5043';
 if(mat==='head')return night?'#e1f3fd':'#bccbd2';
 if(mat==='ledWhite')return '#f2fffe';
 if(mat==='reverse')return v.reversing?'#fafff3':'#a4b0b6';
 if(mat==='livery')return ['#287b7a','#496b95','#b65f36','#3b7467','#7c5664','#344e78'][(v.trim||0)%6];
 let a=paint?base:vehicleMats[mat]||base;if(paint&&v.damage)a=a.map((x,i)=>x*(1-Math.min(.25,v.damage*.0024))+[12,10,8][i]);
 // Upward surfaces receive the overhead lighting; bevel normals carry metallic highlights.
 const theta=v.yaw||0,ny=n[1],nx=n[0]*Math.cos(theta)+n[2]*Math.sin(theta),nz=n[2]*Math.cos(theta)-n[0]*Math.sin(theta);
 const lamp=inside?.5+.5*Math.cos(v.s/13*2*P):.67;
 const hemi=.47+.34*Math.max(0,ny)+.11*Math.abs(nx)+.08*Math.abs(nz);
 let light=(hemi+(inside?.12:.19)+lamp*.12*Math.max(0,ny))*power;
 if(mat==='paintHi')light+=.09;if(mat==='paintDark')light*=.56;
 if(mat.startsWith('glass')){light=.77+.54*Math.max(0,ny)+.17*Math.abs(nx);}
 if(paint&&v.kind==='tank'){const grime=.04+.08*Math.abs(Math.sin(n[0]*6.3+n[1]*3.1+n[2]*6.4));a=a.map((x,i)=>x*(1-grime)+[73,76,60][i]*grime);light*=.94;}
 if(paint&&v.kind!=='tank'){
  // Clearcoat reflection varies with bevel orientation and tunnel light position.
  const spec=Math.pow(Math.max(0,ny*.72+Math.abs(nx)*.36),3)*(.10+lamp*.20);
  a=a.map((x,i)=>x*(1-spec)+[214,222,211][i]*spec);
 }
 if(mat==='plate'||mat==='taxiSign'||mat==='taxiTop')light=1;
 if(n[1]<-.15)light*=.85;
 return rgb(a.map(x=>x*light));
}
const area=pts=>pts.reduce((sum,p,i)=>{const q=pts[(i+1)%pts.length];return sum+p[0]*q[1]-q[0]*p[1]},0);
export function drawMesh(renderer,v,project,cs,front,night){
 const c=renderer.ctx,direction=front?-1:1,D=Math.abs(v.s-cs),detail=renderer.previewVehicle&&renderer.previewUltra&&designFor(v)?'ultra':D<(renderer.profile?.detail||48)*((designFor(v)&&!renderer.previewVehicle) ? .58 : 1)||v.id===-1,mesh=getVehicleMesh(v,detail),projected=[],vertexCache=new Map(),P=(x,y,z)=>{const a=transformVehicle(v,x,y,z);return project(v.x+a[0],a[1],v.s+a[2]);};
 // The depth-buffer path is restricted to the showroom and the nearest large player vehicle.
 // Distant traffic uses cached low-LOD polygon meshes, keeping mobile cost bounded.
 let raster=false;
 if(mesh.precision&&!v.burnt&&(renderer.previewVehicle||v.id===-1)&&typeof document!=='undefined'){
  const view=renderer.previewView||[clamp(-v.x*.10,-.48,.48),.25,front?1:-1];
  const pv=p=>{const a=transformVehicle(v,...p),q=project(v.x+a[0],a[1],v.s+a[2]);if(!q)return null;const depth=project.depth?project.depth(v.x+a[0],v.s+a[2],a[1]):(v.s+a[2]-cs)*direction;return [q[0],q[1],renderer.previewVehicle?-depth:1/Math.max(.15,depth)];};
  const rasterMesh=renderer.previewVehicle||renderer.scenePreview&&!renderer.mobile?mesh:getVehicleMesh(v,false);
  const result=rasterVehicle(rasterMesh,v,pv,vehicleMats,{view,indoor:!!renderer.sceneInside,power:renderer.scenePower??1,viewport:[renderer.w,renderer.h||renderer.ctx.canvas.height],maxDimension:renderer.previewVehicle?800:renderer.mobile?305:430,maxPixels:renderer.previewVehicle?260000:renderer.mobile?48000:85000});
  raster=drawRaster(c,result);
 }
 if(!raster)for(const face of mesh.faces){
  if(face.fascia&&face.fascia!==(front?'front':'rear'))continue;
  let points=face.v.map(p=>{if(!vertexCache.has(p))vertexCache.set(p,P(...p));return vertexCache.get(p);});if(points.some(p=>!p)&&project.clipWorld){const q=project.clipWorld(face.v.map(p=>{const [x,y,z]=transformVehicle(v,...p);return [roadCenter(v.s+z)+v.x+x,y,v.s+z];}));if(q)points=q.points;}if(points.some(p=>!p))continue;
  const a=area(points);if(Math.abs(a)<.22||!face.two&&a<0)continue;
  const depth=face.v.reduce((sum,p)=>{const q=transformVehicle(v,...p);return sum+(project.depth?project.depth(v.x+q[0],v.s+q[2]):(v.s+q[2]-cs)*direction);},0)/face.v.length;
  projected.push({points,depth,face});
 }
 projected.sort((a,b)=>{const af=!!a.face.fascia,bf=!!b.face.fascia;if(af!==bf)return af?1:-1;if(af&&bf)return a.face.fasciaLayer-b.face.fasciaLayer||b.depth-a.depth;return b.depth-a.depth;});
 const screenTop=P(0,v.height+.05,0),screenBottom=P(0,0,0),y0=screenTop?.[1]??0,y1=screenBottom?.[1]??y0+1,gradients=new Map();
 const fill=(points,color)=>{
  c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();
  // Sub-pixel overlap hides raster cracks between contiguous mesh facets.
  c.fillStyle=color;c.fill();c.strokeStyle=color;c.lineWidth=mesh.precision?.65:.42;c.lineJoin='round';c.stroke();
 };
 c.save();
 for(const item of projected){const {face,points}=item,colour=surface(face.mat,face.shadingNormal||face.n,v,night,renderer.sceneInside,renderer.scenePower);
  if(!mesh.precision&&detail&&['paint','paintHi','glass','glassRoof'].includes(face.mat)&&y1-y0>8){
   const key=face.mat+colour;
   if(!gradients.has(key)){const a=colour.match(/\d+/g)?.slice(0,3).map(Number);if(a&&a.length===3){
    const grad=c.createLinearGradient(0,y0,0,y1),glass=face.mat.startsWith('glass');
    if(glass){
     grad.addColorStop(0,rgb(a.map(x=>x*.75)));grad.addColorStop(.085,rgb(a.map(x=>x*1.23+6)));
     grad.addColorStop(.145,rgb(a.map(x=>x*1.44+15)));grad.addColorStop(.19,rgb(a.map(x=>x*1.08+4)));
     grad.addColorStop(.36,rgb(a.map(x=>x*.83)));grad.addColorStop(.66,rgb(a.map(x=>x*.59)));grad.addColorStop(1,rgb(a.map(x=>x*.51)));
    }else{
     const tint=renderer.sceneInside?18:28;
     grad.addColorStop(0,rgb(a.map(x=>x*1.11+9)));grad.addColorStop(.15,rgb(a.map(x=>x*1.12+tint)));
     grad.addColorStop(.23,rgb(a.map(x=>x*1.05+5)));grad.addColorStop(.44,rgb(a.map(x=>x*.90)));
     grad.addColorStop(.58,rgb(a.map(x=>x*1.05+5)));grad.addColorStop(.76,colour);grad.addColorStop(1,rgb(a.map(x=>x*.72)));
    }gradients.set(key,grad);
   }else gradients.set(key,colour);}
   fill(points,gradients.get(key));
   if(!mesh.precision&&face.mat==='glass'&&D<28&&Math.abs(face.n[2])>.28&&Math.abs(face.n[0])<.88){
    const left=Math.min(...points.map(p=>p[0])),right=Math.max(...points.map(p=>p[0])),top=Math.min(...points.map(p=>p[1])),bottom=Math.max(...points.map(p=>p[1])),width=right-left,height=bottom-top;
    if(width>3&&height>3){
     c.save();c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.clip();
     // Interior headrests and subtle parcel-shelf silhouette, viewed through tinted glazing.
     const glassEnd=front?1:-1,headY=v.height*.69,headZ=v.length*.12*glassEnd;
     for(const side of [-1,1]){
      const hp=P(side*v.width*.24,headY,headZ),hq=P(side*v.width*.24,headY-.15,headZ),hw=P(side*v.width*.24+.145,headY,headZ);
      if(hp&&hq&&hw){
       const rw=Math.abs(hw[0]-hp[0]),rh=Math.abs(hq[1]-hp[1]);
       if(rw>.8&&rh>.8){c.fillStyle='#17212479';c.beginPath();c.roundRect(hp[0]-rw*.83,hp[1]-rh*.47,rw*1.66,rh*1.13,Math.min(rw*.32,rh*.23));c.fill();c.fillStyle='#17212454';c.beginPath();c.roundRect(hp[0]-rw*1.40,hp[1]+rh*.4,rw*2.8,rh*1.65,Math.min(rw*.25,rh*.22));c.fill();}
      }
     }
     // Very fine rear-window defroster; transparent reflections keep the glazing dark.
     if(!front&&height>5){c.strokeStyle='#a3a58f28';c.lineWidth=.45;const spacing=Math.max(4.5,(y1-y0)*.063);for(let yy=y0;yy<bottom;yy+=spacing){if(yy<top)continue;c.beginPath();c.moveTo(left,yy);c.lineTo(right,yy+.25);c.stroke();}}
     c.restore();
    }
   }
   continue;
  }
  fill(points,colour);
 }
 c.restore();
 // Badge and plate are text on the actual end cap, not floating name labels.
 const commercial=v.kind==='bus'||v.kind==='truck'||v.truck,side=front?1:-1,end=side*v.length/2+side*.070,capWidth=v.width*.8;
 const p0=P(-capWidth/2,mesh.bt*.68,end),p1=P(capWidth/2,mesh.bt*.68,end);
 const ww=p0&&p1?Math.abs(p0[0]-p1[0]):0;
 if(ww>19&&!v.burnt){
  const brandY=commercial?(v.kind==='bus'?v.height*.49:.61):((front?mesh.badgeFront:mesh.badgeRear)??mesh.bt*(front?.87:.84)),b=P(0,brandY,end),badgeSize=clamp(ww*(commercial?.071:.050),5,17);
  c.save();c.textAlign='center';c.textBaseline='middle';
  if(b&&ww>29){c.font='800 '+badgeSize+'px system-ui';c.fillStyle='#17273288';c.fillText(v.operator||v.brand||'G5',b[0],b[1]+.6,ww*.84);c.fillStyle='#e3e7e4';c.fillText(v.operator||v.brand||'G5',b[0],b[1],ww*.84);}
  if(!front&&ww>50&&v.model){
   const m=P(0,brandY-.092,end);if(m){c.font='650 '+clamp(ww*.031,4,10)+'px system-ui';c.fillStyle='#e0e4e1';c.fillText(v.model,m[0],m[1],ww*.46);}
  }
  const plateY=(front?mesh.plateFront:mesh.plateRear) != null?(front?mesh.plateFront:mesh.plateRear)+.014:commercial?.695:(mesh.bt*(front?(PROFILES[v.profile]||PROFILES.sedan).hood*.88*.40:.87*.60)+.014),p=P(0,plateY,end);
  if(p&&ww>45){const a=P(-.24,plateY,end),b=P(.24,plateY,end),pw=a&&b?Math.abs(a[0]-b[0]):0;c.font='700 '+clamp(pw*.26,5,14)+'px monospace';c.fillStyle='#283e3b';c.fillText('G5-'+String(Math.abs(v.id??7)%1000).padStart(3,'0'),p[0],p[1],pw);}
  c.restore();
 }
 if(v.kind==='bus'&&detail){
  for(const side of [-1,1]){
   const x=side*(v.width/2+.025),p=P(x,1.42,-.8),q=P(x,1.42,3.4),a=P(x,1.63,-.8);
   const b=P(x,1.63,3.4);if(!p||!q||!a||!b||area([p,q,b,a])*side*direction>=0)continue;const len=Math.hypot(q[0]-p[0],q[1]-p[1]),h=Math.hypot(a[0]-p[0],a[1]-p[1]);if(len<29||h<2.5)continue;
   // A label follows the side plane, like a painted fleet wordmark.
   c.save();c.translate((p[0]+q[0])/2,(p[1]+q[1])/2);let theta=Math.atan2(q[1]-p[1],q[0]-p[0]);if(Math.abs(theta)>Math.PI/2)theta+=Math.PI;c.rotate(theta);c.font='800 '+clamp(h*.9,5,13)+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#164b86';c.fillText('葛瑪蘭客運',0,0,len*.88);c.restore();
  }
 }
 if(v.damage>4&&D<70){
  const damage=front?(v.damageFront||0):(v.damageRear||0),z=(front?1:-1)*(v.length/2+.075);
  c.save();c.lineCap='round';c.strokeStyle='#252a2bd9';c.lineWidth=Math.min(2.7,Math.max(.8,renderer.w/(D+1)*.025));
  if(damage>3)for(let j=0;j<Math.min(6,1+Math.floor(damage/11));j++){
   const x=(Math.sin(j*7.21+(v.id||0))*.32)*v.width,y=Math.min(v.height*.65,.46+j*.082);
   const a=P(x-.20,y,z),b=P(x+.08,y+.04,z),d=P(x+.21,y-.06,z);if(a&&b&&d){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.stroke();}
  }
  if(damage>36){const a=P(0,v.height*.78,z),b=P(-v.width*.23,v.height*.91,z),d=P(v.width*.26,v.height*.58,z);if(a&&b&&d){c.strokeStyle='#d3e3e283';c.beginPath();c.moveTo(...b);c.lineTo(...a);c.lineTo(...d);c.stroke();}}
  c.restore();
 }
 if(!renderer.previewVehicle&&D<50&&(front||v.brake||v.reversing||night)){for(const sign of[-1,1]){const pos=P(sign*v.width*.31,commercial?.95:mesh.bt*.70,end);if(!pos)continue;
  const r=clamp(renderer.w*.62/(D+1)*.12,1.4,15),g=c.createRadialGradient(...pos,0,...pos,r*2);g.addColorStop(0,front?'#f7ffff88':v.reversing?'#f5ffff96':v.brake?'#ff4f3c88':'#ed4b3942');g.addColorStop(1,front||v.reversing?'#c6e8ff00':'#ff4a2000');c.fillStyle=g;c.fillRect(pos[0]-2*r,pos[1]-2*r,r*4,r*4);
 }}
}
