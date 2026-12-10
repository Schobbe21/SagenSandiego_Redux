'use strict';

window.walkingScenes = {
 bar: {
  width: 800,
  height: 450,
  label: 'Aloha-Bar',
  background: 'sprint-01/assets/aloha.webp',
  entrance: { x: 340, y: 432 },
  arrival: { x: 357, y: 380 },
  perspective: [{y:267,scale:.42},{y:432,scale:1}],
  floor: [[82,449],[193,407],[257,354],[290,300],[308,279],[363,299],[421,285],[449,262],
  [466,264],[450,298],[462,322],[553,334],[621,310],[774,306],[788,389],[678,416],[651,449]],
  furniture: [
  { footprint: [[443,293],[484,296],[536,305],[530,326],[483,332],[448,318]],
    mask: [[451,278],[474,269],[513,265],[547,270],[569,277],[567,287],[555,288],[553,303],[580,293],[592,300],[586,318],[575,321],[566,317],[567,310],[548,315],[544,324],[532,323],[531,309],[507,320],[500,330],[490,325],[491,314],[471,313],[461,320],[453,315],[452,304]],
    depth: 320 },
  { footprint: [[579,341],[643,329],[693,335],[739,356],[723,397],[779,403],[790,449],[526,449],[510,424],[523,398],[567,384]],
    mask: [[521,404],[551,393],[579,389],[593,394],[594,413],[584,427],[576,422],[568,450],[552,450],[550,426],[538,420],[537,442],[529,442],[527,423],[520,419],
     [565,352],[577,338],[609,330],[624,324],[626,306],[635,300],[648,302],[661,322],[675,315],[701,322],[700,346],[722,347],[736,358],[728,367],[702,372],[696,389],[686,388],[678,391],[673,408],[663,407],[666,375],[618,376],[616,396],[605,397],[605,376],[574,372],[566,362]],
    depth: 399 }
 ],
  resume: { clue:'notebook', visited:'alohaVisited', position:{x:307,y:322} },
  hotspots: [
   { id:'counter',label:'Tresen',rect:[4,49,33,16],approach:{x:307,y:322},
     feedback:'Zum Tresen gehen',requireArrival:true,action:{type:'script',id:'bar-counter'} },
   { id:'richard',label:'Richard',rect:[43,43,8,21],approach:{x:393,y:308},asset:'rich',
     feedback:'Mit Richard sprechen',action:{type:'script',id:'richard'} },
   { id:'wirtin',label:'Wirtin',rect:[10,39,9,21],approach:{x:307,y:322},asset:'wirt',
     feedback:'Mit der Wirtin sprechen',action:{type:'dialogue',speaker:'wirt',clip:'Wirtin_1'} },
   { id:'mac',label:'X. Mac',rect:[65,44,8,21],approach:{x:552,y:334},asset:'fremder',
     feedback:'Mit X. Mac sprechen',shortcut:'Mit X. Mac sprechen',action:{type:'quiz',station:'bar'} },
   { id:'bottles',label:'Flaschen',rect:[18,59,12,8],approach:{x:307,y:322},caption:true,
     feedback:'Flaschen anschauen',action:{type:'view',id:'bottle-shelf'} },
   { id:'menu',label:'Getränkekarte',rect:[4,67,17,8],approach:{x:290,y:355},caption:true,
     feedback:'Getränkekarte anschauen',action:{type:'view',id:'drinks-menu'} }
  ]
 },
 koeln: {
  width: 800,
  height: 450,
  label: 'Uferweg am Loreleyfelsen',
  background: 'assets/koeln.webp',
  entrance: { x: 469, y: 432 },
  arrival: { x: 508, y: 409 },
  perspective: [{y:340,scale:.48},{y:445,scale:.90}],
  floor: [[316,450],[399,418],[478,394],[545,369],[610,346],[634,343],[634,367],
   [648,384],[709,403],[678,431],[657,450]],
  furniture: [],
  hotspots: [
   { id:'guide',label:'Reiseleiterin',rect:[51,65,8,27],approach:{x:469,y:432},asset:'reiseleiterin',
     feedback:'Informationen zum Felsen anschauen',shortcut:'Reiseleiterin · Texte ansehen',action:{type:'read',station:'koeln'} },
   { id:'mac',label:'X. Mac',rect:[63,59,8,24],approach:{x:550,y:404},asset:'fremder',
     feedback:'Mit X. Mac sprechen',shortcut:'Mit X. Mac sprechen',action:{type:'quiz',station:'koeln'} },
   { id:'loreley',label:'Loreley',rect:[75,52,10,27],approach:{x:601,y:380},asset:'lore',
     feedback:'Mit Loreley sprechen',action:{type:'script',id:'loreley'} },
   { id:'rock',label:'Zum Felsen',rect:[83,64,14,13],approach:{x:619,y:394},caption:true,unlessClue:'rock',
     feedback:'Felsen anschauen',action:{type:'script',id:'loreley-rock'} },
   { id:'diary-lock',label:'Schloss am Tagebuch',rect:[83,64,14,13],approach:{x:619,y:394},caption:true,whenClue:'rock',
     feedback:'Schloss am Tagebuch anschauen',action:{type:'script',id:'loreley-lock'} }
  ]
 },
 hh: {
  width:800,height:450,label:'Hamburger Hafen',background:'assets/hh.webp',
  entrance:{x:400,y:430},arrival:{x:404,y:390},
  perspective:[{y:268,scale:.38},{y:440,scale:.98}],
  floor:[[18,449],[243,335],[345,274],[409,264],[463,269],[602,303],[603,381],[794,435],[799,449]],
  furniture:[],
  hotspots:[
   {id:'stoertebeker',label:'Störtebeker',rect:[42,47,10,29],approach:{x:410,y:359},asset:'sto',
    feedback:'Mit Störtebeker sprechen',action:{type:'script',id:'stoertebeker'}},
   {id:'mac',label:'X. Mac',rect:[59,47,10,30],approach:{x:523,y:367},asset:'fremder',
    feedback:'Mit X. Mac sprechen',shortcut:'Mit X. Mac sprechen',action:{type:'quiz',station:'hh'}},
   {id:'sign',label:'Hafenaushang',rect:[25,36,12,18],approach:{x:344,y:340},asset:'HHA',
    assetFit:'contain',feedback:'Hafenaushang lesen',shortcut:'Hafenaushang · Texte ansehen',
    action:{type:'read',station:'hh'}},
   {id:'barrel',label:'Fass',rect:[16,63,14,23],approach:{x:264,y:402},caption:true,
    feedback:'Fässer anschauen',action:{type:'script',id:'warehouse'}}
  ]
 },
 rb: {
  width:800,height:450,label:'Riesengebirge',background:'assets/rb.webp',
  entrance:{x:441,y:433},arrival:{x:427,y:392},
  perspective:[{y:300,scale:.44},{y:442,scale:.96}],
  floor:[[99,405],[163,373],[235,353],[320,350],[408,336],[490,317],[555,307],
   [592,296],[609,312],[558,338],[539,368],[619,376],[676,408],[601,449],[162,449]],
  furniture:[],
  hotspots:[
   {id:'ruebezahl',label:'Rübezahl',rect:[44,46,15,34],approach:{x:419,y:373},asset:'rub',
    feedback:'Mit Rübezahl sprechen',requireArrival:true,action:{type:'dialogue',speaker:'rub',clip:'Ruebe_1'}},
   {id:'chest',label:'Kiste mit Ratten',rect:[65,69,20,21],approach:{x:548,y:410},asset:'rattenkiste',assetFit:'contain',
    feedback:'Kiste mit Ratten anschauen',requireArrival:true,action:{type:'script',id:'rat-chest'}}
  ]
 },
 hhkai: {
  width:800,height:450,label:'Hamburg · Richtplatz',background:'assets/hhkai.webp',
  entrance:{x:400,y:433},arrival:{x:405,y:389},
  perspective:[{y:270,scale:.42},{y:444,scale:.98}],
  floor:[[35,449],[139,364],[225,323],[243,287],[285,263],[343,273],[415,301],
   [603,349],[733,387],[799,449]],
  furniture:[],
  hotspots:[
   {id:'kai',label:'Mann am Kai',rect:[48,39,19,42],approach:{x:452,y:374},asset:'kai',
    feedback:'Mit dem Mann am Kai sprechen',requireArrival:true,action:{type:'script',id:'kai'}},
   {id:'door',label:'Tür am Richtplatz',rect:[32,48,5,13],approach:{x:281,y:293},whenClue:'paid',
    feedback:'Tür anschauen',requireArrival:true,action:{type:'script',id:'kai-door'}}
  ]
 }
};
