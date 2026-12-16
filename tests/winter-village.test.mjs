import test from 'node:test';
import assert from 'node:assert/strict';
import {winterVillageLights as lights,winterVillageLayout as layout} from '../src/winter-village.mjs';
test('each set of lights has its own deadline',()=>{
 assert.deepEqual(lights(2.999),{first:0,second:0,garland:0});
 assert.deepEqual(lights(3.42),{first:1,second:0,garland:0});
 assert.deepEqual(lights(6.999),{first:1,second:0,garland:0});
 assert.ok(lights(7.21).second>0&&lights(7.21).second<1);
 assert.deepEqual(lights(8),{first:1,second:1,garland:1});
});
test('keeps sprite inside viewport and sets its baseline independently of snowfall',()=>{
 for(const [w,h] of [[320,568],[390,844],[643,876],[1440,900],[844,390]]){
  const box=layout(w,h);
  assert.ok(box.x>=10);
  assert.ok(box.x+box.width<=w-10);
  assert.ok(box.y>h*.71);
  assert.ok(Math.abs((h-6)-(box.y+box.height))<=.5);
 }
});
