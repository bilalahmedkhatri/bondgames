import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=process.cwd(),stage=path.join(root,'output','internal-linking-fix');
const changed=new Set(['components/Pagination.tsx','components/NewsPagination.tsx','components/GamesPagination.tsx','components/ContentDirectory.tsx','components/Footer.tsx','app/news/page.tsx','app/games/page.tsx','lib/blog/queries.ts','lib/db/games.ts']);
const hash=b=>crypto.createHash('sha1').update(b).digest('hex');
const files=JSON.parse(fs.readFileSync('.codex/linking-production-files.json','utf8'));
const copy=relative=>{const from=path.resolve(root,relative),to=path.resolve(stage,relative);if(!from.startsWith(root+path.sep)||!to.startsWith(stage+path.sep))throw new Error('Invalid deployment path');fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to)};
for(const file of files){const p=file.path.slice(4),bytes=fs.readFileSync(p);if(!changed.has(p)&&hash(bytes)!==file.uid&&hash(Buffer.from(bytes.toString().replace(/\r\n/g,'\n')))!==file.uid)throw new Error('Unexpected source change: '+p);copy(p)}
for(const p of changed)if(!files.some(file=>file.path==='src/'+p))copy(p);
fs.cpSync('public',path.join(stage,'public'),{recursive:true});
console.log(JSON.stringify({stage,changedFiles:[...changed]}));
