'use strict';

window.mountWalkingScene = (scene, layout, {startAt,onGround,actorAssets}) => {
 const {width,height,entrance,arrival,furniture} = layout;
 const {scaleAt,distance,route} = window.createNavigation(layout);
 const canvas = document.createElement('canvas');
 canvas.width = width;
 canvas.height = height;
 canvas.tabIndex = 0;
 canvas.setAttribute('aria-label',`${layout.label} · Tippt auf den Boden oder benutzt die Pfeiltasten.`);
 const context = canvas.getContext('2d');
 const room = document.createElement('div');
 room.className = 'walking-scene';
 room.append(canvas);
 scene.append(room);

 const images = {};
 const atlasNames = ['background','front','rear','side-boy','side-girl','idle-boy','idle-girl'];
 const sources = atlasNames.map(name => new Promise((resolve,reject) => {
  const img = new Image();
  img.onload = () => { images[name]=img; resolve(); };
  img.onerror = () => reject(new Error(name));
  img.src = name === 'background' ? layout.background : actorAssets?.[name] || `sprint-01/assets/${name}.webp`;
 }));
 let point = {...(startAt||entrance)};
 let direction = startAt ? 'front' : 'rear';
 let path = [];
 let steps = 0;
 let arrivedAt = 0;
 let previous = 0;
 let request = 0;
 let action;
 let marker;
 let disposed = false;
 let ready = false;
 const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

 function go(goal, onArrival) {
  if (!ready || disposed) return false;
  if (distance(point,goal) < 2 && onArrival) {
   onArrival();
   return true;
  }
  const next = route(point,goal);
  if (!next.length) return false;
  action = onArrival;
  path = next;
  marker = path.at(-1);
  return true;
 }
 function move(delta) {
  let remaining = (78 + 52 * scaleAt(point.y)) * delta;
  while (path.length && remaining > 0) {
   const target = path[0];
   const dx = target.x-point.x;
   const dy = target.y-point.y;
   const distanceLeft = Math.hypot(dx,dy);
   if (distanceLeft > 1) {
    direction = Math.abs(dx) > 1.22*Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'rear' : 'front');
   }
   const covered = Math.min(distanceLeft,remaining);
   remaining -= covered;
   steps += covered / scaleAt(point.y);
   if (covered === distanceLeft) {
    point = path.shift();
   } else {
    const part = covered/distanceLeft;
    point = {x:point.x+dx*part,y:point.y+dy*part};
   }
  }
 }
 function drawFrame(name,index,x,y,scale,flip = false) {
  const image = images[name];
  const w = ['front','rear'].includes(name) ? 164 : 100;
  context.save();
  context.translate(Math.round(x), Math.round(y));
  context.scale(flip ? -1 : 1,1);
  context.drawImage(image,index*w,0,w,124,-w*scale/2,-120*scale,w*scale,124*scale);
  context.restore();
 }
 function drawPair(time) {
  const scale = scaleAt(point.y);
  const offset = 15 * scale;
  const moving = path.length > 0;
  context.fillStyle = '#09071075';
  context.beginPath();
  context.ellipse(point.x,point.y+1,30*scale,5*scale,0,0,2*Math.PI);
  context.fill();
  if (!moving && time-arrivedAt >= 240) {
   const elapsed = time-arrivedAt-240;
   const frame = reducedMotion.matches || elapsed < 480 || elapsed > 3850 ? 0 :
    Math.min(11,1+Math.floor((elapsed-480)/300));
   drawFrame('idle-boy',frame,point.x-offset,point.y,scale);
   drawFrame('idle-girl',frame,point.x+offset,point.y,scale);
   return;
  }
  const phase = Math.floor(steps/12);
  const walking = moving && !reducedMotion.matches;
  const frame = walking ? 1+phase%6 : 0;
  if (direction === 'front' || direction === 'rear') {
   const rearFrame = walking ? 1+phase%4 : 0;
   drawFrame(direction,direction === 'rear' ? rearFrame : frame,point.x,point.y,scale);
  } else {
   const flip = direction === 'left';
   drawFrame('side-boy',frame,point.x-offset,point.y,scale,flip);
   drawFrame('side-girl',frame,point.x+offset,point.y,scale,flip);
  }
 }
 function drawOcclusion({mask,depth}) {
  if (point.y >= depth) return;
  context.save();
  context.beginPath();
  mask.forEach(([x,y],i) => i===0 ? context.moveTo(x,y) : context.lineTo(x,y));
  context.closePath();
  context.clip();
  context.drawImage(images.background,0,0,width,height);
  context.restore();
 }
 function paint(time) {
  if (disposed || !room.isConnected) return;
  const moving = path.length > 0;
  if (moving) move(Math.min(.045,previous ? (time-previous)/1000 : 0));
  previous = time;
  if (moving && !path.length) {
   arrivedAt = time;
   marker = null;
   if (action) {
    const next = action;
    action = undefined;
    next();
    if (disposed) return;
   }
  }
  context.drawImage(images.background,0,0,width,height);
  if (marker && !action) {
   context.strokeStyle = '#ffdd83';
   context.beginPath();
   context.ellipse(marker.x,marker.y,6,3,0,0,2*Math.PI);
   context.stroke();
  }
  drawPair(time);
  furniture.forEach(drawOcclusion);
  request = requestAnimationFrame(paint);
 }

 canvas.addEventListener('pointerdown',event => {
  if (!event.isPrimary || event.button !== 0) return;
  onGround();
  const rect = canvas.getBoundingClientRect();
  go({x:(event.clientX-rect.left)*width/rect.width,y:(event.clientY-rect.top)*height/rect.height});
 });
 canvas.addEventListener('keydown',event => {
  const arrows = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if (!Object.hasOwn(arrows,event.key)) return;
  event.preventDefault();
  onGround();
  const [x,y] = arrows[event.key];
  go({x:point.x+x*34,y:point.y+y*34});
 });
 Promise.all(sources).then(() => {
  if (disposed) return;
  ready = true;
  if (!startAt) go(arrival);
  request = requestAnimationFrame(paint);
 }).catch(error => {
  if (disposed) return;
  console.error(layout.label+' konnte nicht geladen werden',error);
 });
 return {
  go,
  dispose(){
   disposed = true;
   cancelAnimationFrame(request);
  }
 };
};
