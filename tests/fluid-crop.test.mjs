import test from 'node:test';
import assert from 'node:assert/strict';
import * as surface from '../client/composed/surface-state.mjs';
test('fluid texture matches object-position at centered, offset and edge crops',()=>{
 assert.equal(typeof surface.coverOffset,'function');
 assert.deepEqual(surface.coverOffset([.5,1],[.5,.5]),[.25,0]);
 assert.deepEqual(surface.coverOffset([.5,1],[.6,.5]),[.3,0]);
 assert.deepEqual(surface.coverOffset([.5,1],[0,1]),[0,0]);
 assert.deepEqual(surface.coverOffset([1,.5],[1,0]),[0,.5]);
});
