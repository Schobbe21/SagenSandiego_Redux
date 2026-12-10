'use strict';

const byId=id=>document.getElementById(id);
const sceneSelect=byId('scene-select');
const stage=byId('stage');
const ctx=stage.getContext('2d');
const preview=byId('preview');
const gameFrame=byId('game-preview');
const drafts=new Map();
const sprites=new Map();
const modes={
 floor:'Tippe die Eckpunkte des begehbaren Bodens der Reihe nach an.',
 entrance:'Klicke auf den Startpunkt der Figuren.',
 arrival:'Klicke auf die Stelle, zu der die Figuren zuerst laufen.',
 rect:'Ziehe ein Rechteck um das Klickziel.',
 approach:'Klicke auf die Stelle, an der die Figuren vor dem Ziel stehen.'
};
let scene,id,selected,mode='rect',picture,pictureLoaded=false,drag;
let caseStart='';
const caseScenes=new Map();
const customScene=()=>caseScenes.has(id);
const blankScene=label=>({
 width:800,height:450,label,background:'',
 entrance:{x:400,y:420},arrival:{x:400,y:390},
 perspective:[{y:270,scale:.46},{y:440,scale:.94}],
 floor:[[40,449],[145,348],[300,290],[520,290],[660,348],[760,449]],
 furniture:[],hotspots:[]
});

function setStatus(text,error=false){
 const status=byId('status');
 status.textContent=text;
 status.dataset.error=String(error);
}
function option(select,value,label){select.add(new Option(label,value));}
for(const [key,layout] of Object.entries(walkingScenes))option(sceneSelect,key,layout.label);
option(byId('target-asset'),'','Kein Sprite');
for(const [key,label] of Object.entries(sceneAssetCatalog))option(byId('target-asset'),key,label);
for(const [index,[label]] of sceneActionCatalog.entries())option(byId('target-action'),index,label);

function loadPicture(){
 if(!scene.background){picture=null;pictureLoaded=false;draw();return;}
 const current=new Image();
 picture=current;
 pictureLoaded=false;
 current.onload=()=>{
  if(picture!==current)return;
  pictureLoaded=true;
  draw();
 };
 current.onerror=()=>{if(picture===current)setStatus('Die Kulisse konnte nicht geladen werden.',true);};
 current.src=scene.background;
}

function showScene(key,layout=drafts.get(key)||structuredClone(walkingScenes[key])){
 id=key;
 scene=layout;
 drafts.set(id,scene);
 sceneSelect.value=id;
 byId('scene-label').value=scene.label;
 stage.width=scene.width;
 stage.height=scene.height;
 selected=scene.hotspots[0];
 drag=null;
 const custom=customScene();
 for(const key of ['case-settings','case-actions','case-save','case-export'])byId(key).hidden=!custom;
 for(const key of ['redux-actions','export'])byId(key).hidden=custom;
 loadPicture();
 updateTargets();
 setMode('rect');
 setStatus('');
}

