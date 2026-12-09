export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export const smoother=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
export const ids=[3,2,1,9,8,7,6,5,4];
export function sampleFrame(samples,frame){if(!Number.isFinite(frame)||frame<0||frame>96)throw new RangeError('Frame must be 0 through 96');const n=Math.floor(frame),k=frame-n,a=samples[n],b=samples[Math.min(96,n+1)];return {shift:a.shift+(b.shift-a.shift)*k,width:a.width+(b.width-a.width)*k};}
export function pose(index,frame,track){const stride=303.2,period=stride*9;let x=960+(index-3)*stride+track.shift;x=((x+stride)%period+period)%period-stride;const e=Math.abs((x-960)/960),emphasis=smooth(1-smoother(e));const width=track.width,height=width*1.5*(.72+.28*emphasis)+18*smoother((e-.65)/.3);const id=ids[index],rank=9-id;const opacity=frame>=Math.max(0,(.3+.15*rank-.72)*30)?1:0;
// The record resolves car/figure first, followed by neighboring surfaces. Current public loading timings differ.
const starts={9:40,8:39,7:49,6:51,5:58,4:58,3:54,2:58,1:62},durations={9:8,8:8,7:8,6:10,5:10,4:10,3:15,2:18,1:18};const reveal=clamp((frame-starts[id])/durations[id]);return {id,x,width,height,opacity,reveal,top:214-35*Math.pow(clamp(e),4),label:smooth((frame-(starts[id]-2))/5)};}
export function surfacePoint(p,u,v){const x=p.x+(u-.5)*p.width;const edge=Math.min(1.2,Math.abs((x-960)/960));const top=214-35*Math.pow(edge,4);return [x,top+v*p.height,0]}
