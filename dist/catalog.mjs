import {designFor} from './model-designs.mjs';
// Real-world vehicle names; original reference-informed, model-specific geometry.
// Colors are game approximations, not manufacturer paint-code matches.
export const COLORS=[
 ['珍珠白','#ecece5'],['冰川銀','#b6c1cb'],['石墨灰','#626c74'],['曜石黑','#262c32'],
 ['深海藍','#304e73'],['鋼鐵藍','#54798e'],['珊瑚紅','#a63b3a'],['酒紅','#702f43'],
 ['森林綠','#4d6b54'],['卡其棕','#9d886c'],['鈦金銅','#96724e'],['奶油米','#d8ceb5'],
 ['翠青','#527a79'],['霧灰紫','#777589'],['焦糖橙','#cb783e'],['檸檬黃','#e7ba39'],
 ['亮白','#f5f4ee'],['深紫','#484756'],['農用草綠','#78995e'],['工程黃','#eeb216'],['熾熱紅','#c2262c']
];
const B=(brand,model,trim=0,colors=[0,1,2,3,4,6])=>({brand,model,trim,colors});
// Exactly seven passenger brands, each represented by a single common Taiwan road model.
export const BRAND_CATALOG={
 passenger:[B('TOYOTA','COROLLA CROSS',0,[0,1,2,3,4,6,8,10]),B('HONDA','CR-V',1,[0,1,2,3,4,5,6]),{...B('MERCEDES','C-CLASS',2,[0,1,2,3,4,7,10]),label:'MERCEDES-BENZ C-CLASS · AMG C43'},B('BMW','3 SERIES',3,[3,0,1,2,4,6,8,14]),B('TESLA','MODEL 3',4,[0,1,2,3,4,6]),B('MAZDA','MAZDA3 5D',5,[0,1,2,3,4,6,7,12]),B('SUZUKI','SWIFT',6,[0,1,3,4,8,6,14,15]),{...B('SUZUKI','SWIFT 2-TONE',6,[20,6]),label:'SUZUKI SWIFT · 熾熱紅／黑頂',roofBlack:true},B('MG','HS',7,[0,1,2,6,3,4])],
 // Taxi shares the same Corolla Cross geometry; commercial and special vehicles
 // have no extra manufacturer identities.
 minitruck:[B('SUZUKI','CARRY',6,[0,1,3,4,5,8,16]),{...B('DAIHATSU','DELTA',7,[5,18,8,0,9]),label:'DAIHATSU DELTA（大發）'}],
 van:[B('TOYOTA','TOWN ACE VAN',0,[0,1,3,4,5,16])],
 taxi:[B('TOYOTA','COROLLA CROSS',0,[15])],
 delivery:[B('','輕型廂式貨車',0,[0,1,4,16])],
 truck:[B('','大型貨車',1,[0,1,4,16])],
 coach:[
  {...B('KAMALAN','BUS',5,[12]),label:'國道客運 · 葛瑪蘭客運',coachVariant:'kamalan'},
  {...B('CAPITAL','STAR',4,[4]),label:'國道客運 · 首都之星',coachVariant:'capital'},
  {...B('KUO-KUANG','COACH',0,[16]),label:'國道客運 · 國光客運',coachVariant:'kuokuang'}
 ],
 tank:[B('','M1A2T',0,[8])],
 police:[{...B('BMW','520I NHPB',0,[16]),label:'台灣國道警車 · BMW 520i 紅斑馬'}],
 engineering:[{...B('HINO','300 TMA',0,[19,15,16]),label:'台灣國道工程車 · HINO 300 緩撞車'}]
};
export const PASSENGER_MODELS=BRAND_CATALOG.passenger;
export const SMALL_COMMERCIAL_MODELS=[...BRAND_CATALOG.minitruck,...BRAND_CATALOG.van];
export function catalogFor(profile){return BRAND_CATALOG[profile]||PASSENGER_MODELS;}
export function branded(profile,index,colorIndex){
 const list=catalogFor(profile),b=list[((index%list.length)+list.length)%list.length];
 const i=Number.isInteger(colorIndex)?colorIndex:b.colors[Math.abs(index*7+3)%b.colors.length];
 const variant=[...b.brand+b.model].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0)%9,design=designFor({...b,profile});
 const dimensions=design?{length:design.length,width:design.width,height:design.height,wheelbase:design.wheelbase,...(profile==='taxi'?{}:{profile:design.profile})}:{};
 return {...b,...dimensions,variant,color:COLORS[i]?.[1]||COLORS[b.colors[0]][1],colorIndex:i};
}
