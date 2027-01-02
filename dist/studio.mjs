import {BRAND_CATALOG,branded} from './catalog.mjs';
import {designFor} from './model-designs.mjs';
import {getVehicleMesh,getTankMesh,vehicleMats} from './vehicle-mesh.mjs';
import {rasterVehicle,drawRaster} from './vehicle-raster.mjs';
import {parseGLB,meshToGLB} from './glb-model.mjs';
import {GLBViewer} from './glb-viewer.mjs';
import {allModels,putModel,sha256} from './model-storage.mjs';
const $=s=>document.querySelector(s), el=id=>document.getElementById(id);
const groups={passenger:'乘用車',minitruck:'小貨車',van:'箱型車',delivery:'貨車',truck:'貨車',coach:'客運',tank:'特殊車輛',police:'警用車輛',engineering:'工程車輛'};
const dims={delivery:[6.8,2.13,2.71],truck:[10.5,2.45,3.4],coach:[11.8,2.47,3.5],tank:[7.2,2.87,2.55]};
const cars=[];
for(const [profile,list] of Object.entries(BRAND_CATALOG)){
 if(profile==='taxi')continue;
 list.forEach((m,i)=>{
  const id=(m.brand+'-'+m.model).toLowerCase().replace(/[^\w]+/g,'-').replace(/^-|-$/g,'')||profile;
  const car={...branded(profile,i),kind:profile==='tank'?'tank':profile==='coach'?'bus':profile==='delivery'||profile==='truck'||profile==='engineering'?'truck':'car'};
  if(!car.length){[car.length,car.width,car.height]=dims[profile];car.truck=car.kind==='truck';}
  const c43=m.brand==='MERCEDES',bmw3=m.brand==='BMW'&&m.model==='3 SERIES',nhpb=profile==='police',engTma=profile==='engineering',swift2Tone=m.brand==='SUZUKI'&&m.model==='SWIFT 2-TONE',corollaCross=m.brand==='TOYOTA'&&m.model==='COROLLA CROSS',crv=m.brand==='HONDA'&&m.model==='CR-V',swift=m.brand==='SUZUKI'&&m.model==='SWIFT',mgHs=m.brand==='MG'&&m.model==='HS',townAceVan=m.brand==='TOYOTA'&&m.model==='TOWN ACE VAN',mazda3=m.brand==='MAZDA',m3=m.brand==='TESLA',delta=m.brand==='DAIHATSU',carry=m.brand==='SUZUKI'&&m.model==='CARRY',deliveryTruck=profile==='delivery',heavyTruck=profile==='truck',tank=profile==='tank',kamalan=m.coachVariant==='kamalan',capital=m.coachVariant==='capital',kuokuang=m.coachVariant==='kuokuang',name=c43?'Mercedes-AMG C43':m.label||[m.brand,m.model].filter(Boolean).join(' ');
  const revisions=c43?[{id:'r4',label:'R4 · W206 比例重塑版（已核准）',note:'W206 AMG C43：重塑高腰線與寬肩座艙收腰、A 型直瀑水箱護罩、L 型日行燈頭燈與雙片楔形尾燈'},{id:'r3',label:'R3 · 依實車照微調',note:'W206：同色後視鏡、全圈鍍鉻窗框、黑全景頂、深框直瀑水箱罩'},{id:'r2',label:'R2 · 候選版',note:'W206：重做車頂、窗框、C 柱與車身比例'},{id:'r1',label:'R1 · 原遊戲版（已退回）',note:'原遊戲模型，輪廓太近似 Model 3'}]:bmw3?[{id:'r1',label:'R1 · G20 LCI 重塑版（已核准）',note:'G20 LCI M Sport：重做三廂比例、長車頭、窗框與 Hofmeister kink C 柱、3D 雙腎水箱罩與 LCI 燈組，預設曜石黑'},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:nhpb?[{id:'r1',label:'R1 · BMW 520i (G60) 紅斑馬（已核准）',note:'內政部警政署國道公路警察局 2024 世代 BMW 520i (G60) 巡邏車：5.060×1.900×1.515m、非 M Sport 警規保桿與 18 吋五輻雙肋鋁圈、經典紅斑馬紅白斜紋塗裝、警徽與 981 編號、車頂紅藍 LED 警示燈'}]:engTma?[{id:'r1',label:'R1 · HINO 300 緩撞車／蠍子車（已核准）',note:'高公局國道施工警戒緩撞車：HINO 300 XZU710 寬體底盤（9.20×2.38×3.45m）、黃色工程車身與橙白山形斜紋反光、雙層弧形鋁管 Scorpion II 緩撞墊、高架 LED 箭頭導引板（<<<）與車頂琥珀警示燈'}]:swift2Tone?[{id:'r1',label:'R1 · 熾熱紅／黑頂 2-Tone（已核准）',note:'2024 四代 Suzuki Swift Hybrid 雙色黑頂版（3.860×1.735×1.480m）：熾熱紅（#c2262c）車身搭配曜石黑亮面車頂、黑化車柱、黑色尾翼與黑色後視鏡蓋'}]:corollaCross?[{id:'baseline',label:'原遊戲版 · Alpha 1.9.7（已核准）',note:'2025 小改款 Corolla Cross HYBRID 旗艦（計程車共用幾何）'}]:crv?[{id:'baseline',label:'原遊戲版 · Alpha 1.9.7（已核准）',note:'Honda CR-V 原遊戲幾何（已核准）'}]:townAceVan?[{id:'r1',label:'R1 · 台灣 5 人座廂型車重塑版（已核准）',note:'台灣和泰 S403M 5 人座 TSS：4.045×1.665×1.930m、短鼻高頂方正輪廓、三片大側窗與雙滑門滑軌、車身同色保桿、LED 頭燈與前保桿日行燈、直立尾燈、14 吋五爪雙色鋁圈與輕微路面髒污（18%）',dirt:.18},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:mazda3?[{id:'r2',label:'R2 · BP 實車照重塑版（已核准）',note:'BP 4代掀背：重塑長車頭鯊魚鼻、黑化魂動之翼與五角網格水箱罩、圓環LED頭燈、極簡雙側窗與厚實無接縫C柱、黑尾翼、四圓環尾燈與下移後牌照'},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:m3?[{id:'baseline',label:'原遊戲版 · Alpha 1.9.7（已核准）',note:'2024 Model 3 Highland 原遊戲幾何（對比 R2 後核准此版）'},{id:'r2',label:'R2 · Highland 實車照微調',note:'細長L勾頭燈、無前牌光滑車頭、C型蟹螯尾燈、黑鴨尾與拱形擴散器'}]:swift?[{id:'r2-red',label:'R2 · 預設紅車色版（已核准）',note:'Suzuki Swift 原版幾何＋預設珊瑚紅（#a63b3a）'},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7（已核准）',note:'Suzuki Swift 原遊戲幾何（已核准）'}]:mgHs?[{id:'baseline',label:'原遊戲版 · 2025 MG HS Trophy（已核准）',note:'2025 MG HS 1.5T / 2.0T Trophy（預設曜石黑 #262c32）'}]:delta?[{id:'r3',label:'R3 · 農字置中＋車身髒污做舊（已核准）',note:'車頭「農」字置中放大，新增泥汙、灰塵、鏽斑與做舊貨斗細節'},{id:'r2',label:'R2 · 修正車頭「農」字筆畫',note:'移除錯誤艹頭，改為正確 13 畫「農」（曲+辰）'},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:carry?[{id:'r2-weathered',label:'R2 · 做舊髒污版（已核准）',note:'2025 Suzuki Carry：加入車身泥濺、貨台磨損微鏽、輪胎泥灰與前擋雨刷積塵',dirt:.65},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:deliveryTruck?[{id:'r3',label:'R3 · FUSO Canter 堅達 5t 重度舊化髒污版（已核准）',note:'堅達 5t 物流車做舊：駕駛室泥濺與鏽斑、導流板隧道燻黑、貨廂四層輪濺泥垢與雨痕流漬、後門排氣黑煙、髒污升降尾門與泥塵雙胎'},{id:'r2',label:'R2 · FUSO Canter 堅達 5t 廂式物流車',note:'Black Belt 車頭、導流板、冷凍機組、瓦楞貨廂＋側門、雙開後門鎖桿、油壓升降尾門、兩側防捲入護欄與後雙輪'},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:heavyTruck?[{id:'r2',label:'R2 · FUSO Super Great 26t 舊化版（已核准）',note:'6×4 26 噸廂式大貨車：修正前懸 1.40m 與後雙軸距 1.36m（消除穿模），重做平頭駕駛室、Black Belt 水箱罩、導流罩、底盤防捲入護欄、雙胎與國道舊化髒污'},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:kamalan?[{id:'r2',label:'R2 · 葛瑪蘭 baseline 細節強化＋真實比例版（已核准）',note:'沿用 baseline 亮天藍與大龜山島彩繪／內裝，拉回 12.20×2.50×3.74m（6.0m 軸距＋後雙胎），修 A 柱轉角、加六葉風扇／雨槽／DRL／照地鏡／LED 行先／底盤細節／專屬車尾與極淡舊化',dims:[12.2,2.5,3.74]},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:capital?[{id:'r2',label:'R2 · 首都之星 baseline 細節強化＋真實比例版（已核准）',note:'沿用 baseline 亮藍與大金星流星弧／內裝，拉回 12.10×2.50×3.68m（6.0m 軸距＋後雙胎），修前角折痕、加六葉風扇／雨槽／DRL／照地鏡／車尾小金星與 LED 行先／底盤細節與極淡舊化',dims:[12.1,2.5,3.68]},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:kuokuang?[{id:'r2',label:'R2 · 國光客運 baseline 細節強化＋真實比例版（已核准）',note:'沿用 baseline 純白與紫藍波浪（加紅邊）／高頂冷氣，拉回 12.10×2.50×3.75m（6.1m 軸距＋後雙胎），修左側中門 Bug 改為右中門＋左後安全門，加散熱後柵／四格直立尾燈／底盤細節與極淡舊化',dims:[12.1,2.5,3.75]},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:tank?[{id:'r3',label:'R3 · 戰損＋實戰泥汙做舊（已核准）',note:'缺損/破洞側裙、砲塔跳彈彈痕與焦黑燻痕、砲口硝煙、渦輪排氣黑煙、全車泥汙與刮漆露鐵'},{id:'r2',label:'R2 · 國軍 M1A2T 實車比例重製',note:'7.93m車體/9.77m含砲管/3.66m寬、非對稱砲塔、LP-CROWS、CITV、GPS、120mm L/44長砲管、7對路輪與北約三色迷彩'},{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}]:[{id:'baseline',label:'原遊戲版 · Alpha 1.9.7',note:'現有模型獨立審查，不代表已驗收'}];
  cars.push({id:c43?'c43':!m.brand?profile:id,profile,car,name,group:groups[profile],revisions});
 });
}
let selected=cars.find(c=>c.id==='c43')||cars[0],revision=selected.revisions[0],record={},localAvailable=true;
try{record=JSON.parse(localStorage.getItem('xueshan-vehicle-review-v1')||'{}')||{};}catch{localAvailable=false;}
const rk=()=>selected.id+'/'+revision.id;
const defaultStatus=(id,rev)=>id==='c43'&&rev==='r1'?'rejected':(id==='c43'&&rev==='r4')||(id==='bmw-3-series'&&rev==='r1')||(id==='bmw-520i-nhpb'&&rev==='r1')||(id==='hino-300-tma'&&rev==='r1')||(id==='suzuki-swift-2-tone'&&rev==='r1')||(id==='toyota-corolla-cross'&&rev==='baseline')||(id==='honda-cr-v'&&rev==='baseline')||(id==='tesla-model-3'&&rev==='baseline')||(id==='suzuki-swift'&&(rev==='r2-red'||rev==='baseline'))||(id==='mg-hs'&&rev==='baseline')||(id==='daihatsu-delta'&&rev==='r3')||(id==='toyota-town-ace-van'&&rev==='r1')||(id==='mazda-mazda3-5d'&&rev==='r2')||(id==='suzuki-carry'&&rev==='r2-weathered')||(id==='tank'&&rev==='r3')||(id==='truck'&&rev==='r2')||(id==='delivery'&&rev==='r3')||(id==='kamalan-bus'&&rev==='r2')||(id==='capital-star'&&rev==='r2')||(id==='kuo-kuang-coach'&&rev==='r2')?'approved':'pending';
const labels={pending:'待審',rejected:'已退回',approved:'已核准・待整合'};
const read=()=>record[rk()]||{status:defaultStatus(selected.id,revision.id),feedback:selected.id==='c43'&&revision.id==='r1'?'車身太像 Model 3，不通過。':selected.id==='c43'&&revision.id==='r4'?'車主於 2027-01-01 核准 W206 AMG C43 R4 比例重塑版，待另行指示整合至遊戲。':selected.id==='bmw-3-series'&&revision.id==='r1'?'車主於 2027-01-01 核准 BMW 3 Series G20 LCI R1（側面三廂修正、3D 雙腎放大 15%、預設曜石黑），待另行指示整合至遊戲。':selected.id==='bmw-520i-nhpb'&&revision.id==='r1'?'車主於 2027-01-02 核准台灣國道警車 BMW 520i (G60) 紅斑馬 R1，待另行指示整合至遊戲。':selected.id==='hino-300-tma'&&revision.id==='r1'?'車主於 2027-01-02 核准台灣國道工程車 HINO 300 緩撞車（蠍子車）R1，待另行指示整合至遊戲。':selected.id==='suzuki-swift-2-tone'&&revision.id==='r1'?'車主於 2027-01-02 核准 SUZUKI SWIFT 熾熱紅／黑頂 2-Tone R1（#c2262c 車身＋曜石黑車頂、尾翼與後視鏡蓋），待另行指示整合至遊戲。':selected.id==='toyota-corolla-cross'&&revision.id==='baseline'?'車主於 2027-01-01 核准 TOYOTA COROLLA CROSS baseline（計程車共用幾何），待另行指示整合至遊戲。':selected.id==='honda-cr-v'&&revision.id==='baseline'?'車主於 2027-01-01 核准 HONDA CR-V baseline，待另行指示整合至遊戲。':selected.id==='tesla-model-3'&&revision.id==='baseline'?'車主於 2027-01-01 對比 R2 後核准 TESLA MODEL 3 baseline，待另行指示整合至遊戲。':selected.id==='suzuki-swift'&&(revision.id==='r2-red'||revision.id==='baseline')?'車主於 2027-01-01 核准 SUZUKI SWIFT（預設珊瑚紅 #a63b3a），待另行指示整合至遊戲。':selected.id==='mg-hs'&&revision.id==='baseline'?'車主於 2027-01-01 核准 MG HS Trophy baseline（預設曜石黑 #262c32），待另行指示整合至遊戲。':selected.id==='daihatsu-delta'&&revision.id==='r3'?'車主於 2027-01-01 核准 DAIHATSU DELTA R3（置中 13 畫農字＋泥塵鏽斑做舊、預設鋼鐵藍 #54798e），待另行指示整合至遊戲。':selected.id==='toyota-town-ace-van'&&revision.id==='r1'?'車主於 2027-01-02 核准台灣和泰版 TOYOTA TOWN ACE VAN R1（S403M 5 人座三片側窗、同色保桿、前保桿 LED 日行燈、輕微路面髒污 18%、預設雪貂白），待另行指示整合至遊戲。':selected.id==='mazda-mazda3-5d'&&revision.id==='r2'?'車主於 2027-01-02 核准 MAZDA MAZDA3 5D BP 4代掀背 R2 實車照重塑版（預設珊瑚紅 #a63b3a），待另行指示整合至遊戲。':selected.id==='suzuki-carry'&&revision.id==='r2-weathered'?'車主於 2027-01-01 核准做舊髒污版（65%），待另行指示整合至遊戲。':selected.id==='tank'&&revision.id==='r3'?'車主於 2027-01-01 核准 M1A2T R3 戰損＋泥汙做舊版，待另行指示整合至遊戲。':selected.id==='truck'&&revision.id==='r2'?'車主於 2027-01-01 核准大型貨車 R2（FUSO Super Great 26t 6×4 國道舊化版），待另行指示整合至遊戲。':selected.id==='delivery'&&revision.id==='r3'?'車主於 2027-01-01 核准輕型廂式貨車 R3（FUSO Canter 堅達 5t 重度舊化髒污版），待另行指示整合至遊戲。':selected.id==='kamalan-bus'&&revision.id==='r2'?'車主於 2027-01-02 核准葛瑪蘭客運 R2（沿用 baseline 配色與大龜山島彩繪＋細節強化＋12.20×2.50×3.74m 真實比例＋極淡舊化），待另行指示整合至遊戲。':selected.id==='capital-star'&&revision.id==='r2'?'車主於 2027-01-02 核准首都之星 R2（沿用 baseline 配色與大金星流星弧＋細節強化＋12.10×2.50×3.68m 真實比例＋極淡舊化），待另行指示整合至遊戲。':selected.id==='kuo-kuang-coach'&&revision.id==='r2'?'車主於 2027-01-02 核准國光客運 R2（沿用 baseline 紅紫藍波浪＋修復右中門與左後安全門＋細節強化＋12.10×2.50×3.75m 真實比例＋極淡舊化），待另行指示整合至遊戲。':''};
const save=patch=>{record[rk()]={...read(),...patch,updatedAt:new Date().toISOString()};try{localStorage.setItem('xueshan-vehicle-review-v1',JSON.stringify(record));}catch{localAvailable=false;}updateReview();renderList();};
let yaw=.67,pitch=.29,zoom=1,gray=false,mesh=null,raf=0,loadSerial=0,paint='#f5f4ee',userRefs={};
const canvas=el('vehicle'),ctx=canvas.getContext('2d'),stage=el('stage'),glbCanvas=el('glbCanvas');
let viewer=null,glbModel=null,ready=false,importing=false;
function message(text='',error=false){el('importMessage').textContent=text;el('importMessage').classList.toggle('error',error);}
function updateDimensions(){
 if(revision.external&&revision.entry.bounds){
  const {min,max}=revision.entry.bounds,sz=max.map((v,i)=>v-min[i]),swap=(revision.entry.orientation||0)%2!==0;
  el('dimensions').textContent=[sz[swap?0:2],sz[swap?2:0],sz[1]].map(v=>v.toFixed(2)).join(' × ')+' m';
 }else el('dimensions').textContent=(revision.dims||[selected.car.length,selected.car.width,selected.car.height]).map(v=>v.toFixed(2)).join(' × ')+' m';
}
function revisionOptions(){el('revision').replaceChildren(...selected.revisions.map(r=>new Option(r.label,r.id)));el('revision').value=revision.id;}
function asRevision(entry){return {id:'glb-'+entry.hash,label:'GLB · '+entry.fileName,note:'外部候選 · '+(entry.size/1048576).toFixed(2)+' MB · '+entry.hash.slice(0,10),external:true,entry};}
function register(entry){
 const m=cars.find(c=>c.id===entry.modelId);if(!m)return null;
 const existing=m.revisions.find(r=>r.id==='glb-'+entry.hash);if(existing)return existing;
 const r=asRevision(entry);m.revisions.unshift(r);return r;
}
async function restore(){
 try{const entries=await allModels();entries.sort((a,b)=>(a.addedAt||'').localeCompare(b.addedAt||'')).forEach(register);renderList();revisionOptions();if(entries.length)message('已恢復 '+entries.length+' 個本機 GLB 候選版本');}
 catch{message('此瀏覽器無法讀取本機模型庫，仍可匯入本次候選。',true);}
}
async function importFiles(files){
 if(importing||!files.length)return;importing=true;el('importGLB').disabled=true;const target=selected;let newest=null,ok=0,errors=[];
 for(const file of files){
  try{
   if(!file.name.toLowerCase().endsWith('.glb'))throw Error('只接受 .glb 檔案');
   if(file.size>100*1024*1024)throw Error('單檔超過 100 MB');
   message('正在讀取 '+file.name+'…');
   const bytes=await file.arrayBuffer(),hash=await sha256(bytes);
   let r=target.revisions.find(r=>r.id==='glb-'+hash);
   if(!r){const model=parseGLB(bytes);const entry={key:target.id+'/'+hash,modelId:target.id,hash,fileName:file.name,size:file.size,blob:file,bounds:model.bounds,triangles:model.triangles,orientation:0,addedAt:new Date().toISOString()};
    try{await putModel(entry);entry.persisted=true;}catch{entry.persisted=false;errors.push(file.name+'：本機儲存空間不足，僅保留至本頁關閉');}
    r=register(entry);
   }
   newest=r;ok++;
  }catch(e){errors.push(file.name+'：'+e.message);}
 }
 importing=false;el('importGLB').disabled=false;renderList();if(selected===target&&newest){revision=newest;revisionOptions();setView('three');updateRevision();}
 message((ok?'已加入 '+ok+' 個 GLB 候選。':'')+(errors.length?' '+errors.join('；'):' 模型僅保存於目前瀏覽器。'),errors.length>0);
}
el('importGLB').onclick=()=>el('glbInput').click();
el('glbInput').onchange=e=>{const files=[...e.target.files];e.target.value='';importFiles(files);};
el('orientGLB').onclick=async()=>{
 if(!revision.external)return;
 const entry=revision.entry;entry.orientation=((entry.orientation||0)+1)%4;updateDimensions();schedule();
 try{await putModel(entry);}catch{message('車頭校正只保留於本次頁面。',true);}
};

function rebuild(){
 const c={...selected.car,reviewRevision:revision.id, color:paint};
 if(c.kind==='tank'){const t=getTankMesh(c,true),faces=[...t.faces,...t.turret];mesh={faces,triangleCount:faces.reduce((s,f)=>s+f.v.length-2,0)};}
 else mesh=getVehicleMesh(c,true);
 el('triangles').textContent=mesh.triangleCount.toLocaleString()+' 面';el('loading').hidden=true;ready=true;el('approve').disabled=false;el('exportGLB').disabled=false;schedule();
}
function renderList(){
 const list=el('modelList');list.replaceChildren();
 let last='';
 for(const m of cars){
  if(m.group!==last){const title=document.createElement('div');title.className='category-label';title.textContent=m.group;list.append(title);last=m.group;}
  const button=document.createElement('button');button.className='model'+(m===selected?' selected':'');button.type='button';
  const cell=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=m.name;small.textContent=m.car.kind==='car'?designFor(m.car)?.year||m.group:m.group;cell.append(strong,small);
  const dot=document.createElement('span');const r=m.revisions[0].id;dot.className='dot '+(record[m.id+'/'+r]?.status||defaultStatus(m.id,r));button.append(cell,dot);button.onclick=()=>selectModel(m);list.append(button);
 }el('mobileModel').value=selected.id;el('count').textContent=cars.length+' 款';
}
function updateReview(){
 const data=read();el('status').textContent=labels[data.status];el('status').className='status '+data.status;el('reviewId').textContent=revision.id.toUpperCase();
 el('reviewNote').textContent=(localAvailable?(data.status==='approved'?'此版本已核准，尚未整合至遊戲。':'審查結果保存在此瀏覽器；核准不會自動部署到遊戲。'):'此瀏覽器無法永久保存；請匯出審查紀錄。');
}
function updateRef(){
 const id=selected.id,url=userRefs[id]||null;el('refImage').hidden=!url;el('refEmpty').hidden=!!url;
 if(url)el('refImage').src=url;el('refCaption').textContent=userRefs[id]?'本次上傳的參考照片（此頁暫存）':'';
}
function updateRevision(){
 el('subtitle').textContent=revision.note;el('feedback').value=read().feedback||'';updateReview();mesh=null;glbModel=null;ready=false;viewer?.clean();glbCanvas.hidden=true;
 el('paint').disabled=!!revision.external;el('orientGLB').hidden=!revision.external;el('approve').disabled=true;el('exportGLB').disabled=true;
 el('wire').setAttribute('aria-pressed',String(gray=false));updateDimensions();
 el('loading').textContent='載入車型中…';el('loading').hidden=false;el('triangles').textContent='—';const seq=++loadSerial,rev=revision;
 schedule();
 requestAnimationFrame(async()=>{if(seq!==loadSerial)return;try{
  if(!rev.external){rebuild();return;}
  const bytes=await rev.entry.blob.arrayBuffer();if(seq!==loadSerial)return;const model=parseGLB(bytes);if(seq!==loadSerial)return;
  viewer??=new GLBViewer(glbCanvas);if(!(await viewer.load(model))||seq!==loadSerial)return;
  glbModel=model;glbCanvas.hidden=false;rev.entry.bounds=model.bounds;updateDimensions();
  el('triangles').textContent=model.triangles.toLocaleString()+' 面';el('loading').hidden=true;ready=true;el('approve').disabled=false;el('exportGLB').disabled=false;schedule();
 }catch(e){if(seq!==loadSerial)return;el('loading').textContent='模型載入失敗：'+e.message;console.error(e);}});
}
function selectModel(m){
 selected=m;revision=m.revisions[0];paint=m.id==='c43'||m.id==='toyota-town-ace-van'||m.id==='bmw-520i-nhpb'?'#f5f4ee':m.id==='hino-300-tma'?'#eeb216':m.id==='suzuki-swift-2-tone'?'#c2262c':m.id==='mazda-mazda3-5d'?'#a63b3a':m.car.color||'#b6c1cb';el('paint').value=paint;
 el('category').textContent=m.group;el('name').textContent=m.name;el('dimensions').textContent=[m.car.length,m.car.width,m.car.height].map(v=>v.toFixed(2)).join(' × ')+' m';
 revisionOptions();
 updateRef();renderList();setView('three');updateRevision();
}
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});}
function draw(){
 const w=canvas.width,h=canvas.height;if(!w||!h)return;
 const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#d2dadb');bg.addColorStop(.6,'#b1babb');bg.addColorStop(1,'#788788');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 if(glbModel&&viewer){
  ctx.save();ctx.translate(w*.5,h*.70);ctx.scale(1,.19);const radius=w*.37,shadow=ctx.createRadialGradient(0,0,0,0,0,radius);shadow.addColorStop(0,'#17252648');shadow.addColorStop(1,'#34484a00');ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.restore();
  viewer.draw(yaw+(revision.entry.orientation||0)*Math.PI/2,pitch,zoom,gray);return;
 }
 if(!mesh)return;
 const co=Math.cos(yaw),si=Math.sin(yaw),cy=Math.cos(pitch),sy=Math.sin(pitch);
 const raw=([x,y,z])=>[-x*co+z*si,(x*si+z*co)*sy-y*cy,x*si*cy+z*co*cy+y*sy];
 let lo=[Infinity,Infinity],hi=[-Infinity,-Infinity];for(const f of mesh.faces)for(const p of f.v){const q=raw(p);for(let i=0;i<2;i++){lo[i]=Math.min(lo[i],q[i]);hi[i]=Math.max(hi[i],q[i]);}}
 const s=Math.min(w*.83/(hi[0]-lo[0]),h*.74/(hi[1]-lo[1]))*zoom,ox=w*.5-(lo[0]+hi[0])*s*.5,oy=h*.46-(lo[1]+hi[1])*s*.5;
 const project=p=>{const q=raw(p);return [ox+q[0]*s,oy+q[1]*s,q[2]];};
 ctx.save();ctx.translate(ox,oy);ctx.scale(1,Math.max(.16,sy*.63));const shadowR=Math.max(70,Math.min(w*.47,(hi[0]-lo[0])*s*.55));const shadow=ctx.createRadialGradient(0,0,0,0,0,shadowR);shadow.addColorStop(0,'#17252660');shadow.addColorStop(.65,'#26373934');shadow.addColorStop(1,'#34484a00');ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(0,0,shadowR,shadowR*.75,0,0,Math.PI*2);ctx.fill();ctx.restore();
 drawRaster(ctx,rasterVehicle(mesh,{...selected.car,color:gray?'#a7a7a5':paint},project,vehicleMats,{view:[si*cy,sy,co*cy],power:1.16,viewport:[w,h],maxDimension:1200,maxPixels:600000,dirt:gray?0:(revision.dirt||0)}));
}
function resize(){const scale=Math.min(devicePixelRatio||1,1.5),r=stage.getBoundingClientRect();canvas.width=Math.max(1,Math.round(r.width*scale));canvas.height=Math.max(1,Math.round(r.height*scale));glbCanvas.width=canvas.width;glbCanvas.height=canvas.height;schedule();}
new ResizeObserver(resize).observe(stage);
const views={three:[.67,.29],front:[0,.07],side:[Math.PI/2,.035],rear:[Math.PI,.07],rear3:[Math.PI+.67,.29],top:[0,Math.PI/2-.01]};
function setView(id){[yaw,pitch]=views[id];zoom=1;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===id));schedule();}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
const clearViews=()=>document.querySelectorAll('[data-view]').forEach(b=>b.classList.remove('active'));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),zoomBy=f=>{zoom=clamp(zoom*f,.65,2.4);schedule();};
el('zoomIn').onclick=()=>zoomBy(1.16);el('zoomOut').onclick=()=>zoomBy(1/1.16);el('reset').onclick=()=>setView('three');
let points=new Map();canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);});
canvas.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;let p=points.get(e.pointerId);if(points.size===2){const other=[...points].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(p[0]-other[0],p[1]-other[1])||1,b=Math.hypot(e.clientX-other[0],e.clientY-other[1])||1;zoomBy(b/a);}else{yaw+=(e.clientX-p[0])*.012;pitch=clamp(pitch-(e.clientY-p[1])*.009,-.1,Math.PI/2-.01);clearViews();schedule();}points.set(e.pointerId,[e.clientX,e.clientY]);});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>points.delete(e.pointerId));
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0015));},{passive:false});
el('paint').oninput=e=>{paint=e.target.value;gray=false;el('wire').setAttribute('aria-pressed','false');schedule();};el('wire').onclick=()=>{gray=!gray;el('wire').setAttribute('aria-pressed',String(gray));schedule();};
el('mobileModel').replaceChildren(...cars.map(c=>new Option(c.name,c.id)));el('mobileModel').onchange=e=>selectModel(cars.find(c=>c.id===e.target.value));
el('revision').onchange=e=>{revision=selected.revisions.find(r=>r.id===e.target.value);updateRevision();};
el('feedback').oninput=e=>save({feedback:e.target.value});
for(const [id,status] of [['pending','pending'],['reject','rejected'],['approve','approved']])el(id).onclick=()=>{if(status==='approved'&&!ready)return;save({status,feedback:el('feedback').value});};
el('refInput').onchange=e=>{const f=e.target.files?.[0];if(!f)return;if(userRefs[selected.id])URL.revokeObjectURL(userRefs[selected.id]);userRefs[selected.id]=URL.createObjectURL(f);updateRef();e.target.value='';};
function download(name,content,type){const blob=content instanceof Blob?content:new Blob([content],{type}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);}
el('exportReview').onclick=()=>download('vehicle-review.json',JSON.stringify({source:'Alpha 1.9.7',exportedAt:new Date().toISOString(),records:cars.flatMap(m=>m.revisions.map(r=>({modelId:m.id,name:m.name,revision:r.id,...(r.external?{format:'GLB',sha256:r.entry.hash,fileName:r.entry.fileName,orientationDegrees:(r.entry.orientation||0)*90,triangles:r.entry.triangles,bounds:r.entry.bounds}:{}),...(record[m.id+'/'+r.id]||{status:defaultStatus(m.id,r.id),feedback:''})})))},null,2),'application/json');
el('exportGLB').onclick=()=>{
 if(!ready)return;
 if(revision.external){download(revision.entry.fileName,revision.entry.blob,'model/gltf-binary');return;}
 if(mesh){const name=selected.id+'-'+revision.id;download(name+'.glb',meshToGLB(mesh,paint,vehicleMats,name,{dirt:revision.dirt||0}),'model/gltf-binary');}
};
glbCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(revision.external){ready=false;el('approve').disabled=true;el('loading').hidden=false;el('loading').textContent='顯示資源已中斷，請重新選擇模型。';}});
glbCanvas.addEventListener('webglcontextrestored',()=>{viewer=null;if(revision.external)updateRevision();});
selectModel(selected);restore();
