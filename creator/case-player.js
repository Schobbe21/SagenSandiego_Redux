'use strict';

function playReduxCase(project,actorAssets){
 const scenes=new Map(project.scenes.map(({id,scene})=>[id,scene]));
 const cleared=new Set();
 const heard=new Set();
 const notes=new Map();
 const world=document.querySelector('#case-world');
 const location=document.querySelector('#case-location');
 const feedback=document.querySelector('#case-feedback');
 const dialog=document.querySelector('#case-dialog');
 const dialogTitle=document.querySelector('#case-dialog-title');
 const content=document.querySelector('#case-dialog-content');
 let place,view;

 function add(tag,text,parent){
  const element=document.createElement(tag);
  element.textContent=text;
  parent.append(element);
  return element;
 }
 function open(title,text=''){
  dialogTitle.textContent=title;
  content.replaceChildren();
  if(text)add('p',text,content);
  if(!dialog.open)dialog.showModal();
 }
 function audio(source,parent){
  const player=add('audio','',parent);
  player.controls=true;
  player.preload='metadata';
  player.src=source;
  return player;
 }
 function enter(id){
  view?.dispose();
  if(dialog.open)dialog.close();
  place=id;
  const scene=scenes.get(id);
  location.textContent=scene.label;
  world.replaceChildren();
  world.style.aspectRatio=scene.width+'/'+scene.height;
  feedback.textContent='';
  view=mountWalkingScene(world,scene,{onGround:()=>{feedback.textContent='';},actorAssets});
  mountSceneHotspots(scene.hotspots,{
   addHotspot(label,rect,click,asset){
    const element=add('button','',world);
    element.type='button';
    element.className='hot';
    element.setAttribute('aria-label',label);
    for(const [index,key] of ['left','top','width','height'].entries())element.style[key]=rect[index]+'%';
    element.onclick=click;
    if(asset){
     const sprite=add('img','',element);
     sprite.src=asset;
     sprite.alt='';
    }
    add('span',label,element).className='tag';
    return element;
   },
   describe:(label,run)=>()=>{feedback.textContent=label||'';run();},
   go:view.go,
   canInteract:()=>!dialog.open,
   hasClue:()=>false,
   addShortcut:()=>null,
   actions:{
    text:action=>open(action.title||'Hinweis',action.text),
    dialog(action,target){
     open(action.title||'Gespräch',action.text);
     const key=id+'/'+target.id;
     audio(action.audio,content).addEventListener('ended',()=>heard.add(key),{once:true});
    },
    travel(action){cleared.add(id);enter(action.destination);},
    finish(action){cleared.add(id);open(action.title||'Fall abgeschlossen',action.text);}
   }
  });
 }

 document.querySelector('#case-archive').onclick=()=>{
  open('Hörarchiv');
  const sectionTitle=add('h3',scenes.get(place).label,content);
  const label=add('label','Eigene Notiz zum Ort',content);
  sectionTitle.id='note-scene';
  const note=add('textarea','',label);
  note.setAttribute('aria-describedby','note-scene');
  note.value=notes.get(place)||'';
  note.oninput=()=>notes.set(place,note.value);
  for(const [id,scene] of scenes){
   for(const target of scene.hotspots){
    const {action}=target;
    if(action.type!=='dialog'||!heard.has(id+'/'+target.id))continue;
    add('h3',scene.label+' · '+(action.title||target.label),content);
    audio(action.audio,content);
    if(cleared.has(id)){
     const details=add('details','',content);
     add('summary','Vollständiges Protokoll',details);
     add('p',action.transcript,details);
    }else add('p','Protokoll nach Abschluss des Schauplatzes verfügbar.',content);
   }
  }
 };
 dialog.addEventListener('close',()=>{if(!dialog.open)content.replaceChildren();});
 enter(project.start);
}

function createCasePage(project){
 const data=value=>JSON.stringify(value).replace(/</g,'\\u003c');
 const functions={createNavigation,mountWalkingScene,mountSceneHotspots,playReduxCase};
 const code=Object.entries(functions).map(([name,fn])=>'window.'+name+'='+fn.toString()+';');
 const title=project.title.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
 return `<!doctype html>
<html lang="de">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
:root{color-scheme:dark;background:#161529;color:#fff2ca;font:16px system-ui,sans-serif}
*{box-sizing:border-box}body{max-width:950px;margin:auto;padding:1.2rem}
h1,h2,h3,p{margin:.55rem 0}p{white-space:pre-wrap}
#case-world{position:relative;overflow:hidden;border:1px solid #b99a63}
.walking-scene{position:absolute;inset:0}
canvas{display:block;width:100%;height:100%;cursor:crosshair;touch-action:manipulation}
button{font:inherit;cursor:pointer}
.hot{position:absolute;background:transparent;border:0;padding:0}
.hot:focus-visible,.hot:hover{outline:2px solid #f5cc69}
.hot img{width:100%;height:100%;object-fit:contain;object-position:center bottom;image-rendering:pixelated}
.tag{position:absolute;bottom:100%;left:0;white-space:normal;min-width:max-content;padding:.2rem .4rem;background:#20183d;color:#fff2ca;display:none}
.hot:is(:hover,:focus-visible,.scene-object) .tag{display:block}
.hot[hidden]{display:none}
#case-controls{display:flex;align-items:start;gap:1rem;margin-top:.65rem}
dialog{border:1px solid #cbb07d;background:#282142;color:inherit;width:min(36rem,92vw);padding:1.25rem}
dialog::backdrop{background:#090716bb}
details,textarea,audio,form{margin:.55rem 0}
textarea{display:block;width:100%;min-height:4rem}audio{display:block;max-width:100%}
</style>
<main>
<h1>${title}</h1><h2 id="case-location"></h2>
<section id="case-world" aria-label="Spielszene"></section>
<div id="case-controls"><button id="case-archive">Hörarchiv</button><p id="case-feedback" role="status"></p></div>
</main>
<dialog id="case-dialog" aria-labelledby="case-dialog-title">
<h2 id="case-dialog-title"></h2><div id="case-dialog-content"></div>
<form method="dialog"><button>Schließen</button></form></dialog>
<script>${code.join('\n')}
playReduxCase(${data(project)},${data(reduxCaseActors)});
</script>
</html>`;
}