function setMode(next){
 mode=next;
 byId('instruction').textContent=modes[mode];
 for(const button of byId('modes').querySelectorAll('button')){
  button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
 }
}
function drawPolygon(points){
 if(!points.length)return;
 ctx.beginPath();
 for(const [i,[x,y]] of points.entries()){
  if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 ctx.closePath();
 ctx.fillStyle='#72e6b73a';
 ctx.strokeStyle='#9cf6ce';
 ctx.lineWidth=2;
 ctx.fill();
 ctx.stroke();
 for(const [x,y] of points){
  ctx.fillStyle='#9cf6ce';ctx.fillRect(x-2,y-2,4,4);
 }
}
function label(text,x,y,color){
 ctx.font='bold 12px system-ui';
 const width=ctx.measureText(text).width+8;
 const left=Math.max(0,Math.min(x,stage.width-width));
 ctx.fillStyle='#131923ee';
 ctx.fillRect(left,y-15,width,17);
 ctx.fillStyle=color;
 ctx.fillText(text,left+4,y-3);
}
function pin(point,text,color){
 ctx.fillStyle=color;
 ctx.beginPath();ctx.arc(point.x,point.y,5,0,2*Math.PI);ctx.fill();
 label(text,point.x+7,point.y,color);
}
function getSprite(asset){
 if(!sprites.has(asset)){
  const sprite=new Image();
  sprite.onload=draw;
  sprite.src=isSceneImage(asset)?asset:'assets/'+(asset==='fremder'?'strang_sprite':asset)+'.webp';
  sprites.set(asset,sprite);
 }
 return sprites.get(asset);
}
function drawTarget(target){
 const [left,top,width,height]=target.rect;
 const x=left*stage.width/100,y=top*stage.height/100;
 const w=width*stage.width/100,h=height*stage.height/100;
 const active=selected===target,color=active?'#ffd77a':'#b7bbff';
 if(target.asset){
  const image=getSprite(target.asset);
  if(image.complete&&image.naturalWidth){
   const sw=image.naturalWidth/(target.assetFit==='contain'||['reiseleiterin','kai'].includes(target.asset)?1:2);
   const scale=Math.min(w/sw,h/image.naturalHeight);
   const dw=sw*scale,dh=image.naturalHeight*scale;
   ctx.drawImage(image,0,0,sw,image.naturalHeight,x+(w-dw)/2,y+h-dh,dw,dh);
  }
 }
 ctx.fillStyle=active?'#ffd77a29':'#6a78df26';
 ctx.fillRect(x,y,w,h);
 ctx.strokeStyle=color;ctx.lineWidth=active?2:1;ctx.strokeRect(x,y,w,h);
 label(target.label,x,Math.max(17,y),color);
 if(active)pin(target.approach,'Halt',color);
}
function draw(){
 ctx.clearRect(0,0,stage.width,stage.height);
 if(pictureLoaded)ctx.drawImage(picture,0,0,stage.width,stage.height);
 drawPolygon(scene.floor);
 scene.hotspots.forEach(drawTarget);
 pin(scene.entrance,'Start','#73e6bb');
 pin(scene.arrival,'Ankunft','#b7bbff');
 if(drag){
  ctx.strokeStyle='#fff3ca';ctx.lineWidth=2;ctx.setLineDash([5,4]);
  ctx.strokeRect(drag.from.x,drag.from.y,drag.to.x-drag.from.x,drag.to.y-drag.from.y);
  ctx.setLineDash([]);
 }
}
function updateTargets(){
 const targets=byId('targets');
 targets.replaceChildren();
 for(const target of scene.hotspots){
  const button=document.createElement('button');
  button.textContent=target.label||target.id;
  button.setAttribute('aria-pressed',String(target===selected));
  button.addEventListener('click',()=>{selected=target;updateTargets();});
  targets.append(button);
 }
 byId('target-fields').disabled=!selected;
 byId('target-label').value=selected?.label||'';
 byId('target-feedback').value=selected?.feedback||'';
 byId('target-asset').value=selected?.asset||'';
 byId('target-action').value=String(sceneActionCatalog.findIndex(([,a])=>actionKey(a)===actionKey(selected?.action)));
 byId('target-caption').checked=selected?.caption===true;
 if(customScene())updateCaseTarget();
 updateCoordinates();
 draw();
}
function updateCoordinates(){
 byId('coordinates').textContent=selected?
  'Fläche: '+selected.rect.join(', ')+' %\nHalt: '+selected.approach.x+', '+selected.approach.y+' px':'';
}
function pointer(event){
 const bounds=stage.getBoundingClientRect();
 return {
  x:Math.round(Math.max(0,Math.min(stage.width,(event.clientX-bounds.left)*stage.width/bounds.width))),
  y:Math.round(Math.max(0,Math.min(stage.height,(event.clientY-bounds.top)*stage.height/bounds.height)))
 };
}
stage.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0)return;
 const point=pointer(event);
 if(mode==='floor')scene.floor.push([point.x,point.y]);
 else if(mode==='entrance'||mode==='arrival')scene[mode]=point;
 else if(!selected){setStatus('Wähle zuerst ein Klickziel aus.');return;}
 else if(mode==='approach')selected.approach=point;
 else{
  drag={from:point,to:point};
  stage.setPointerCapture(event.pointerId);
 }
 updateCoordinates();draw();
});
stage.addEventListener('pointermove',event=>{if(drag){drag.to=pointer(event);draw();}});
stage.addEventListener('pointercancel',()=>{drag=null;draw();});
stage.addEventListener('pointerup',event=>{
 if(!drag)return;
 const {from}=drag,to=pointer(event);
 drag=null;
 const w=Math.abs(from.x-to.x),h=Math.abs(from.y-to.y);
 if(w>=4&&h>=4){
  const percent=(n,d)=>Number((n/d*100).toFixed(2));
  selected.rect=[percent(Math.min(from.x,to.x),stage.width),percent(Math.min(from.y,to.y),stage.height),
   percent(w,stage.width),percent(h,stage.height)];
 }
 updateCoordinates();draw();
});

