import test from 'node:test';
import assert from 'node:assert/strict';
import {typeWeight,previewPoint,filmStripPose,reelOpening} from '../client/revamp/interaction-math.mjs';
test('type response thins only near the pointer and is bounded',()=>{assert.equal(typeWeight(0),180);assert.equal(typeWeight(500),900);assert.ok(typeWeight(70)>180&&typeWeight(70)<900);});
test('preview stays within its surface even near edges',()=>{assert.deepEqual(previewPoint(-20,800,600,400,200),{x:110,y:290});});
test('reel frame remains entirely inside the split text opening at every progress',()=>{
 for(const [w,h] of [[1440,816],[1915,848],[1100,616]])for(let p=0;p<=1;p+=.05){
  const m=reelOpening(p,w,h);
  assert.ok(m.top>=0&&m.bottom<=h);assert.ok(m.scale>=0&&m.scale<=1);
  assert.ok(m.viewerHeight*m.scale<=m.gap+.01);
  assert.ok(m.width<w*.8);
  assert.deepEqual(reelOpening(p,w,h),m);
 }
});
test('reference strip grows, bends at its ends and resolves every genuine film',()=>{
 const a=filmStripPose(3,7,.3,1920,993),b=filmStripPose(3,7,1,1920,993);
 assert.ok(b.height>a.height);assert.ok(Math.abs(b.height/993-.44)<.02);
 for(const p of [0,.25,.5,.75,1]){
  const cards=Array.from({length:7},(_,i)=>filmStripPose(i,7,p,1920,993));
  assert.ok(cards.every(v=>Object.values(v).every(Number.isFinite)));
  assert.ok(cards.every((v,i)=>i===0||v.x>cards[i-1].x));
  assert.ok(cards.every(v=>v.opacity>=0&&v.opacity<=1));
  assert.ok(Math.abs(cards[0].bend)>Math.abs(cards[3].bend));
 }
 const end=Array.from({length:7},(_,i)=>filmStripPose(i,7,1,1920,993));
 assert.ok(end.every(c=>c.reveal===1&&c.opacity===1));
 assert.ok(end[0].height<end[3].height);
});

test("resolved film strip holds its composition in the final quarter",()=>{for(let i=0;i<7;i++)assert.deepEqual(filmStripPose(i,7,.8,1920,993),filmStripPose(i,7,1,1920,993));});
