import test from 'node:test';
import assert from 'node:assert/strict';
import {BEASTS,beastFrame} from '../js/pixelBeasts.js';
test('17 original code sprites have outlined silhouettes and four changing poses',()=>{
 const silhouettes=new Set();
 for(const id of BEASTS){const frames=[0,1,2,3].map(f=>beastFrame(id,f));for(const s of frames){assert.ok(s.width>=384&&s.height>=320);assert.ok(s.palette.length>=48);assert.equal(s.pixels.length,s.width*s.height);assert.ok(s.pixels.filter(Boolean).length>300);assert.ok(s.pixels.includes(1));assert.ok([...s.pixels].every(k=>k<s.palette.length));}assert.ok(new Set(frames.map(s=>Buffer.from(s.pixels).toString('base64'))).size>=3,id);silhouettes.add(Buffer.from(frames[0].pixels).toString('base64'));}
 assert.equal(silhouettes.size,17);
});
