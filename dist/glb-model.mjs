// Self-contained GLB 2.0 reader/writer. No network requests or external buffers.
const MAGIC=0x46546c67, JSON_CHUNK=0x4e4f534a, BIN_CHUNK=0x004e4942;
const numComps={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16};
const formats={5120:[1,'getInt8',127],5121:[1,'getUint8',255],5122:[2,'getInt16',32767],5123:[2,'getUint16',65535],5125:[4,'getUint32',4294967295],5126:[4,'getFloat32',1]};
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>Array.from({length:16},(_,i)=>{const r=i%4,c=i>>2;return a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];});
const transform=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function local(node){
 if(node.matrix)return node.matrix;
 const [x,y,z,w]=node.rotation||[0,0,0,1], [sx,sy,sz]=node.scale||[1,1,1], [tx,ty,tz]=node.translation||[0,0,0];
 return [(1-2*y*y-2*z*z)*sx,(2*x*y+2*z*w)*sx,(2*x*z-2*y*w)*sx,0,(2*x*y-2*z*w)*sy,(1-2*x*x-2*z*z)*sy,(2*y*z+2*x*w)*sy,0,(2*x*z+2*y*w)*sz,(2*y*z-2*x*w)*sz,(1-2*x*x-2*y*y)*sz,0,tx,ty,tz,1];
}
function normalTransform(m,n){
 const a=[m[0],m[1],m[2]],b=[m[4],m[5],m[6]],c=[m[8],m[9],m[10]], A=cross(b,c), B=cross(c,a), C=cross(a,b),sign=Math.sign(dot(a,A))||1;
 return norm(A.map((v,i)=>sign*(v*n[0]+B[i]*n[1]+C[i]*n[2])));
}
function dataURI(uri){if(typeof uri!=='string'||!uri.startsWith('data:'))throw Error('GLB 內含外部資源，請改成自包含 GLB。');const comma=uri.indexOf(','),head=uri.slice(5,comma),body=uri.slice(comma+1);if(!head.endsWith(';base64'))throw Error('不支援非 Base64 的內嵌資源。');return {bytes:Uint8Array.from(atob(body),x=>x.charCodeAt(0)),mime:head.split(';')[0]};}
const integer=(x,label)=>{if(!Number.isSafeInteger(x)||x<0)throw Error(label+' 無效');return x;};
export function parseGLB(buffer){
 const dv=new DataView(buffer);
 if(buffer.byteLength<20||dv.getUint32(0,true)!==MAGIC||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==buffer.byteLength)throw Error('這不是有效的 glTF 2.0 GLB 檔案。');
 let doc,bin;for(let p=12;p<buffer.byteLength;){if(p+8>buffer.byteLength)throw Error('GLB chunk 損壞');const len=dv.getUint32(p,true),type=dv.getUint32(p+4,true);p+=8;if(p+len>buffer.byteLength)throw Error('GLB chunk 超出檔案');const bytes=new Uint8Array(buffer,p,len);if(type===JSON_CHUNK)doc=JSON.parse(new TextDecoder().decode(bytes).trim());if(type===BIN_CHUNK)bin=bytes;p+=len;}
 if(!doc||doc.asset?.version?.split('.')[0]!=='2')throw Error('缺少 glTF 2.0 文件');
 const required=new Set(doc.extensionsRequired||[]),supported=new Set(['KHR_mesh_quantization','KHR_texture_transform','KHR_materials_unlit','KHR_materials_emissive_strength','EXT_texture_webp']);
 for(const x of required)if(!supported.has(x))throw Error('不支援必要擴充 '+x+'；請匯出未經 Draco／Meshopt／KTX2 壓縮的 GLB。');
 const buffers=(doc.buffers||[]).map((b,i)=>{const data=b.uri?dataURI(b.uri).bytes:i===0?bin:null;if(!data||data.byteLength<b.byteLength)throw Error('GLB 缺少二進位資源。');return data;});
 const viewOf=i=>{const v=doc.bufferViews?.[i],data=buffers[v?.buffer];if(!v||!data)throw Error('GLB bufferView 無效');const p=integer(v.byteOffset||0,'offset'),length=integer(v.byteLength,'byteLength');if(p+length>data.byteLength)throw Error('GLB bufferView 越界');return new DataView(data.buffer,data.byteOffset+p,length);};
 const cache=new Map();
 function accessor(i,indices=false){
  const key=i+':'+indices;if(cache.has(key))return cache.get(key);const a=doc.accessors?.[i];if(!a)throw Error('GLB accessor 無效');const width=numComps[a.type],format=formats[a.componentType],count=integer(a.count,'count');if(!width||!format||count>4000000||count*width>12000000)throw Error('GLB accessor 規格不支援或模型太大');const [bytes,fn,max]=format,arr=indices?new Uint32Array(count*width):new Float32Array(count*width);
  function readElement(d,offset,type,normalized){const [sz,method,range]=formats[type];if(offset<0||offset+sz>d.byteLength)throw Error('GLB accessor 越界');let n=d[method](offset,true);if(!Number.isFinite(n))throw Error('GLB 含有無效數值');return normalized&&type!==5126?Math.max(-1,n/range):n;}
  if(a.bufferView!==undefined){const v=doc.bufferViews[a.bufferView],d=viewOf(a.bufferView),stride=v.byteStride||bytes*width,start=integer(a.byteOffset||0,'offset');for(let k=0;k<count;k++)for(let j=0;j<width;j++)arr[k*width+j]=readElement(d,start+k*stride+j*bytes,a.componentType,a.normalized);}
  if(a.sparse){const s=a.sparse,di=viewOf(s.indices.bufferView),dd=viewOf(s.values.bufferView),spec=formats[s.indices.componentType];if(!spec)throw Error('GLB sparse 索引無效');for(let k=0;k<s.count;k++){const index=readElement(di,(s.indices.byteOffset||0)+k*spec[0],s.indices.componentType,false);if(index<0||index>=count)throw Error('GLB sparse 索引越界');for(let j=0;j<width;j++)arr[index*width+j]=readElement(dd,(s.values.byteOffset||0)+(k*width+j)*bytes,a.componentType,a.normalized);}}
  cache.set(key,arr);return arr;
 }
 const materials=doc.materials||[], primitives=[],bounds={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};let triangles=0,vertices=0;
 function primitive(p,matrix,node){
  if(p.extensions?.KHR_draco_mesh_compression&&!p.attributes?.POSITION)throw Error('請匯出未使用 Draco 壓縮的 GLB。');
  if(p.attributes?.POSITION===undefined)return;
  if((p.mode??4)<4)return; // Only surfaces, not points/lines.
  const positions=accessor(p.attributes.POSITION),n=positions.length/3;if(!Number.isInteger(n)||n<3)throw Error('POSITION 無效');
  vertices+=n;if(vertices>2000000)throw Error('模型超過 200 萬頂點上限，請先減面。');
  const index=p.indices===undefined?Uint32Array.from({length:n},(_,i)=>i):accessor(p.indices,true),mode=p.mode??4;
  let ix;if(mode===4){if(index.length%3)throw Error('三角面索引數不完整');ix=index;}else if(mode===5||mode===6){const l=[];for(let i=2;i<index.length;i++)l.push(...(mode===6?[index[0],index[i-1],index[i]]:i%2?[index[i-1],index[i-2],index[i]]:[index[i-2],index[i-1],index[i]]));ix=Uint32Array.from(l);}else return;
  if(ix.some(i=>i>=n))throw Error('GLB 網格索引越界');
  const pos=new Float32Array(positions.length),normal=new Float32Array(positions.length);
  const normals=p.attributes.NORMAL===undefined?null:accessor(p.attributes.NORMAL);
  const weights=node.weights||doc.meshes[node.mesh]?.weights||[];
  const morphs=(p.targets||[]).map((t,k)=>({w:weights[k]||0,pos:t.POSITION!==undefined?accessor(t.POSITION):null,norm:t.NORMAL!==undefined?accessor(t.NORMAL):null})).filter(t=>t.w!==0);
  for(let i=0;i<n;i++){let xyz=Array.from(positions.subarray(i*3,i*3+3)),nn=normals?Array.from(normals.subarray(i*3,i*3+3)):null;
   for(const t of morphs){if(t.pos)xyz=xyz.map((v,j)=>v+t.pos[i*3+j]*t.w);if(nn&&t.norm)nn=nn.map((v,j)=>v+t.norm[i*3+j]*t.w);}
   const world=transform(matrix,...xyz);if(!world.every(Number.isFinite))throw Error("GLB 節點座標無效");pos.set(world,i*3);if(nn)normal.set(normalTransform(matrix,nn),i*3);
   for(let j=0;j<3;j++){bounds.min[j]=Math.min(bounds.min[j],world[j]);bounds.max[j]=Math.max(bounds.max[j],world[j]);}
  }
  // Reflected node transforms reverse triangle winding.
  if(dot([matrix[0],matrix[1],matrix[2]],cross([matrix[4],matrix[5],matrix[6]],[matrix[8],matrix[9],matrix[10]]))<0){ix=ix.slice();for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];}
  if(!normals){for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,N=cross(sub(Array.from(pos.subarray(b,b+3)),Array.from(pos.subarray(a,a+3))),sub(Array.from(pos.subarray(c,c+3)),Array.from(pos.subarray(a,a+3))));for(const o of [a,b,c])for(let j=0;j<3;j++)normal[o+j]+=N[j];}for(let i=0;i<n;i++)normal.set(norm(Array.from(normal.subarray(i*3,i*3+3))),i*3);}
  const uv0=p.attributes.TEXCOORD_0!==undefined?accessor(p.attributes.TEXCOORD_0):new Float32Array(n*2),uv1=p.attributes.TEXCOORD_1!==undefined?accessor(p.attributes.TEXCOORD_1):uv0;
  const color=new Float32Array(n*4).fill(1);if(p.attributes.COLOR_0!==undefined){const a=accessor(p.attributes.COLOR_0),k=a.length/n;for(let i=0;i<n;i++)for(let j=0;j<Math.min(4,k);j++)color[i*4+j]=a[i*k+j];}
  let center=[0,0,0];for(let i=0;i<n;i++)for(let j=0;j<3;j++)center[j]+=pos[i*3+j]/n;
  triangles+=ix.length/3;if(triangles>2500000)throw Error('模型超過 250 萬三角面上限。');
  primitives.push({positions:pos,normals:normal,uv0,uv1,colors:color,indices:ix,material:materials[p.material]||{},center});
 }
 const nodes=doc.nodes||[],roots=doc.scenes?.[doc.scene??0]?.nodes||nodes.map((_,i)=>i).filter(i=>!nodes.some(n=>n.children?.includes(i)));
 const path=new Set();
 function walk(i,parent){const n=nodes[i];if(!n||path.has(i))throw Error('GLB scene graph 無效');path.add(i);const m=mul(parent,local(n));if(n.mesh!==undefined){if(n.skin!==undefined)throw Error('此車型含骨架蒙皮；請以靜態／已套用姿勢的 GLB 匯出。');const mesh=doc.meshes?.[n.mesh];if(!mesh)throw Error('GLB mesh 無效');for(const p of mesh.primitives||[])primitive(p,m,n);}for(const c of n.children||[])walk(c,m);path.delete(i);}
 for(const i of roots)walk(i,I());
 if(!primitives.length||!triangles||bounds.min.some((v,j)=>!Number.isFinite(v)||!Number.isFinite(bounds.max[j])))throw Error('GLB 找不到可顯示的三角網格。');
 const images=(doc.images||[]).map(img=>{if(img.uri)return dataURI(img.uri);const v=viewOf(img.bufferView);return {bytes:new Uint8Array(v.buffer,v.byteOffset,v.byteLength),mime:img.mimeType||'image/png'};});
 return {primitives,images,textures:doc.textures||[],samplers:doc.samplers||[],bounds,triangles,vertices,animations:doc.animations?.length||0,extensions:doc.extensionsUsed||[]};
}
import {applyWeathering} from './weathering.mjs';
const align4=n=>(n+3)&~3;
const srgb=x=>{x=x/255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);};
export function meshToGLB(mesh,paint,vehicleMats,name='vehicle',options={}){
 const dirt=options?.dirt||0,chunks=[],views=[],accessors=[],primitives=[],materials=[],groups=new Map();let offset=0;
 function append(a,target){const v=views.length;views.push({buffer:0,byteOffset:offset,byteLength:a.byteLength,target});chunks.push({offset,bytes:new Uint8Array(a.buffer,a.byteOffset,a.byteLength)});offset+=align4(a.byteLength);return v;}
 const rgb=[1,3,5].map(i=>parseInt(paint.slice(i,i+2),16));
 const baseColorFor=mat=>mat.startsWith('paint')?rgb:vehicleMats[mat]||({head:[215,225,232],ledWhite:[245,250,255],tail:[159,20,28],ledRed:[230,43,30],reverse:[160,170,174]})[mat]||rgb;
 for(const f of mesh.faces){let g=groups.get(f.mat);if(!g){g={pos:[],norm:[],col:[]};groups.set(f.mat,g);}const bc=baseColorFor(f.mat);for(let k=1;k<f.v.length-1;k++)for(const i of [0,k,k+1]){const pt=f.v[i];g.pos.push(...pt);g.norm.push(...(f.normals?.[i]||f.n||[0,1,0]));if(dirt>0.001){const wc=applyWeathering(bc[0],bc[1],bc[2],pt[0],pt[1],pt[2],f.mat,f.part,dirt);g.col.push(srgb(wc[0]),srgb(wc[1]),srgb(wc[2]),1);}}}
 for(const [mat,g] of groups){const pos=Float32Array.from(g.pos),norms=Float32Array.from(g.norm),count=pos.length/3,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<pos.length;i++){min[i%3]=Math.min(min[i%3],pos[i]);max[i%3]=Math.max(max[i%3],pos[i]);}
 const pi=accessors.length;accessors.push({bufferView:append(pos,34962),componentType:5126,count,type:'VEC3',min,max},{bufferView:append(norms,34962),componentType:5126,count,type:'VEC3'});
 const attrs={POSITION:pi,NORMAL:pi+1};
 if(dirt>0.001){const cols=Float32Array.from(g.col);accessors.push({bufferView:append(cols,34962),componentType:5126,count,type:'VEC4'});attrs.COLOR_0=pi+2;}
 const color=baseColorFor(mat);
 const material=materials.length;materials.push({name:mat,doubleSided:true,pbrMetallicRoughness:{baseColorFactor:dirt>0.001?[1,1,1,1]:[...color.map(srgb),1],metallicFactor:mat.startsWith('paint')?(dirt>0.001?.28:.55):mat.includes('rim')?.8:0,roughnessFactor:mat.startsWith('paint')?(dirt>0.001?.64:.32):.72}});primitives.push({attributes:attrs,material,mode:4});}
 const doc={asset:{version:'2.0',generator:'Xueshan Vehicle Studio'},scene:0,scenes:[{nodes:[0]}],nodes:[{name,mesh:0}],meshes:[{name,primitives}],materials,accessors,bufferViews:views,buffers:[{byteLength:offset}]};
 const json=new TextEncoder().encode(JSON.stringify(doc)),jsonLen=align4(json.length),total=12+8+jsonLen+8+offset,out=new Uint8Array(total),dv=new DataView(out.buffer);dv.setUint32(0,MAGIC,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,jsonLen,true);dv.setUint32(16,JSON_CHUNK,true);out.fill(32,20,20+jsonLen);out.set(json,20);dv.setUint32(20+jsonLen,offset,true);dv.setUint32(24+jsonLen,BIN_CHUNK,true);for(const c of chunks)out.set(c.bytes,28+jsonLen+c.offset);return out;
}
