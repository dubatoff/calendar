import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pickSeason,createDailyMessageLookup} from '../src/dear-darling.mjs';
const d=JSON.parse(readFileSync(new URL('../src/messages.json',import.meta.url)));
const lookup=createDailyMessageLookup(d.messages);
test('all 383 dates, four reserves, New Year',()=>{
 assert.equal(d.messages.length,383);
 assert.equal(d.reserve.length,4);
 assert.equal(new Set([...d.messages,...d.reserve].map(a=>a.id)).size,387);
 d.messages.forEach((v,i)=>{const expected=new Date(Date.UTC(2026,11,14+i)).toISOString().slice(0,10);assert.equal(v.date,expected);assert.equal(lookup(expected).text,v.text);});
 assert.equal(lookup(new Date(2026,11,31,23,59)).id,479);
 assert.equal(lookup(new Date(2027,0,1,0,0)).id,61);
 assert.equal(lookup('2027-12-31').id,108); // current approved calendar at 837757e
 assert.equal(lookup('2026-12-29').id,219); // current approved calendar at 837757e
 assert.equal(lookup('2028-01-01'),null);
});
test('all season boundaries',()=>{
 const expected=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'];
 for(let m=0;m<12;m++){assert.equal(pickSeason(new Date(2027,m,1)),expected[m]);assert.equal(pickSeason(new Date(2027,m+1,0)),expected[m]);}
});
