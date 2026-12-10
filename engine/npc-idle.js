'use strict';

const npcAtlasLoads=new Map();

window.mountNpcIdle=(frame,definition)=>{
 const {atlas,holds}=definition;
 if(!npcAtlasLoads.has(atlas)){
  const image=new Image();
  image.src=atlas;
  npcAtlasLoads.set(atlas,image.decode());
 }
 npcAtlasLoads.get(atlas).then(()=>{
  if(!frame.isConnected)return;
  const layer=document.createElement('span');
  layer.className='npc-idle-atlas';
  layer.style.backgroundImage=`url("${atlas}")`;
  layer.style.backgroundSize=(holds.length*100)+'% 100%';
  layer.setAttribute('aria-hidden','true');
  frame.replaceChildren(layer);
  const duration=holds.reduce((total,hold)=>total+hold,0);
  let elapsed=0;
  const keyframes=holds.map((hold,index)=>{
   const offset=elapsed/duration;
   elapsed+=hold;
   return {
    offset,
    easing:'steps(1, end)',
    backgroundPosition:(100*index/(holds.length-1))+'% 0%'
   };
  });
  keyframes.push({offset:1,backgroundPosition:'0% 0%'});
  layer.animate(keyframes,{duration,iterations:Infinity});
 }).catch(()=>{ /* Keep the original sprite if the optional atlas cannot load. */ });
};
