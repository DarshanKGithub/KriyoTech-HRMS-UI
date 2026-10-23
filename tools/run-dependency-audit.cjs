const fs=require('node:fs');
const {spawnSync}=require('node:child_process');
const target=process.argv[2] || '.artifacts/npm-audit.json';
fs.mkdirSync(require('node:path').dirname(target),{recursive:true});
const result=spawnSync(process.platform==='win32'?'npm.cmd':'npm',['audit','--json'],{encoding:'utf8',shell:process.platform==='win32'});
if(!result.stdout || result.error)throw result.error || new Error('npm audit returned no result');
JSON.parse(result.stdout);fs.writeFileSync(target,result.stdout);process.argv[2]=target;
require('./check-dependency-audit.cjs');