byId('modes').addEventListener('click',event=>{
 if(event.target.dataset.mode)setMode(event.target.dataset.mode);
});
sceneSelect.addEventListener('change',()=>showScene(sceneSelect.value));
byId('scene-label').addEventListener('input',event=>{
 scene.label=event.target.value;
 if(customScene())refreshCaseOptions();
});
byId('clear-floor').addEventListener('click',()=>{scene.floor=[];setMode('floor');draw();});
byId('undo-floor').addEventListener('click',()=>{scene.floor.pop();draw();});
byId('add-target').addEventListener('click',()=>{
 let i=1;
 while(scene.hotspots.some(target=>target.id==='ziel-'+i))i++;
 selected={id:'ziel-'+i,label:'Klickziel '+i,feedback:'Klickziel '+i,rect:[42,50,10,18],
  approach:{...scene.arrival},action:customScene()?{type:'text',text:''}:{...sceneActionCatalog[0][1]}};
 scene.hotspots.push(selected);
 setMode('rect');updateTargets();byId('target-label').focus();
});
byId('delete-target').addEventListener('click',()=>{
 scene.hotspots.splice(scene.hotspots.indexOf(selected),1);
 selected=scene.hotspots[0];updateTargets();
});
byId('target-label').addEventListener('change',event=>{selected.label=event.target.value;updateTargets();});
byId('target-feedback').addEventListener('input',event=>{selected.feedback=event.target.value;});
byId('target-asset').addEventListener('change',event=>{
 selected.asset=event.target.value;
 if(['HHA','rattenkiste'].includes(selected.asset))selected.assetFit='contain';else delete selected.assetFit;
 draw();
});
byId('target-action').addEventListener('change',event=>{selected.action={...sceneActionCatalog[event.target.value][1]};});
byId('target-caption').addEventListener('change',event=>{selected.caption=event.target.checked;});

function readMedia(input,valid,apply){
 const file=input.files[0];
 input.value='';
 if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{
  if(valid(reader.result))apply(reader.result);
  else setStatus('Dieses Medienformat wird nicht unterstützt.',true);
 };
 reader.onerror=()=>setStatus('Die Datei konnte nicht gelesen werden.',true);
 reader.readAsDataURL(file);
}
byId('background').addEventListener('change',event=>{
 const layout=scene;
 readMedia(event.target,isSceneImage,value=>{
  layout.background=value;
  if(scene===layout)loadPicture();
 });
});
byId('import').addEventListener('change',async event=>{
 const file=event.target.files[0];
 event.target.value='';
 if(!file)return;
 try{
  const imported=JSON.parse(await file.text());
  if(imported.version!==1||!Object.hasOwn(walkingScenes,imported.id))throw new Error('Das ist keine Redux-Szenendatei.');
  const errors=validateScene(imported.scene);
  if(errors.length)throw new Error(errors.join('\n'));
  showScene(imported.id,imported.scene);setStatus('Szene importiert.');
 }catch(error){setStatus(error.message,true);}
});
function check(){
 const errors=validateScene(scene);
 if(!pictureLoaded)errors.unshift('Die Kulisse ist noch nicht geladen.');
 if(errors.length){setStatus(errors.join('\n'),true);return false;}
 return true;
}
function downloadFile(contents,mime,filename){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([contents],{type:mime}));
 link.download=filename;
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
byId('export').addEventListener('click',()=>{
 if(!check())return;
 downloadFile(JSON.stringify({version:1,id,scene},null,2),'application/json','redux-'+id+'.json');
 setStatus('Szene exportiert.');
});
byId('play').addEventListener('click',()=>{
 if(customScene()){
  const data=checkedCase();
  if(!data)return;
  preview.showModal();
  gameFrame.srcdoc=createCasePage({...data,start:id});
  setStatus('Fallvorschau beginnt in der ausgewählten Szene.');
  return;
 }
 if(!check())return;
 preview.showModal();
 gameFrame.onload=()=>gameFrame.contentWindow.postMessage({type:'redux-preview',id,scene},'*');
 gameFrame.src='index.html?creator=preview';
 setStatus('Spielvorschau wird geladen …');
});
window.addEventListener('message',event=>{
 if(event.source===gameFrame.contentWindow&&event.data?.type==='redux-preview-ready')setStatus('Spielvorschau bereit.');
});
byId('close-preview').addEventListener('click',()=>preview.close());
preview.addEventListener('close',()=>{
 gameFrame.onload=null;
 gameFrame.removeAttribute('src');
 gameFrame.removeAttribute('srcdoc');
});

function refreshCaseOptions(){
 const start=byId('case-start');
 start.replaceChildren();
 for(const [key,layout] of caseScenes){
  const label=layout.label.trim()||key;
  const existing=[...sceneSelect.options].find(item=>item.value===key);
  if(existing)existing.text=label;
  else option(sceneSelect,key,label);
  option(start,key,label);
 }
 start.value=caseStart;
 if(customScene())updateCaseTarget();
}

