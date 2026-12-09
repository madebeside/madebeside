import test from 'node:test';
import assert from 'node:assert/strict';
import {handoffGeometry} from '../client/revamp/motion-model.mjs';
test('every handoff finishes before either sticky scene releases, at all supported heights',()=>{
 for(const height of [640,900,1080])for(const spacing of [1.8,2.1,2.4]){
  const g=handoffGeometry(height,spacing);
  assert.equal(g.nextTop,g.exitStart);
  assert.ok(Math.abs(g.exitEnd-g.exitStart-g.entranceEnd)<1e-8);
  assert.ok(g.entranceEnd>0);
  assert.ok(Math.abs(g.height-height-g.exitEnd)<1e-8);
 }
});
