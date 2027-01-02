import {mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {BRAND_CATALOG,branded} from '../dist/catalog.mjs';
import {getVehicleMesh,getTankMesh,vehicleMats} from '../dist/vehicle-mesh.mjs';
import {meshToGLB} from '../dist/glb-model.mjs';

const out=process.argv[2]||'exports',dims={delivery:[6.8,2.13,2.71],truck:[10.5,2.45,3.4],coach:[11.8,2.47,3.5],tank:[7.2,2.87,2.55]};
await mkdir(out,{recursive:true});
const records=[];
for(const [profile,list] of Object.entries(BRAND_CATALOG)){
 if(profile==='taxi')continue;
 for(const [i,brand] of list.entries()){
  const c={...branded(profile,i),kind:profile==='tank'?'tank':profile==='coach'?'bus':profile==='delivery'||profile==='truck'||profile==='engineering'?'truck':'car'};
  if(!c.length){[c.length,c.width,c.height]=dims[profile];c.truck=c.kind==='truck';}
  const id=brand.brand==='MERCEDES'?'c43':!brand.brand?profile:(brand.brand+'-'+brand.model).toLowerCase().replace(/[^\w]+/g,'-').replace(/^-|-$/g,'');
  for(const revision of id==='c43'?['r1','r2','r3','r4']:id==='bmw-3-series'||id==='toyota-town-ace-van'?['baseline','r1']:id==='bmw-520i-nhpb'||id==='hino-300-tma'||id==='suzuki-swift-2-tone'?['r1']:id==='daihatsu-delta'||id==='tank'||id==='delivery'?['baseline','r2','r3']:id==='tesla-model-3'||id==='mazda-mazda3-5d'||id==='truck'||profile==='coach'?['baseline','r2']:['baseline']){
   c.reviewRevision=revision;
   const raw=c.kind==='tank'?getTankMesh(c,true):getVehicleMesh(c,true),mesh=c.kind==='tank'?{faces:[...raw.faces,...raw.turret]}:raw;
   const name=id+'-'+revision,dirt=id==='toyota-town-ace-van'&&revision==='r1'?.18:0,paint=(id==='toyota-town-ace-van'||id==='bmw-520i-nhpb')&&revision==='r1'?'#f5f4ee':id==='hino-300-tma'&&revision==='r1'?'#eeb216':id==='suzuki-swift-2-tone'&&revision==='r1'?'#c2262c':id==='mazda-mazda3-5d'&&revision==='r2'?'#a63b3a':(c.color||'#b6c1cb'),bytes=meshToGLB(mesh,paint,vehicleMats,name,{dirt});
   const file=name+'.glb',sha256=createHash('sha256').update(bytes).digest('hex'),triangles=mesh.faces.reduce((s,f)=>s+f.v.length-2,0);
   await writeFile(join(out,file),bytes);
   records.push({modelId:id,revision,file,sha256,triangles,status:id==='c43'&&revision==='r1'?'rejected':(id==='c43'&&revision==='r4')||(id==='bmw-3-series'&&revision==='r1')||(id==='bmw-520i-nhpb'&&revision==='r1')||(id==='hino-300-tma'&&revision==='r1')||(id==='suzuki-swift-2-tone'&&revision==='r1')||(id==='toyota-corolla-cross'&&revision==='baseline')||(id==='honda-cr-v'&&revision==='baseline')||(id==='tesla-model-3'&&revision==='baseline')||(id==='suzuki-swift'&&revision==='baseline')||(id==='mg-hs'&&revision==='baseline')||(id==='daihatsu-delta'&&revision==='r3')||(id==='toyota-town-ace-van'&&revision==='r1')||(id==='mazda-mazda3-5d'&&revision==='r2')||(id==='tank'&&revision==='r3')||(id==='truck'&&revision==='r2')||(id==='delivery'&&revision==='r3')||(profile==='coach'&&revision==='r2')?'approved':'pending'});
   console.log(file,triangles.toLocaleString(),'triangles');
  }
 }
}
await writeFile(join(out,'manifest.json'),JSON.stringify({source:'Game Alpha 1.9.7 / review candidates',generatedAt:new Date().toISOString(),models:records},null,2)+'\n');
console.log(records.length+' GLB revisions exported to '+out);
