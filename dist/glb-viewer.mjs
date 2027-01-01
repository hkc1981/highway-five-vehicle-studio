// WebGL2 static GLB material preview. Embedded textures only; original file never rewritten.
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aUV0;
layout(location=3) in vec2 aUV1;
layout(location=4) in vec4 aColor;
uniform vec3 uCenter,uRight,uUp,uView;
uniform vec2 uScale;
uniform float uDepth;
out vec3 vPos,vNormal;
out vec2 vUV0,vUV1;
out vec4 vColor;
void main(){vec3 p=aPos-uCenter;vPos=p;vNormal=aNormal;vUV0=aUV0;vUV1=aUV1;vColor=aColor;gl_Position=vec4(dot(p,uRight)*uScale.x,dot(p,uUp)*uScale.y,-dot(p,uView)*uDepth,1.0);}`;
const fragment=`#version 300 es
precision highp float;
in vec3 vPos,vNormal;
in vec2 vUV0,vUV1;
in vec4 vColor;
out vec4 outColor;
uniform vec3 uView,uEmissive;
uniform vec4 uBase;
uniform float uMetal,uRough,uNormalScale,uOcclusion,uAlphaCut,uUnlit,uGray;
uniform int uAlphaMode;
uniform sampler2D uBaseTex,uMRTex,uNormalTex,uEmissiveTex,uAOTex;
uniform int uBaseOn,uMROn,uNormalOn,uEmissiveOn,uAOOn;
uniform vec4 uBaseMap,uMRMap,uNormalMap,uEmissiveMap,uAOMap;
uniform vec2 uBaseOpt,uMROpt,uNormalOpt,uEmissiveOpt,uAOOpt;
vec2 uv(vec4 m,vec2 o){vec2 p=(o.y>0.5?vUV1:vUV0)*m.xy;return mat2(cos(o.x),sin(o.x),-sin(o.x),cos(o.x))*p+m.zw;}
vec3 toLinear(vec3 c){return mix(c/12.92,pow((c+0.055)/1.055,vec3(2.4)),step(vec3(0.04045),c));}
vec3 toSRGB(vec3 c){c=max(c,vec3(0));return mix(12.92*c,1.055*pow(c,vec3(1.0/2.4))-0.055,step(vec3(0.0031308),c));}
vec3 normalMap(vec3 n,vec2 t){vec3 q1=dFdx(vPos),q2=dFdy(vPos);vec2 s1=dFdx(t),s2=dFdy(t);vec3 a=q1*s2.y-q2*s1.y,b=q2*s1.x-q1*s2.x;float d=s1.x*s2.y-s1.y*s2.x;if(abs(d)<1e-8||length(a)<1e-9||length(b)<1e-9)return n;vec3 tang=normalize(a*sign(d)),bitang=normalize(b*sign(d));vec3 map=texture(uNormalTex,t).xyz*2.0-1.0;map.xy*=uNormalScale;return normalize(mat3(tang,bitang,n)*map);}
void main(){
 vec4 base=uBase*vColor;if(uBaseOn==1){vec4 t=texture(uBaseTex,uv(uBaseMap,uBaseOpt));base*=vec4(toLinear(t.rgb),t.a);}
 if(uAlphaMode==1&&base.a<uAlphaCut)discard;float alpha=uAlphaMode==2?base.a:1.0;
 vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;if(uNormalOn==1)n=normalMap(n,uv(uNormalMap,uNormalOpt));
 float metallic=uMetal,rough=max(0.05,uRough);if(uMROn==1){vec4 t=texture(uMRTex,uv(uMRMap,uMROpt));metallic*=t.b;rough=max(0.05,rough*t.g);}
 float ao=1.0;if(uAOOn==1)ao=mix(1.0,texture(uAOTex,uv(uAOMap,uAOOpt)).r,uOcclusion);
 vec3 emiss=uEmissive;if(uEmissiveOn==1)emiss*=toLinear(texture(uEmissiveTex,uv(uEmissiveMap,uEmissiveOpt)).rgb);
 if(uGray>0.5){base.rgb=vec3(0.45);metallic=0.0;rough=0.65;emiss=vec3(0);}
 vec3 V=normalize(uView),L=normalize(vec3(0.40,0.85,0.35)),L2=normalize(vec3(-0.85,0.55,-0.30));
 float ndl=max(dot(n,L),0.0),ndl2=max(dot(n,L2),0.0);vec3 H=normalize(V+L),H2=normalize(V+L2);
 float shin=mix(150.0,5.0,rough),spec=pow(max(dot(n,H),0.0),shin)*ndl+0.4*pow(max(dot(n,H2),0.0),shin)*ndl2;
 float sky=0.45+0.25*max(n.y,0.0),nv=max(dot(n,V),0.0),fres=pow(1.0-nv,5.0);vec3 f0=mix(vec3(0.04),base.rgb,metallic);
 vec3 reflection=reflect(-V,n);float band=exp(-pow((reflection.y-0.52)/max(0.10,rough*0.9),2.0));vec3 env=mix(vec3(0.16,0.18,0.20),vec3(0.76,0.82,0.86),clamp(reflection.y*0.6+0.45,0.0,1.0));
 vec3 col=base.rgb*(1.0-metallic*0.68)*(sky+ndl*0.68+ndl2*0.28)*ao+f0*(0.5*spec+(0.24+band*0.55)*env)+env*fres*0.20+emiss;
 if(uUnlit>0.5&&uGray<0.5)col=base.rgb+emiss;outColor=vec4(clamp(toSRGB(col),0.0,1.0),alpha);
}`;
const texSlots=[['Base','baseColorTexture'],['MR','metallicRoughnessTexture'],['Normal','normalTexture'],['Emissive','emissiveTexture'],['AO','occlusionTexture']];
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const error=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error('WebGL shader: '+error);}return s;}
async function decode(image){
 const blob=new Blob([image.bytes],{type:image.mime});
 if(typeof createImageBitmap==='function'){try{return await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});}catch{}}
 const url=URL.createObjectURL(blob);try{return await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('內嵌貼圖無法解碼，請使用 PNG / JPEG / WebP。'));im.src=url;});}finally{URL.revokeObjectURL(url);}
}
export class GLBViewer{
 constructor(canvas){
  this.canvas=canvas;const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)throw Error('裝置不支援 WebGL2，無法顯示 GLB。');this.gl=gl;
  const vs=shader(gl,gl.VERTEX_SHADER,vertex),fs=shader(gl,gl.FRAGMENT_SHADER,fragment),program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL program '+gl.getProgramInfoLog(program));this.program=program;this.uniforms=new Map();this.items=[];this.maps=new Map();this.generation=0;
  this.white=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 }
 u(name){if(!this.uniforms.has(name))this.uniforms.set(name,this.gl.getUniformLocation(this.program,'u'+name));return this.uniforms.get(name);}
 clean(){const gl=this.gl;this.generation++;for(const item of this.items){gl.deleteVertexArray(item.vao);for(const b of item.buffers)gl.deleteBuffer(b);}for(const t of this.maps.values())gl.deleteTexture(t);this.items=[];this.maps.clear();this.model=null;}
 async load(model){
  this.clean();const generation=this.generation,gl=this.gl;const wanted=new Set();for(const item of model.primitives)for(const [,name] of texSlots){const info=item.material.pbrMetallicRoughness?.[name]||item.material[name];if(info)wanted.add(info.index);}
  for(const idx of wanted){
   const spec=model.textures[idx];if(!spec)throw Error('GLB texture 索引無效');
   const source=spec.extensions?.EXT_texture_webp?.source??spec.source;if(source===undefined||!model.images[source])throw Error('GLB 貼圖缺少可直接解碼的內嵌影像。');
   const im=await decode(model.images[source]);if(this.generation!==generation){im.close?.();return false;}
   const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(im.width>max||im.height>max){im.close?.();throw Error('貼圖超出裝置大小限制。');}
   const t=gl.createTexture();this.maps.set(idx,t);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);im.close?.();
   const s=model.samplers[spec.sampler]||{};gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,s.wrapS??gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,s.wrapT??gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,s.magFilter??gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,s.minFilter??gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  }
  if(this.generation!==generation)return false;
  for(const p of model.primitives){
   const vao=gl.createVertexArray(),buffers=[];gl.bindVertexArray(vao);
   for(const [i,arr,size] of [[0,p.positions,3],[1,p.normals,3],[2,p.uv0,2],[3,p.uv1,2],[4,p.colors,4]]){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,0,0);}
   const index=gl.createBuffer();buffers.push(index);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,p.indices,gl.STATIC_DRAW);this.items.push({vao,buffers,count:p.indices.length,material:p.material,center:p.center});
  }gl.bindVertexArray(null);this.model=model;return true;
 }
 draw(yaw,pitch,zoom,gray){
  const gl=this.gl,m=this.model,w=this.canvas.width,h=this.canvas.height;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!m)return;
  const co=Math.cos(yaw),si=Math.sin(yaw),cy=Math.cos(pitch),sy=Math.sin(pitch),right=[co,0,-si],up=[-si*sy,cy,-co*sy],view=[si*cy,sy,co*cy],center=m.bounds.min.map((x,i)=>(x+m.bounds.max[i])*.5),half=m.bounds.max.map((x,i)=>(x-m.bounds.min[i])*.5),extent=v=>v.reduce((s,x,i)=>s+Math.abs(x)*half[i],0),s=Math.min(w*.42/Math.max(1e-8,extent(right)),h*.37/Math.max(1e-8,extent(up)))*zoom;
  gl.useProgram(this.program);gl.uniform3fv(this.u('Center'),center);gl.uniform3fv(this.u('Right'),right);gl.uniform3fv(this.u('Up'),up);gl.uniform3fv(this.u('View'),view);gl.uniform2f(this.u('Scale'),s*2/w,s*2/h);gl.uniform1f(this.u('Depth'),.8/Math.max(1e-8,extent(view)));gl.uniform1f(this.u('Gray'),gray?1:0);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.depthMask(true);gl.frontFace(gl.CCW);
  const depth=i=>i.center.reduce((s,x,k)=>s+x*view[k],0);
  const opaque=this.items.filter(i=>i.material.alphaMode!=='BLEND'),transparent=this.items.filter(i=>i.material.alphaMode==='BLEND').sort((a,b)=>depth(a)-depth(b));
  const draw=item=>{
   const m=item.material,p=m.pbrMetallicRoughness||{},base=(p.baseColorFactor||[1,1,1,1]).slice(),emiss=(m.emissiveFactor||[0,0,0]).map(x=>x*(m.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1)),unlit=m.extensions?.KHR_materials_unlit!==undefined;
   gl.uniform4fv(this.u('Base'),base);gl.uniform3fv(this.u('Emissive'),emiss);gl.uniform1f(this.u('Metal'),p.metallicFactor??1);gl.uniform1f(this.u('Rough'),p.roughnessFactor??1);gl.uniform1f(this.u('NormalScale'),m.normalTexture?.scale??1);gl.uniform1f(this.u('Occlusion'),m.occlusionTexture?.strength??1);gl.uniform1f(this.u('AlphaCut'),m.alphaCutoff??.5);gl.uniform1i(this.u('AlphaMode'),m.alphaMode==='MASK'?1:m.alphaMode==='BLEND'?2:0);gl.uniform1f(this.u('Unlit'),unlit?1:0);
   if(m.doubleSided)gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);}
   for(let j=0;j<texSlots.length;j++){const [prefix,name]=texSlots[j],info=p[name]||m[name],t=info&&this.maps.get(info.index),x=info?.extensions?.KHR_texture_transform||{},scale=x.scale||[1,1],off=x.offset||[0,0];gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_2D,t||this.white);gl.uniform1i(this.u(prefix+'Tex'),j);gl.uniform1i(this.u(prefix+'On'),t?1:0);gl.uniform4f(this.u(prefix+'Map'),...scale,...off);gl.uniform2f(this.u(prefix+'Opt'),x.rotation||0,x.texCoord??info?.texCoord??0);}
   gl.bindVertexArray(item.vao);gl.drawElements(gl.TRIANGLES,item.count,gl.UNSIGNED_INT,0);
  };
  for(const i of opaque)draw(i);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const i of transparent)draw(i);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 }
}
