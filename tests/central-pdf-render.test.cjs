const {test}=require('node:test');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const assert=require('node:assert/strict');
for(const caso of ['box','avulsos','misto','inverso','grande','relacao','cinco_boxes_31_vidros'])test('PDF real: '+caso,async()=>{
 const result=await promisify(execFile)(process.execPath,['tests/central-pdf-render.fixture.cjs',caso],{timeout:25000,maxBuffer:1024*1024});
 assert.match(result.stdout,new RegExp(caso+' \\d+')); assert.equal(result.stderr,'');
});
