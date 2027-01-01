// Taiwan-market MG HS 1.5T / 2.0T / PHEV (first-generation facelift, Trophy exterior package).
// Official dimensions: 4.610 m × 1.876 m × 1.685 m, wheelbase 2.720 m, 235/50 R18.
// Metre-based authored profile stations; +z is forward.
export default {
 brand:'MG',model:'HS',year:'2025 1.5T / 2.0T Trophy',profile:'suv',
 length:4.610,width:1.876,height:1.685,wheelbase:2.720,frontOverhang:.955,
 tire:.346,tireWidth:.235,trackFront:1.585,trackRear:1.590,trim:7,
 construction:'mg-hs-trophy',
 // height / half-width / center longitudinal z / swept corner depth
 // Forward-leaning shark-nose front fascia (z peaks slightly forward around the upper grille).
 nose:[
  [.205,.695,2.145,.19],[.265,.818,2.248,.21],[.36,.896,2.295,.23],
  [.50,.928,2.302,.25],[.64,.934,2.305,.255],[.78,.932,2.304,.265],
  [.92,.922,2.292,.275],[1.01,.900,2.248,.27],[1.075,.860,2.155,.25]
 ],
 // Muscular sculpted rear haunch and sloped tailgate.
 rear:[
  [.205,.685,-2.115,.20],[.27,.805,-2.238,.20],[.36,.885,-2.292,.205],
  [.48,.924,-2.305,.215],[.64,.936,-2.302,.225],[.82,.935,-2.288,.230],
  [.98,.924,-2.268,.228],[1.09,.906,-2.246,.220],[1.155,.874,-2.210,.205]
 ],
 // longitudinal station (0=rear..1=front) / belt or hood height / shoulder half-width
 // Sweeping upward rear haunch and slightly lower predatory front nose.
 body:[
  [0,1.155,.874],[.04,1.158,.905],[.10,1.160,.930],[.18,1.152,.938],
  [.26,1.138,.936],[.36,1.122,.926],[.46,1.108,.922],[.56,1.096,.924],
  [.66,1.094,.932],[.76,1.098,.935],[.85,1.095,.922],[.93,1.088,.896],
  [1,1.075,.860]
 ],
 // Greenhouse cross-section: y / half-width / front z / rear z / corner radius
 // Sleeker, more sloped coupe-like rear tailgate & windshield than boxy SUVs.
 cabin:[
  [1.080,.884,.965,-2.195,.155],[1.140,.872,.880,-2.155,.158],
  [1.205,.856,.785,-2.100,.160],[1.290,.834,.645,-2.010,.158],
  [1.375,.812,.498,-1.910,.154],[1.455,.788,.355,-1.805,.150],
  [1.525,.762,.232,-1.715,.144],[1.585,.726,.140,-1.640,.132],
  [1.630,.672,.072,-1.565,.112],[1.662,.595,.012,-1.495,.088],
  [1.685,.460,-.055,-1.415,.070]
 ],
 pillars:[[.08,.048],[.28,.026],[.59,.034],[.94,.042]]
};