function updateCaseTarget(){
 const action=selected?.action;
 const type=action?.type||'text';
 byId('case-action').value=type;
 byId('case-dialog-fields').hidden=type==='travel';
 byId('case-hearing-fields').hidden=type!=='dialog';
 byId('case-travel-fields').hidden=type!=='travel';
 byId('case-action-title').value=action?.title||'';
 byId('case-text').value=action?.text||'';
 byId('case-transcript').value=action?.transcript||'';
 byId('case-audio-status').textContent=action?.audio?'Aufnahme geladen':'';
 byId('case-asset-remove').disabled=!selected?.asset;
 const destination=byId('case-destination');
 destination.replaceChildren(new Option('Szene auswählen',''));
 for(const [key,layout] of caseScenes)option(destination,key,layout.label.trim()||key);
 destination.value=action?.destination||'';
}

function caseData(){
 return {version:2,title:byId('case-title').value,start:caseStart,
  scenes:[...caseScenes].map(([key,layout])=>({id:key,scene:layout}))};
}
function checkedCase(){
 const data=caseData();
 const errors=validateCase(data);
 if(errors.length){setStatus(errors.join('\n'),true);return null;}
 return data;
}

byId('case-add').addEventListener('click',()=>{
 let number=1;
 while(caseScenes.has('fall-'+number))number++;
 const key='fall-'+number;
 const layout=blankScene('Szene '+number);
 caseScenes.set(key,layout);
 if(!caseStart)caseStart=key;
 refreshCaseOptions();
 showScene(key,layout);
 byId('scene-label').focus();
});
byId('case-start').addEventListener('change',event=>{caseStart=event.target.value;});
byId('case-action').addEventListener('change',event=>{
 selected.action={type:event.target.value};
 updateCaseTarget();
});
for(const [key,property] of [['case-action-title','title'],['case-text','text'],['case-transcript','transcript'],['case-destination','destination']]){
 byId(key).addEventListener(key==='case-destination'?'change':'input',event=>{selected.action[property]=event.target.value;});
}
byId('case-asset').addEventListener('change',event=>{
 const target=selected;
 readMedia(event.target,isSceneImage,value=>{
  target.asset=value;
  if(selected===target)updateTargets();
 });
});
byId('case-asset-remove').addEventListener('click',()=>{
 delete selected.asset;
 updateTargets();
});
byId('case-audio').addEventListener('change',event=>{
 const action=selected.action;
 readMedia(event.target,isSceneAudio,value=>{
  action.audio=value;
  if(selected?.action===action)updateCaseTarget();
 });
});
byId('case-save').addEventListener('click',()=>{
 downloadFile(JSON.stringify(caseData(),null,2),'application/json','redux-fall.json');
 setStatus('Bearbeitbarer Fall gespeichert.');
});
byId('case-export').addEventListener('click',()=>{
 const data=checkedCase();
 if(!data)return;
 downloadFile(createCasePage(data),'text/html','redux-fall.html');
 setStatus('Spielbare HTML-Datei exportiert.');
});
byId('case-import').addEventListener('change',async event=>{
 const file=event.target.files[0];
 event.target.value='';
 if(!file)return;
 if(caseScenes.size&&!window.confirm('Den geöffneten Fall durch die gewählte Datei ersetzen?'))return;
 try{
  const data=JSON.parse(await file.text());
  if(data?.version!==2||typeof data.title!=='string'||!Array.isArray(data.scenes)||
   !data.scenes.length||!data.scenes.some(entry=>entry.id===data.start)||
   new Set(data.scenes.map(entry=>entry.id)).size!==data.scenes.length||
   !data.scenes.every(({id,scene})=>typeof id==='string'&&/^fall-[a-z0-9-]+$/.test(id)&&
    scene&&Number.isInteger(scene.width)&&scene.width>0&&scene.width<=2000&&
    Number.isInteger(scene.height)&&scene.height>0&&scene.height<=1200&&typeof scene.label==='string'&&
    Array.isArray(scene.hotspots)&&Array.isArray(scene.floor)&&scene.entrance&&scene.arrival&&
    (!scene.background||isSceneImage(scene.background))))throw new Error('Das ist keine Redux-Falldatei.');
  for(const key of caseScenes.keys()){
   drafts.delete(key);
   [...sceneSelect.options].find(item=>item.value===key)?.remove();
  }
  caseScenes.clear();
  for(const {id,scene} of data.scenes){
   caseScenes.set(id,scene);
   drafts.set(id,scene);
  }
  caseStart=data.start;
  byId('case-title').value=data.title;
  refreshCaseOptions();
  showScene(caseStart);
  setStatus('Fall geöffnet.');
 }catch(error){setStatus(error.message,true);}
});
showScene('hh');
