// Each mask starts empty, but each scene enters from a different part of the frame.
export const sceneApertures={
 story:['ellipse(0% 0% at 0% 0%)','ellipse(150% 150% at 0% 0%)'],
 field:['polygon(100% 0%,100% 0%,100% 100%,100% 100%,100% 35%)','polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 40%)'],
 together:['inset(100% 0% 0% 0% round 35% 35% 0% 0%)','inset(0% 0% 0% 0% round 0% 0% 0% 0%)'],
 services:['circle(0% at 100% 100%)','circle(145% at 100% 100%)'],
 reel:['circle(0% at 50% 50%)','circle(145% at 50% 50%)'],
 deck:['inset(0% 0% 100% 0%)','inset(0% 0% 0% 0%)'],
 projects:['inset(0% 100% 0% 0%)','inset(0% 0% 0% 0%)'],
 invitation:['inset(50% 0% 50% 0% round 0% 0% 0% 0%)','inset(0% 0% 0% 0% round 0% 0% 0% 0%)']
};
