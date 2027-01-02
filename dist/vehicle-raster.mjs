import {applyWeathering} from './weathering.mjs';
// Small CPU depth-buffer renderer for the showroom and near Canvas-fallback vehicles.
// Rasterizes the actual triangles (no generated picture/vehicle stock asset).
// GPU mode uses the same welded normals and the existing PBR shader.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
const baseRgb=hex=>{const x=parseInt((hex||'#b6c1cb').slice(1),16);return [x>>16&255,x>>8&255,x&255];};
function colour(mat,n,V,paint,materials,v,indoor,power){
 const nv=dot(n,V);if(nv<0)n=n.map(x=>-x);
 const noV=Math.abs(nv),R=n.map((x,i)=>2*noV*x-V[i]),sky=clamp(R[1]*.95+.30,0,1),up=clamp(n[1]*.55+.45,0,1);
 const key=Math.max(0,n[0]*-.40+n[1]*.86+n[2]*.31),fill=Math.max(0,n[0]*.64+n[1]*.56+n[2]*-.52);
 const fres=.04+.25*Math.pow(1-clamp(noV,0,1),4);
 // Broad softbox/ceiling strips and lower ambient bounce. Reflections vary continuously with surface normals.
 const strip=clamp(1-Math.abs(R[1]-.64)*4.8,0,1)*clamp(.62+R[2]*.76,0,1),rim=clamp(1-Math.abs(R[1]-.17)*9,0,1)*.22;
 const env=30+sky*112+strip*80+rim*110;
 const isPaint=mat.startsWith('paint');
 if(isPaint){
  const baseFactor=mat==='paintDark'?.49:mat==='paintHi'?1.07:1;
  const diffuse=(.43+.30*up+.23*key+.08*fill)*(1-(v.damage||0)*.002);
  const shine=env*(fres+.035)+strip*39;
  return paint.map((x,i)=>clamp((x*baseFactor*diffuse+shine*[.97,1,1.05][i])*power*(indoor?.82:1),0,255));
 }
 if(mat.startsWith('glass')||mat==='mirror'){
  const mirror=mat==='mirror',glassBase=mat==='glassRoof'?14:mat==='glassSwift'?40:24;
  const light=(glassBase+(env*(mirror?.80:.27+fres*.64)+strip*30))*(indoor?.79:1);
  return [light*.82,light*.98,light*1.10].map(x=>clamp(x*power,0,255));
 }
 if(mat==='nhpbRed'||mat==='nhpbWhite'||mat==='engOrange'||mat==='engWhite'||mat==='swiftBlackRoof'){
  const rgb=materials[mat]||paint;
  const diffuse=(.43+.30*up+.23*key+.08*fill)*(1-(v.damage||0)*.002);
  const shine=env*(fres+.035)+strip*39;
  return rgb.map((x,i)=>clamp((x*diffuse+shine*[.97,1,1.05][i])*power*(indoor?.82:1),0,255));
 }
 if(mat==='nhpbRedGlow')return v.nhpbFlash==='blue'?[118,18,24]:v.nhpbFlash==='red'?[255,68,54]:[244,38,34];
 if(mat==='nhpbBlueGlow')return v.nhpbFlash==='red'?[16,44,116]:v.nhpbFlash==='blue'?[72,164,255]:[38,128,255];
 if(mat==='nhpbAmberGlow')return v.nhpbFlash==='red'?[255,204,76]:v.nhpbFlash==='blue'?[166,112,24]:[248,176,36];
 if(mat==='engAmberStrobe')return v.engFlash==='b'?[124,80,14]:v.engFlash==='a'?[255,224,72]:[255,194,32];
 if(mat==='engAmberStrobeB')return v.engFlash==='a'?[124,80,14]:v.engFlash==='b'?[255,224,72]:[255,194,32];
 if(mat==='engArrow1'||mat==='engArrow2'||mat==='engArrow3'){
  if(!Number.isInteger(v.engArrowPhase))return [255,198,34];
  const idx=Number(mat[8]),ph=v.engArrowPhase;
  if(ph===0)return [52,38,14];
  if(ph===4)return [255,238,108];
  return idx<=ph?[255,226,64]:[52,38,14];
 }
 if(mat==='tail'||mat==='ledRed')return mat==='ledRed'?(v.brake?[255,94,72]:[230,43,30]):(v.brake?[250,36,25]:[133,20,24]);
 if(mat==='head'||mat==='ledWhite')return mat==='ledWhite'?[240,251,255]:[147+strip*68,164+strip*66,174+strip*68];
 if(mat==='reverse')return v.reversing?[255,251,235]:[156,168,170];
 const base=materials[mat]||paint;
 const metallic=['rim','chrome','chromeDark','lensSilver','brakeDisc','engSteel'].includes(mat),light=.53+.43*up+.26*key+.09*fill;
 const reflection=metallic?env*(.13+fres*.7)+strip*29:0;
 return base.map(x=>clamp((x*light+reflection)*power*(indoor?.85:1),0,255));
}
export function rasterVehicle(mesh,v,project,materials,options={}){
 const {view=[.55,.33,-.77],indoor=false,power=1,viewport=null,maxDimension=640,maxPixels=190000,dirt=0}=options;
 const V=unit(view),pts=new Map(),paint=baseRgb(v.color);
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 for(const f of mesh.faces)for(const p of f.v){if(pts.has(p))continue;const q=project(p);if(!q||!q.every(Number.isFinite))return null;pts.set(p,q);left=Math.min(left,q[0]);right=Math.max(right,q[0]);top=Math.min(top,q[1]);bottom=Math.max(bottom,q[1]);}
 left=Math.floor(left)-2;top=Math.floor(top)-2;right=Math.ceil(right)+2;bottom=Math.ceil(bottom)+2;
 if(viewport){left=Math.max(0,left);top=Math.max(0,top);right=Math.min(viewport[0],right);bottom=Math.min(viewport[1],bottom);}
 const ww=right-left,hh=bottom-top;if(ww<=2||hh<=2)return null;
 const scale=Math.min(1,maxDimension/Math.max(ww,hh),Math.sqrt(maxPixels/(ww*hh))),width=Math.max(1,Math.ceil(ww*scale)),height=Math.max(1,Math.ceil(hh*scale)),rgba=new Uint8ClampedArray(width*height*4),depth=new Float32Array(width*height);
 depth.fill(-Infinity);
 for(const q of pts.values()){q[0]=(q[0]-left)*scale;q[1]=(q[1]-top)*scale;}
 const cached=new Map();
 function vertexColour(f,n){const k=f.mat+':'+Math.round(n[0]*128)+','+Math.round(n[1]*128)+','+Math.round(n[2]*128);let c=cached.get(k);if(!c){c=colour(f.mat,n,V,paint,materials,v,indoor,power);cached.set(k,c);}return c;}
 const tri=(a,b,c,wa,wb,wc,ac,bc,cc,mat,part)=>{
  const x0=a[0],y0=a[1],x1=b[0],y1=b[1],x2=c[0],y2=c[1],dx1=x1-x0,dy1=y1-y0,dx2=x2-x0,dy2=y2-y0,area=dx1*dy2-dy1*dx2;
  if(Math.abs(area)<1e-5)return;
  const xmin=Math.max(0,Math.floor(Math.min(x0,x1,x2))),xmax=Math.min(width-1,Math.ceil(Math.max(x0,x1,x2))),ymin=Math.max(0,Math.floor(Math.min(y0,y1,y2))),ymax=Math.min(height-1,Math.ceil(Math.max(y0,y1,y2)));
  if(xmax<xmin||ymax<ymin)return;const ia=1/area,du=dy2*ia,dv=-dy1*ia;
  for(let y=ymin;y<=ymax;y++){let py=y+.5-y0,px=xmin+.5-x0,u=(px*dy2-py*dx2)*ia,t=(dx1*py-dy1*px)*ia;
   for(let x=xmin;x<=xmax;x++,u+=du,t+=dv){const w=1-u-t;if(w<-.00001||u<-.00001||t<-.00001)continue;
    const z=a[2]*w+b[2]*u+c[2]*t,k=y*width+x;if(z<depth[k])continue;depth[k]=z;
    let cr=ac[0]*w+bc[0]*u+cc[0]*t,cg=ac[1]*w+bc[1]*u+cc[1]*t,cb=ac[2]*w+bc[2]*u+cc[2]*t;
    if(dirt>0.001){const dcol=applyWeathering(cr,cg,cb,wa[0]*w+wb[0]*u+wc[0]*t,wa[1]*w+wb[1]*u+wc[1]*t,wa[2]*w+wb[2]*u+wc[2]*t,mat,part,dirt);cr=dcol[0];cg=dcol[1];cb=dcol[2];}
    const i=k*4;rgba[i]=cr;rgba[i+1]=cg;rgba[i+2]=cb;rgba[i+3]=255;
   }
  }
 };
 for(const f of mesh.faces){
  // Mesh parts are double-sided where necessary. Depth resolves the front/back covers, pillars and wheel cutouts.
  const p=f.v.map(x=>pts.get(x)),n=f.normals||f.v.map(()=>f.n),cs=n.map(x=>vertexColour(f,x));
  for(let k=1;k<p.length-1;k++)tri(p[0],p[k],p[k+1],f.v[0],f.v[k],f.v[k+1],cs[0],cs[k],cs[k+1],f.mat,f.part);
 }
 return {rgba,width,height,left,top,ww,hh,scale};
}
let canvas,ctx;
export function drawRaster(context,result){
 if(!result)return false;if(!canvas){canvas=document.createElement('canvas');ctx=canvas.getContext('2d');}
 if(canvas.width!==result.width||canvas.height!==result.height){canvas.width=result.width;canvas.height=result.height;}
 const data=ctx.createImageData(result.width,result.height);data.data.set(result.rgba);ctx.putImageData(data,0,0);
 context.drawImage(canvas,result.left,result.top,result.ww,result.hh);
 return true;
}
