import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneGeometry,snapEntrance,aperture,sceneInteractive} from '../client/revamp/motion-model.mjs';
test('overlap arithmetic starts the incoming scene exactly at the outgoing exit',()=>{const g=sceneGeometry(900,4.5,2);assert.equal(g.height,5850);assert.equal(g.nextTop,3600);assert.equal(g.exitStart,g.nextTop);assert.equal(g.entranceEnd,3150);assert.equal(g.exitEnd,4950);});
test('entrance snaps preserve the hero lower range and resolve other sections deliberately',()=>{assert.equal(snapEntrance(.15,.2,true),.15);assert.equal(snapEntrance(.25,.2,true),1);assert.equal(snapEntrance(.25,.3),0);assert.equal(snapEntrance(.4,.35),1);});
test('pointer aperture is bounded and loses pointer influence during reveal',()=>{assert.deepEqual(aperture(8,-8,1),aperture(1,-1,1));assert.deepEqual(aperture(1,1,0),aperture(0,0,0));assert.notDeepEqual(aperture(1,1,1),aperture(0,0,1));});

test('masked scenes accept focus only during their visible interactive interval',()=>{assert.equal(sceneInteractive(.2,0),false);assert.equal(sceneInteractive(.4,0),true);assert.equal(sceneInteractive(1,.5),false);assert.equal(sceneInteractive(1,.1),true);});
