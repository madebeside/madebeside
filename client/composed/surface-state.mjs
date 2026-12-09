export function sampleDisturbance(previous,point){
 const distance=Math.hypot(point.x-previous.x,point.y-previous.y);
 const speed=distance/Math.max(8,point.time-previous.time);
 return {...point,stretch:Math.min(2.4,1+speed*.3),angle:Math.atan2(point.y-previous.y,point.x-previous.x),speed};
}
export function coverMapping(w,h,iw,ih){const a=w/h,b=iw/ih;return a>b?[1,b/a]:[a/b,1];}
export function followPointer(previous,point,dt){const t=1-Math.exp(-Math.min(dt,.05)*9);return {...point,x:previous.x+(point.x-previous.x)*t,y:previous.y+(point.y-previous.y)*t};}

export function coverOffset(crop,position=[.5,.5]){return [(1-crop[0])*position[0],(1-crop[1])*(1-position[1])];}
