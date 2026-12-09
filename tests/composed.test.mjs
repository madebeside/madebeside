import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleDisturbance,coverMapping} from '../client/composed/surface-state.mjs';
test('fast pointer movement elongates a bounded disturbance',()=>{
 const slow=sampleDisturbance({x:0,y:0,time:0},{x:5,y:0,time:50});
 const fast=sampleDisturbance({x:0,y:0,time:0},{x:240,y:0,time:50});
 assert.ok(fast.stretch>slow.stretch);assert.ok(fast.stretch<=2.4);assert.equal(fast.angle,0);
});
test('cover mapping preserves the original centered crop in landscape and portrait frames',()=>{
 assert.deepEqual(coverMapping(1600,900,1600,900),[1,1]);
 assert.deepEqual(coverMapping(400,800,1600,900),[0.28125,1]);
 assert.deepEqual(coverMapping(1600,900,400,800),[1,0.28125]);
});

import {followPointer} from '../client/composed/surface-state.mjs';
test('smoothed position keeps the newest disturbance direction and stretch',()=>{
 const result=followPointer({x:0,y:0,stretch:1,angle:0},{x:100,y:50,stretch:2.3,angle:1.2},.016);
 assert.equal(result.stretch,2.3);assert.equal(result.angle,1.2);assert.ok(result.x>0&&result.x<100);
});

import {mountSurface} from '../client/composed/surface-runtime.mjs';
test('graphics failure removes only the enhancement and leaves image markup intact',()=>{
 const oldDocument=globalThis.document,oldMatch=globalThis.matchMedia;let removed=false,appended=false;
 const canvas={className:'',setAttribute(){},getContext(){return null},remove(){removed=true}};
 globalThis.matchMedia=()=>({matches:false});globalThis.document={createElement:()=>canvas,body:{append(e){assert.equal(e,canvas);appended=true;}}};
 try{mountSurface();assert.ok(appended);assert.ok(removed);}finally{globalThis.document=oldDocument;globalThis.matchMedia=oldMatch;}
});
