// Common smooth shading data for the GPU, Canvas fallback and static showroom.
// Keep true sharp folds and material boundaries; share normals only at welded vertices.
const group=m=>m.startsWith('paint')?'paint':m==='swiftBlackRoof'?'roof':m.startsWith('glass')?'glass':m==='rubber'||m==='tread'?'wheel':null;
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
export function assignSurfaceNormals(faces){
 const table=new Map(),key=(p,g)=>g+':'+p.map(x=>Math.round(x*10000)).join(',');
 for(const f of faces){const g=group(f.mat);if(!g)continue;for(const p of f.v){const k=key(p,g);if(!table.has(k))table.set(k,[]);table.get(k).push(f.n);}}
 for(const f of faces){const g=group(f.mat);
  f.normals=f.v.map(p=>{if(!g)return f.n;const neighbours=table.get(key(p,g))||[f.n],s=[0,0,0];for(const n of neighbours){const d=n[0]*f.n[0]+n[1]*f.n[1]+n[2]*f.n[2];if(d>.38){for(let i=0;i<3;i++)s[i]+=n[i]*(.2+d);}}return unit(s);});
  f.shadingNormal=unit(f.normals.reduce((s,n)=>s.map((x,i)=>x+n[i]),[0,0,0]));
 }
}
