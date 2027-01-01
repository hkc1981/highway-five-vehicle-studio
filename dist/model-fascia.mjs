// Original parametric lamps, recesses and sculpted grille assemblies. Geometry, not photo decals.
// x is fraction of fascia half-width, y fraction of fascia height. Each feature has depth.
export function modelFascia(b,design,front,B,L,capY,detail){
 const side=front?1:-1,end=side*L/2, W=B*.84, Y=capY, z=end+side*.018;
 const poly=(p,m,d=.007)=>b.add(p.map(([x,y])=>[x*W,y*Y,z+side*d]),m,true);
 const quad=(x1,x2,y1,y2,m,d)=>poly([[x1,y1],[x2,y1],[x2,y2],[x1,y2]],m,d);
 const mirror=(p,m,d)=>{for(const s of [-1,1])poly(p.map(([x,y])=>[s*x,y]),m,d);};
 const recess=(p,trim='chromeDark')=>{
   poly(p,trim,.006);const cx=p.reduce((a,q)=>a+q[0],0)/p.length,cy=p.reduce((a,q)=>a+q[1],0)/p.length;
   const inner=p.map(([x,y])=>[cx+(x-cx)*.93,cy+(y-cy)*.90]);
   poly(inner,'grille',.014);
   if(detail){const y0=Math.min(...inner.map(q=>q[1])),y1=Math.max(...inner.map(q=>q[1]));
    // horizontal slats remain inside polygon by intersecting edges per Y.
    for(let i=1;i<=5;i++){const y=y0+(y1-y0)*i/6,xx=[];for(let k=0;k<inner.length;k++){const a=inner[k],c=inner[(k+1)%inner.length];if((a[1]<=y&&c[1]>y)||(c[1]<=y&&a[1]>y))xx.push(a[0]+(c[0]-a[0])*(y-a[1])/(c[1]-a[1]));}xx.sort((a,b)=>a-b);if(xx.length>=2)quad(xx[0]+.008,xx.at(-1)-.008,y-.008,y+.008,'grilleSlat',.020);}
   }
 };
 const trap=(w1,w2,y1,y2)=>[[-w1,y1],[w1,y1],[w2,y2],[-w2,y2]];
 const key=design?.grille||'lowerTrap';
 if(front){
  const lower=trap(.69,.81,.37,.25); // silhouette-specific bumper openings
  if(key!=='closed')poly(lower,'diffuser',.006);
  switch(key){
   case 'closed': recess(trap(.62,.52,.28,.39),'paintDark');break;
   case 'kidney':case 'kidneyTall':
    for(const s of[-1,1])recess([[s*.035,.53],[s*.39,.55],[s*.46,.68],[s*.37,.87],[s*.06,.88]],'chrome');break;
   case 'spindle':case 'luxury':
    recess(key==='luxury'?trap(.81,.88,.34,.88):[[-.69,.32],[.69,.32],[.36,.62],[.65,.90],[-.65,.90],[-.36,.62]],'chrome');break;
   case 'shield':recess([[-.47,.40],[.47,.40],[.72,.82],[.53,.88],[-.53,.88],[-.72,.82]],'chrome');break;
   case 'vMotion':
    recess([[-.43,.38],[.43,.38],[.72,.83],[-.72,.83]],'chrome');mirror([[.42,.41],[.72,.83],[.65,.84],[.36,.43]],'chrome',.023);break;
   case 'vw':
    recess(trap(.77,.73,.66,.80),'chromeDark');quad(-.76,.76,.785,.803,'chrome',.024);recess(trap(.56,.75,.29,.49),'paintDark');break;
   case 'volvo':case 'upright':
    recess(trap(.55,.63,.44,.87),'chrome');if(key==='volvo')poly([[-.49,.47],[-.44,.46],[.56,.85],[.49,.85]],'chrome',.024);break;
   case 'diamond':
    recess([[-.40,.45],[.40,.45],[.63,.72],[.54,.85],[-.54,.85],[-.63,.72]],'chromeDark');quad(-.51,.51,.65,.678,'chrome',.023);break;
   case 'parametric':
    recess([[-.58,.40],[.58,.40],[.94,.82],[.78,.90],[-.78,.90],[-.94,.82]],'grilleSlat');
    if(detail)for(const s of[-1,1])for(let i=0;i<4;i++)poly([[s*(.39+i*.095),.55],[s*(.46+i*.095),.60],[s*(.42+i*.095),.75],[s*(.35+i*.095),.70]],'chromeDark',.026);break;
   case 'rugged':
    recess([[-.63,.42],[.63,.42],[.73,.58],[.73,.84],[-.73,.84],[-.73,.58]],'chromeDark');quad(-.68,.68,.64,.70,'grilleSlat',.025);break;
   case 'smallHex':recess([[-.55,.38],[.55,.38],[.67,.64],[.43,.84],[-.43,.84],[-.67,.64]],'chromeDark');break;
   case 'small':recess(trap(.39,.49,.44,.69),'paintDark');break;
   case 'rectangle':recess(trap(.58,.58,.39,.82),'paintDark');break;
   case 'honeycomb':recess([[-.50,.52],[.50,.52],[.68,.77],[.56,.86],[-.56,.86],[-.68,.77]],'paintDark');break;
   default:recess(trap(.68,.49,.32,.66),'chromeDark');quad(-.53,.53,.79,.818,'grille',.020);
  }
 }else{
  quad(-.79,.79,.29,.40,'diffuser',.009);
  if(design?.style==='rugged'||design?.style==='boxy')quad(-.86,.86,.39,.45,'bumper',.015);
  if(detail){mirror([[.44,.29],[.78,.29],[.76,.34],[.45,.34]],'reflector',.019);}
 }
 const lamp=front?(design?.front||'sweep'):(design?.rear||'sweep'), lens=front?'head':'tail',led=front?'ledWhite':'ledRed';
 const emit=(p,accent=null)=>{
  mirror(p,'lampHousing',.027);
  const cx=p.reduce((a,q)=>a+q[0],0)/p.length,cy=p.reduce((a,q)=>a+q[1],0)/p.length;
  mirror(p.map(([x,y])=>[cx+(x-cx)*.93,cy+(y-cy)*.88]),lens,.035);
  if(accent)mirror(accent,led,.044);
 };
 const oval=(cx,cy,rx,ry,n=12)=>Array.from({length:n},(_,i)=>[cx+rx*Math.cos(i*2*Math.PI/n),cy+ry*Math.sin(i*2*Math.PI/n)]);
 switch(lamp){
  case 'thin':case 'narrow':emit([[.44,.81],[.99,.86],[.95,.96],[.48,.91]],[[.49,.865],[.94,.9],[.94,.925],[.50,.891]]);break;
  case 'bar':case 'glowbar':emit([[.43,.79],[.99,.78],[.97,.92],[.43,.92]],[[.46,.86],[.95,.84],[.95,.885],[.46,.90]]);quad(-.46,.46,.86,.90,lamp==='glowbar'?'lensRib':led,.042);break;
  case 'double':emit([[.46,.72],[.98,.76],[.97,.94],[.49,.93]]);for(const x of [.61,.84])mirror(oval(x,.84,.083,.065),'lensSilver',.041);break;
  case 'doubleBar':emit([[.45,.72],[.98,.72],[.98,.93],[.45,.93]]);for(const y of [.77,.89])mirror([[.49,y-.025],[.94,y-.025],[.94,y+.025],[.49,y+.025]],led,.045);break;
  case 'triple':emit([[.48,.73],[.98,.73],[.98,.94],[.48,.94]]);for(const x of [.59,.73,.87])mirror([[x-.045,.76],[x+.045,.76],[x+.03,.92],[x-.058,.92]],led,.046);break;
  case 'round':emit(oval(.77,.83,.225,.151),oval(.77,.83,.14,.082));break;
  case 'circles':emit([[.48,.71],[.97,.74],[.97,.95],[.48,.95]]);for(const x of [.61,.83])mirror(oval(x,.835,.098,.087),led,.047);break;
  case 'split':emit([[.45,.86],[.99,.84],[.99,.97],[.46,.97]],[[.48,.91],[.95,.90],[.95,.935],[.48,.95]]);emit([[.75,.47],[.97,.48],[.98,.73],[.77,.70]]);break;
  case 'pixels':for(const y of [.61,.77,.91])emit([[.77,y-.06],[.98,y-.06],[.94,y+.06],[.73,y+.05]]);break;
  case 'hammer':emit([[.52,.73],[.97,.73],[.97,.94],[.52,.94]],[[.55,.86],[.93,.86],[.93,.90],[.55,.90]]);mirror([[.76,.78],[.81,.78],[.81,.94],[.76,.94]],led,.045);break;
  case 'vertical':case 'pillar':
    emit([[.77,.54],[.98,.56],[.98,.98],[.77,.96]],[[.84,.58],[.93,.59],[.93,.94],[.84,.94]]);break;
  case 'cshape':case 'civic':emit([[.49,.75],[.99,.75],[.99,.96],[.48,.94]],[[.49,.89],[.94,.89],[.94,.94],[.49,.94]]);mirror([[.92,.76],[.97,.76],[.97,.91],[.92,.91]],led,.046);mirror([[.64,.76],[.96,.76],[.96,.81],[.64,.81]],led,.046);break;
  case 'lshape':emit([[.49,.80],[.87,.80],[.87,.63],[.99,.63],[.99,.95],[.49,.95]],[[.53,.865],[.94,.865],[.94,.925],[.53,.925]]);mirror([[.92,.65],[.96,.65],[.96,.89],[.92,.89]],led,.046);break;
  case 'fang':emit([[.42,.83],[.97,.89],[.99,.62],[.85,.61],[.83,.84],[.47,.79]],[[.45,.88],[.94,.92],[.96,.66],[.91,.66],[.89,.88],[.45,.84]]);quad(-.44,.44,.865,.899,led,.043);break;
  case 'arrow':case 'angular':case 'triangular':emit([[.47,.75],[.99,.83],[.96,.98],[.58,.91]],[[.51,.80],[.94,.86],[.94,.93],[.58,.87]]);break;
  case 'rectangle':emit([[.55,.72],[.98,.72],[.98,.92],[.55,.92]],[[.60,.79],[.94,.79],[.94,.84],[.60,.84]]);break;
  default:emit([[.44,.76],[.99,.80],[.97,.97],[.50,.93]],[[.48,.855],[.95,.89],[.95,.919],[.48,.887]]);
 }
 if(front&&design.shape.back!==undefined){
  // Wrap the lens onto the shoulder of the front wing; slender LED units and
  // larger rounded housings have different longitudinal footprints.
  const depth=['round','angular','sweep','arrow'].includes(lamp)?.073:lamp==='double'?.057:.039;
  const lo=lamp==='round'?.43:.53,hi=.92;
  for(const sign of[-1,1]){
   const q=(x,y,t)=>[sign*B*x,Y*y,end-t*L],a=q(lo,.967,-.005),c=q(.84,.96,-.004),d=q(.952,1.025,depth),e=q(.80,1.08,depth*.95);
   b.add([a,c,d,e],'lampHousing',true);
   b.add([q(lo+.028,.986,-.006),q(.826,.983,-.005),q(.938,1.039,depth*.94),q(.800,1.089,depth*.86)],'head',true);
   if(detail)b.add([q(.80,1.005,-.005),q(.84,1.008,-.005),q(.932,1.048,depth*.88),q(.90,1.054,depth*.87)],'ledWhite',true);
  }
 }
 if(!front){
  if(lamp==='pillar'){ // visible upward extension on tall square tailgates
   const A=design.shape.back,rb=design.shape.roofBack,roofHeight=Y/(design.shape.belt*.87);
   for(const s of[-1,1])b.add([[s*B*.82,Y*.94,end-.018],[s*B*.94,Y*.94,end+.07*L],[s*B*.78,roofHeight*.83,(A+(rb-A)*.40-.5)*L],[s*B*.71,roofHeight*.84,(A+(rb-A)*.58-.5)*L]],'tail',true);
  }
  else if(detail){ // corner wrap into the rear quarter panel; not floating past the side
   for(const s of[-1,1])b.add([[s*B*.82,Y*.76,end-.006],[s*B*.966,Y*.77,end+.07*L],[s*B*.966,Y*.91,end+.07*L],[s*B*.82,Y*.94,end-.006]],'tail',true);
  }
  if(detail&&!['bar','glowbar'].includes(lamp))mirror([[.58,.70],[.79,.70],[.79,.74],[.58,.74]],'reverse',.048);
 }
 // Plate mounting kept separate from optical features.
 const plateY=front?Y*.40:Y*.60;
 const plateZ=end+side*.062;
 b.add([[-.275,plateY-.055,plateZ],[.275,plateY-.055,plateZ],[.275,plateY+.085,plateZ],[-.275,plateY+.085,plateZ]],'plateFrame',true);
 b.add([[-.258,plateY-.042,plateZ+side*.004],[.258,plateY-.042,plateZ+side*.004],[.258,plateY+.072,plateZ+side*.004],[-.258,plateY+.072,plateZ+side*.004]],'plate',true);
}
