'use strict';

window.mountSceneHotspots=(hotspots,{addHotspot,describe,go,canInteract,hasClue,actions,addShortcut})=>{
 const updateVisibility=[];
 for(const target of hotspots){
  const {label,rect,approach,feedback,asset,caption,shortcut,action,requireArrival}=target;
  if(!Object.hasOwn(actions,action.type)){
   throw new Error(`Unknown action "${action.type}" at hotspot "${target.id}"`);
  }
  const run=()=>actions[action.type](action,target);
  const arrive=()=>{if(canInteract())run();};
  const click=describe(feedback,()=>{
   if(go(approach,arrive))return;
   if(!requireArrival)arrive();
  });
  const hotspot=addHotspot(label,rect,click,asset);
  if(caption)hotspot.classList.add('scene-object');
  if(target.assetFit==='contain')hotspot.classList.add('single');
  const shortcutButton=shortcut ? addShortcut(shortcut,run) : null;
  if(target.whenClue||target.unlessClue){
   updateVisibility.push(()=>{
    const hidden=Boolean((target.whenClue&&!hasClue(target.whenClue))||
     (target.unlessClue&&hasClue(target.unlessClue)));
    hotspot.hidden=hidden;
    if(shortcutButton)shortcutButton.hidden=hidden;
   });
  }
 }
 const refresh=()=>updateVisibility.forEach(update=>update());
 refresh();
 return refresh;
};
