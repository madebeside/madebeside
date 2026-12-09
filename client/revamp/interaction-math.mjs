const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
export const typeWeight=d=>180+720*clamp(d/180,0,1)**.75;
export function previewPoint(x,y,w,h,size=220){return {x:clamp(x,size/2+10,w-size/2-10),y:clamp(y,size/2+10,h-size/2-10)};}
const smooth=p=>{const t=clamp(p,0,1);return t*t*(3-2*t);};
const sample=(p,stops)=>{for(let i=1;i<stops.length;i++){if(p<=stops[i][0]){const [x,a]=stops[i-1],[y,b]=stops[i];return a+(b-a)*smooth((p-x)/(y-x));}}return stops.at(-1)[1];};
// Normalized card-height/width progression measured through the 97-frame reference.
export function filmStripPose(i,n,progress,width,height){
 const p=clamp(progress,0,1),d=i-(n-1)/2,norm=d/Math.max(1,(n-1)/2),edge=Math.abs(norm),settled=clamp(p/.75,0,1);
 const cardHeight=height*sample(p,[[0,.18],[.25,.27],[.5,.39],[.75,.44],[1,.44]])*(1-.24*edge*edge);
 const cardWidth=width*sample(p,[[0,.095],[.25,.095],[.5,.145],[.75,.155],[1,.155]]);
 const delay=n===7?[.05,.09,.17,.25,.21,.13,-.06][i]:(1-edge)*.25,opacity=smooth((p-delay)/.05);
 const reveal=smooth((p-(n===7?[.64,.58,.52,.46,.4,.34,.28][i]:.28+i*.065))/.12);
 return {x:d*width*.162+width*.012*Math.sin(settled*Math.PI),y:height*(.18+.038*smooth(p/.75)) +cardHeight/2-height/2,z:0,angle:-norm*15,bend:edge*cardWidth*.3*(.15+.85*settled),width:cardWidth,height:cardHeight,reveal,opacity};
}
export function reelOpening(progress,width,height,naturalHeight=0){
 const gap=height*.76*smooth(progress),targetWidth=Math.max(1,Math.min(870,width*.68,(height*.76-160)*16/9));
 const viewerHeight=naturalHeight||targetWidth*9/16+160;
 return {gap,top:(height-gap)/2,bottom:(height+gap)/2,width:targetWidth,viewerHeight,scale:clamp((gap-24)/viewerHeight,0,1)};
}
