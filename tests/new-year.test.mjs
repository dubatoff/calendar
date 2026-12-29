import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newYearMode} from '../src/new-year-dates.mjs';
test('exact dates, inclusive, local civil day',()=>{
 const d=(y,m,day,h=12,min=0)=>new Date(y,m-1,day,h,min);
 assert.equal(newYearMode(d(2026,12,29,23,59)),null);
 assert.equal(newYearMode(d(2026,12,30,0,0)),'soon');
 assert.equal(newYearMode(d(2026,12,31,23,59)),'soon');
 assert.equal(newYearMode(d(2027,1,1,0,0)),'letter');
 assert.equal(newYearMode(d(2027,1,1,23,59)),'letter');
 assert.equal(newYearMode(d(2027,1,2,0,0)),null);
 assert.equal(newYearMode(d(2027,12,31)),null);
});
