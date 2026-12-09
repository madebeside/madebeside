export function sceneGeometry(h,spacing,tail){return {height:(spacing+tail)*h,nextTop:(spacing-.5)*h,entranceEnd:(spacing-1)*h,exitStart:(spacing-.5)*h,exitEnd:(spacing+tail-1)*h};}
export function snapEntrance(value,threshold,hero=false){return value>threshold?1:hero?value:0;}
export function aperture(x,y,influence){x=Math.max(-1,Math.min(1,x))*influence;y=Math.max(-1,Math.min(1,y))*influence;return {upper:46-7.5*x,middle:40-7.5*x,bend:30+2*y,lower:18-6*x,rightTop:94+7.5*x,rightBottom:60+6*x};}

export function sceneInteractive(entrance,exit){return entrance>=.35&&exit<=.35;}

// Every neighboring reveal has one shared viewport-relative duration.
export function handoffGeometry(h,spacing,tail=1.4){return {...sceneGeometry(h,spacing,tail),entranceEnd:.9*h};}
