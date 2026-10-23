// Fail on new high/critical advisories; only exact, unexpired dev-only exceptions are allowed.
const fs=require('node:fs');
const audit=JSON.parse(fs.readFileSync(process.argv[2] || '.next/release-audit-final.json','utf8'));
if(audit.error || !audit.metadata)throw new Error('Dependency audit did not complete');
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
const policy=JSON.parse(fs.readFileSync('tools/dependency-exceptions.json','utf8'));
const vulnerabilities=audit.vulnerabilities || {};
function advisories(name,seen=new Set()){
 if(seen.has(name))return [];seen.add(name);
 return (vulnerabilities[name]?.via || []).flatMap(v=>typeof v==='string'?advisories(v,seen):[v]);
}
const failures=[];
for(const [name,item] of Object.entries(vulnerabilities)){
 if(!['high','critical'].includes(item.severity))continue;
 const devOnly=item.nodes.length>0 && item.nodes.every(path=>lock.packages[path]?.dev===true);
 const facts=advisories(name);
 const allowed=devOnly && facts.length>0 && facts.every(fact=>{
  const id=fact.url?.split('/').pop();const exception=policy[id];
  return exception && Date.parse(exception.expires+'T23:59:59Z')>=Date.now();
 });
 if(!allowed)failures.push(name);
}
console.log(JSON.stringify({vulnerabilities:audit.metadata.vulnerabilities,unaccepted:failures},null,2));
if(failures.length)process.exitCode=1;
