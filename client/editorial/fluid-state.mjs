export function advanceTrail(points, point, now) {
 const live=points.filter(p=>now-p.time<650);
 if(point&&(!live.length||Math.hypot(point.x-live.at(-1).x,point.y-live.at(-1).y)>7))live.push({...point,time:now});
 return live.slice(-12);
}
