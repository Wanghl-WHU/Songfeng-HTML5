const assert=require('node:assert/strict');
global.window=global;
require('./assets.js');
require('./cloud.js');
const manifest=require('./manifest.json');
assert.deepEqual(manifest,Cloud.sprites);
assert.equal(Cloud.ids.length,438);
assert.equal(Object.keys(manifest).length,473);
for(const [key,d] of Object.entries(manifest)){
  const bytes=Buffer.from(CloudData.images[key].split(',')[1],'base64');
  assert.equal(bytes.readUInt32BE(0),0x89504e47,key);
  assert.equal(d.width,bytes.readUInt32BE(16),key);
  assert.equal(d.height,bytes.readUInt32BE(20),key);
  assert.equal(d.width%d.frameWidth+d.height%d.frameHeight,0,key);
  assert(d.x<=d.frameWidth && d.y<=d.frameHeight,key);
}
console.log('PASS: 438 assets, 473 PNGs, all frame sizes and anchors');
