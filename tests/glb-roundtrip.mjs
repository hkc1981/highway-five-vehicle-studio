import assert from 'node:assert/strict';
import {parseGLB,meshToGLB} from '../dist/glb-model.mjs';
import {BRAND_CATALOG,branded} from '../dist/catalog.mjs';
import {getVehicleMesh,getTankMesh,vehicleMats} from '../dist/vehicle-mesh.mjs';
const dims={delivery:[6.8,2.13,2.71],truck:[10.5,2.45,3.4],coach:[11.8,2.47,3.5],tank:[7.2,2.87,2.55]};
let checked=0;
for(const [profile,list] of Object.entries(BRAND_CATALOG)){
 if(profile==='taxi')continue;
 for(const [i,m] of list.entries()){
 const v={...branded(profile,i),kind:profile==='tank'?'tank':profile==='coach'?'bus':profile==='delivery'||profile==='truck'||profile==='engineering'?'truck':'car'};
 if(!v.length){[v.length,v.width,v.height]=dims[profile];v.truck=v.kind==='truck';}
 for(const r of m.brand==='MERCEDES'?['r1','r2','r3','r4']:(m.brand==='BMW'&&m.model==='3 SERIES')||m.model==='TOWN ACE VAN'?['baseline','r1']:profile==='police'||profile==='engineering'||m.model==='SWIFT 2-TONE'?['r1']:m.brand==='DAIHATSU'||profile==='tank'||profile==='delivery'?['baseline','r2','r3']:m.brand==='TESLA'||m.brand==='MAZDA'||profile==='truck'||profile==='coach'?['baseline','r2']:['baseline']){
 v.reviewRevision=r;const raw=v.kind==='tank'?getTankMesh(v,true):getVehicleMesh(v,true),mesh=v.kind==='tank'?{faces:[...raw.faces,...raw.turret]}:raw,triangles=mesh.faces.reduce((s,f)=>s+f.v.length-2,0);const encoded=meshToGLB(mesh,'#c9ced5',vehicleMats,m.model),decoded=parseGLB(encoded.buffer);assert.equal(decoded.triangles,triangles);assert.ok(decoded.bounds.max.every((x,i)=>x>decoded.bounds.min[i]));assert.ok(decoded.primitives.length);checked++;console.log(m.model,r,decoded.triangles,encoded.length);
 }
 }
}
assert.throws(()=>parseGLB(new Uint8Array(20).buffer));
console.log('PASS: '+checked+' built-in revisions round-trip as GLB, preserving actual triangles.');
// Independently encoded GLB: interleaved positions+UV, indices, transform, embedded texture.
const data=new Uint8Array(256),dv=new DataView(data.buffer);
[0,0,0,0,0, 2,0,0,1,0, 0,1,0,0,1].forEach((x,i)=>dv.setFloat32(i*4,x,true));
[0,1,2].forEach((x,i)=>dv.setUint16(60+i*2,x,true));
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aLx8AAAAASUVORK5CYII=','base64');data.set(png,68);
const doc={asset:{version:'2.0'},buffers:[{byteLength:data.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:60,byteStride:20},{buffer:0,byteOffset:60,byteLength:6},{buffer:0,byteOffset:68,byteLength:png.length}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3'},{bufferView:0,byteOffset:12,componentType:5126,count:3,type:'VEC2'},{bufferView:1,componentType:5123,count:3,type:'SCALAR'}],images:[{bufferView:2,mimeType:'image/png'}],textures:[{source:0}],materials:[{pbrMetallicRoughness:{baseColorTexture:{index:0}}}],meshes:[{primitives:[{attributes:{POSITION:0,TEXCOORD_0:1},indices:2,material:0}]}],nodes:[{mesh:0,translation:[3,4,5],scale:[2,3,4]}],scenes:[{nodes:[0]}],scene:0};
const rawJ=Buffer.from(JSON.stringify(doc)),jlen=(rawJ.length+3)&~3,file=new Uint8Array(28+jlen+data.length),fh=new DataView(file.buffer);fh.setUint32(0,0x46546c67,true);fh.setUint32(4,2,true);fh.setUint32(8,file.length,true);fh.setUint32(12,jlen,true);fh.setUint32(16,0x4e4f534a,true);file.fill(32,20,20+jlen);file.set(rawJ,20);fh.setUint32(20+jlen,data.length,true);fh.setUint32(24+jlen,0x004e4942,true);file.set(data,28+jlen);
const decoded=parseGLB(file.buffer);assert.deepEqual(decoded.bounds,{min:[3,4,5],max:[7,7,5]});assert.equal(decoded.triangles,1);assert.deepEqual(Array.from(decoded.primitives[0].uv0),[0,0,1,0,0,1]);assert.equal(decoded.images[0].bytes.length,png.length);console.log('PASS: indexed interleaved external GLB, transform, UV, embedded PNG.');
