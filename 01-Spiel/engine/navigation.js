'use strict';

window.createNavigation = ({width,height,floor,furniture,perspective}) => {
 const [far,near] = perspective;

 const inside = ({x,y}, polygon) => {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
   const [ax, ay] = polygon[i];
   const [bx, by] = polygon[j];
   if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
 };
 const scaleAt = y => {
  const position = Math.max(0,Math.min(1,(y-far.y)/(near.y-far.y)));
  return far.scale+(near.scale-far.scale)*position;
 };
 function walkable({x,y}) {
  const margin = 31 * scaleAt(y);
  return [-margin, 0, margin].every(offset => {
   const foot = { x: x + offset, y };
   return inside(foot, floor) && furniture.every(({footprint}) => !inside(foot, footprint));
  });
 }

 const step = 8;
 const cells = [];
 const positions = new Map();
 for (let y = step; y < height; y += step) {
  for (let x = step; x < width; x += step) {
   if (!walkable({x,y})) continue;
   const cell = {x,y};
   cells.push(cell);
   positions.set(`${x},${y}`, cell);
  }
 }
 const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
 const clear = (a,b) => {
  const samples = Math.ceil(distance(a,b) / 3);
  for (let i = 1; i <= samples; i++) {
   const t = i / samples;
   if (!walkable({x:a.x + (b.x-a.x)*t, y:a.y + (b.y-a.y)*t})) return false;
  }
  return true;
 };
 const closest = (point,visibleFrom) => cells.reduce((best,cell) => {
  return (!best || distance(point,cell)<distance(point,best)) &&
   (!visibleFrom || clear(visibleFrom,cell)) ? cell : best;
 },null);
 function route(from,requested) {
  const goal = walkable(requested) ? requested : closest(requested);
  if (!goal) return [];
  if (clear(from,goal)) return [goal];
  const start = closest(from,from);
  const end = closest(goal,goal);
  if (!start || !end) return [];
  const queue = [start];
  const parents = new Map([[start,null]]);
  for (let index = 0; index < queue.length && !parents.has(end); index++) {
   const current = queue[index];
   for (const dx of [-step,0,step]) {
    for (const dy of [-step,0,step]) {
     const next = positions.get(`${current.x+dx},${current.y+dy}`);
     if (!next || parents.has(next) || !clear(current,next)) continue;
     queue.push(next);
     parents.set(next,current);
    }
   }
  }
  if (!parents.has(end)) return [];
  const path = [goal];
  for (let cell = end; cell; cell = parents.get(cell)) path.push(cell);
  path.reverse();
  const smooth = [];
  for (let origin = from, i = 0; i < path.length;) {
   let next = path.length - 1;
   while (next > i && !clear(origin,path[next])) next--;
   origin = path[next];
   smooth.push(origin);
   i = next + 1;
  }
  return smooth;
 }
 return {scaleAt,distance,route};
};
