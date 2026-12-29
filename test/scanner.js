// Run from the project root: node test/scanner.js
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const S=vm.runInNewContext(fs.readFileSync('data/app.js','utf8')+';scanEngine()',{window:{addEventListener(){}}});
const raw=[[0,0,0],[1,0,0],[500,0,0],[3,0,0],null,null,[6,0,0],null];
const fixed=S.suggest({raw,limit:10,quality:[]});
assert.equal(fixed[2][0],2);assert.equal(fixed[4][0],4);assert.equal(fixed[5][0],5);assert.equal(fixed[7],null);assert.equal(raw[2][0],500);
console.log('Map gaps and corrections passed');