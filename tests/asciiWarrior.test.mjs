import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
test('48x64 ASCII warrior uses five tones and four joint poses with planted feet',()=>{
 const html=readFileSync(new URL('../examples/high-bit-warrior.html',import.meta.url),'utf8');
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].split('function rasterize')[0];
 const data=vm.runInNewContext(script+';({SPRITE,IDLE_FRAMES,PALETTE,MATERIALS})');
 assert.equal(data.SPRITE.length,64);assert.ok(data.SPRITE.every(r=>r.length===48));
 for(const codes of Object.values(data.MATERIALS)){assert.equal(codes.length,5);for(const c of codes){assert.ok(data.SPRITE.join('').includes(c));assert.match(data.PALETTE[c],/^#[a-fA-F0-9]{6}$/);}}
 assert.ok(!Object.values(data.PALETTE).includes('#000000'));
 assert.equal(new Set(data.IDLE_FRAMES.map(f=>f.join(''))).size,4);
 for(const f of data.IDLE_FRAMES){assert.equal(f.length,64);for(let y=35;y<64;y++)assert.equal(f[y],data.IDLE_FRAMES[0][y]);}
});
