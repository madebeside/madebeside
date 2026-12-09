export const wavePaths=[
 'M0 52 C140 174 220 -10 370 65 C520 140 610 112 760 60 C910 8 1040 8 1200 85 L1200 180 L0 180Z',
 'M0 100 C170 -40 300 130 510 85 C650 50 750 165 900 95 C1030 65 1100 45 1200 22 L1200 180 L0 180Z',
 'M0 35 C220 165 330 20 550 80 C700 120 800 140 950 100 C1050 70 1100 60 1200 40 L1200 180 L0 180Z'
];
export const waveTargets=[
 'M0 100 C180 -20 270 145 470 90 C600 30 750 5 890 40 C1050 85 1100 60 1200 50 L1200 180 L0 180Z',
 'M0 40 C250 160 410 -20 620 75 C750 145 850 145 950 85 C1050 35 1100 40 1200 15 L1200 180 L0 180Z'
];
export function headlineWeight(distance,height){const radius=Math.max(100,height*1.5);return 900-700*Math.max(0,Math.min(1,1-distance/radius));}
export function sheetGeometry(viewport,content,first=false,last=false){
 const view=Math.max(1,viewport),entry=first?0:view*(view<700?.58:.78),exit=last?0:view*(view<700?.58:.78),read=Math.max(0,content-view);
 return {entry,exit,read,height:view+entry+read+exit,overlap:last?0:view+exit,next:entry+read};
}
export function sheetMask(kind,progress){
 const p=Math.max(0,Math.min(1,progress));if(p<=0)return 'inset(100% 0% 0% 0%)';if(p>=1)return 'inset(0% 0% 0% 0%)';
 const q=(1-p)*100,slant=18*p*(1-p);
 if(kind==='right')return `polygon(${q}% 0%,100% 0%,100% 100%,${Math.min(100,q+slant)}% 100%)`;
 if(kind==='round')return `ellipse(${p*145}% ${p*145}% at 17% 78%)`;
 if(kind==='corner')return `polygon(${q}% 0%,100% 0%,100% ${p*100}%,${q}% ${Math.max(0,p*100-slant)}%)`;
 if(kind==='down')return `polygon(0% 0%,100% 0%,100% ${Math.max(0,p*100-slant)}%,0% ${p*100}%)`;
 return `polygon(0% ${Math.max(0,q-slant)}%,100% ${q}%,100% 100%,0% 100%)`;
}
