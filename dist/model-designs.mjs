// Seven original model-specific body surface designs, none reuse a branded shell.
import cross from './models/corolla-cross.mjs';
import crv from './models/cr-v.mjs';
import cClass from './models/c-class.mjs';
import series3 from './models/3-series.mjs';
import model3 from './models/model-3.mjs';
import mazda3 from './models/mazda3-5d.mjs';
import swift from './models/swift.mjs';
import swift2Tone from './models/swift-2-tone.mjs';
import van from './models/town-ace-van.mjs';
import carry from './models/carry.mjs';
import delta from './models/daihatsu-delta.mjs';
import mgHs from './models/mg-hs.mjs';
import bmw520iNhpb from './models/bmw-520i-nhpb.mjs';
import hino300Tma from './models/hino-300-tma.mjs';
export const MODEL_DESIGNS=Object.freeze(Object.fromEntries([cross,crv,cClass,series3,model3,mazda3,swift,swift2Tone,carry,delta,van,mgHs,bmw520iNhpb,hino300Tma].map(d=>[d.brand+' '+d.model,Object.freeze({profile:'suv',...d})])));
export function designKey(v){return (v.brand||'')+' '+(v.model||'');}
export function designFor(v){return MODEL_DESIGNS[designKey(v)]||null;}
export function vehicleMeshKey(v,detail){return [designKey(v),v.profile||'sedan',v.kind,v.width,v.height,v.length,v.trim||0,v.emergency||'',v.reviewRevision||'',detail].join(':');}
