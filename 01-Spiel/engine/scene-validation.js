'use strict';

window.validateScene=(scene,custom=false)=>{
 const errors=[];
 if(!scene||!Number.isInteger(scene.width)||scene.width<1||scene.width>2000||
  !Number.isInteger(scene.height)||scene.height<1||scene.height>1200)return ['Ungültige Szenengröße.'];
 const {width,height}=scene;
 const bounded=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
 const point=p=>p&&bounded(p.x,width)&&bounded(p.y,height);
 const polygon=p=>Array.isArray(p)&&p.length>=3&&p.every(v=>Array.isArray(v)&&bounded(v[0],width)&&bounded(v[1],height));
 if(typeof scene.label!=='string'||!scene.label.trim())errors.push('Die Szene braucht einen Namen.');
 const backgrounds=custom?[]:Object.values(walkingScenes).map(item=>item.background);
 if(!backgrounds.includes(scene.background)&&!isSceneImage(scene.background))errors.push('Die Kulisse fehlt oder hat ein ungültiges Format.');
 if(!point(scene.entrance)||!point(scene.arrival))errors.push('Setze Start und Ankunft innerhalb der Szene.');
 if(!polygon(scene.floor))errors.push('Zeichne einen Laufbereich mit mindestens drei Eckpunkten.');
 if(!Array.isArray(scene.perspective)||scene.perspective.length!==2||
  !scene.perspective.every(p=>p&&bounded(p.y,height)&&Number.isFinite(p.scale)&&p.scale>0&&p.scale<=2)||
  scene.perspective[0].y>=scene.perspective[1].y)errors.push('Die Perspektive ist unvollständig.');
 if(!Array.isArray(scene.furniture)||!scene.furniture.every(f=>f&&polygon(f.footprint)&&polygon(f.mask)&&bounded(f.depth,height)))errors.push('Ein Hindernis ist ungültig.');
 if(scene.resume&&(!point(scene.resume.position)||typeof scene.resume.clue!=='string'||typeof scene.resume.visited!=='string'))errors.push('Die Wiedereinstiegsposition ist ungültig.');
 if(errors.length)return errors;
 if(!Array.isArray(scene.hotspots))return ['Klickziele müssen als Liste vorliegen.'];
 const route=createNavigation(scene).route;
 const reachable=(from,to)=>{
  const last=route(from,to).at(-1);
  return last?.x===to.x&&last?.y===to.y;
 };
 if(!reachable(scene.entrance,scene.entrance)||!reachable(scene.entrance,scene.arrival))errors.push('Start und Ankunft brauchen einen zusammenhängenden Laufbereich.');
 if(scene.resume&&!reachable(scene.entrance,scene.resume.position))errors.push('Der Wiedereinstieg ist nicht erreichbar.');
 const ids=new Set();
 for(const item of scene.hotspots){
  if(!item||typeof item.id!=='string'||!item.id.trim()||ids.has(item.id)){errors.push('Jedes Klickziel braucht eine eigene ID.');continue;}
  ids.add(item.id);
  const name=typeof item.label==='string'&&item.label.trim()?item.label:item.id;
  const rect=item.rect;
  if(!Array.isArray(rect)||rect.length!==4||!rect.every(n=>bounded(n,100))||
   rect[2]<=0||rect[3]<=0||rect[0]+rect[2]>100.01||rect[1]+rect[3]>100.01)errors.push(name+' braucht eine gültige Klickfläche.');
  if(!point(item.approach)||!reachable(scene.entrance,item.approach))errors.push(name+' hat keinen erreichbaren Haltepunkt.');
  if(custom){
   const {action}=item;
   if(!action||!['text','dialog','travel','finish'].includes(action.type))errors.push(name+' braucht eine gültige Aktion.');
   if(['text','finish'].includes(action?.type)&&!action.text?.trim?.())errors.push(name+' braucht einen Text.');
   if(action?.type==='dialog'&&(!isSceneAudio(action.audio)||!action.transcript?.trim?.()))errors.push(name+' braucht eine Aufnahme und ein Protokoll.');
   if(item.asset&&!isSceneImage(item.asset))errors.push(name+' braucht eine gültige Grafik.');
  }else{
   if(!sceneActionCatalog.some(([,action])=>actionKey(action)===actionKey(item.action)))errors.push(name+' braucht eine gültige Aktion.');
   if(item.asset&&!Object.hasOwn(sceneAssetCatalog,item.asset))errors.push(name+' verweist auf eine unbekannte Figur.');
  }
 }
 return errors;
};

function isSceneImage(value){
 return typeof value==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value);
}

function isSceneAudio(value){
 return typeof value==='string'&&/^data:audio\/(mpeg|mp3|wav|wave|x-wav|ogg|mp4|webm|flac|aac|x-m4a);base64,[A-Za-z0-9+/=]+$/.test(value);
}

window.validateCase=project=>{
 if(project?.version!==2||!Array.isArray(project.scenes)||!project.scenes.length||
  typeof project.title!=='string'||!project.title.trim())return ['Die Falldatei ist ungültig.'];
 const ids=new Set(project.scenes.map(entry=>entry?.id));
 if(ids.size!==project.scenes.length||!ids.has(project.start)||
  ![...ids].every(id=>typeof id==='string'&&/^fall-[a-z0-9-]+$/.test(id)))return ['Die Szenen brauchen eindeutige IDs und einen gültigen Start.'];
 const errors=[];
 for(const {id,scene} of project.scenes){
  const invalid=validateScene(scene,true);
  errors.push(...invalid.map(error=>(scene?.label||id)+' · '+error));
  if(invalid.length)continue;
  for(const target of scene.hotspots){
   if(target.action.type==='travel'&&!ids.has(target.action.destination))errors.push(target.label+' braucht ein gültiges Reiseziel.');
  }
 }
 return errors;
};

function actionKey(action){
 return action?[action.type,action.id,action.speaker,action.clip,action.station].join(':'):'';
}
