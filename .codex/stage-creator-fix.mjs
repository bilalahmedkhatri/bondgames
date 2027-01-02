import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=process.cwd(),stage=path.join(root,'output','creator-profile-fix');
fs.mkdirSync(stage,{recursive:true});
const expected=new Set(['app/creators/[slug]/page.tsx','lib/db/creators.ts','lib/db/neon.ts','components/BenchmarkChart.tsx','components/CreatorProfileView.tsx','lib/types.ts']);
const hash=b=>crypto.createHash('sha1').update(b).digest('hex');
let count=0;
for(const file of JSON.parse(fs.readFileSync('.codex/production-files.json','utf8'))){
 const relative=file.path.slice(4);
 if(relative.startsWith('operations/')||relative.startsWith('.playwright-cli/'))continue;
 const source=path.resolve(root,relative),target=path.resolve(stage,relative);
 if(!source.startsWith(root+path.sep)||!target.startsWith(stage+path.sep))throw new Error('Unexpected source path');
 const bytes=fs.readFileSync(source);
 if(!expected.has(relative)&&hash(bytes)!==file.uid&&hash(Buffer.from(bytes.toString().replace(/\r\n/g,'\n')))!==file.uid)throw new Error('Unrelated production source mismatch: '+relative);
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);count++;
}
fs.cpSync(path.join(root,'public'),path.join(stage,'public'),{recursive:true});
console.log(JSON.stringify({stage,sourceFiles:count,changedRuntimeFiles:[...expected]}));
