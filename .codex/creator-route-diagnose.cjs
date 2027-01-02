const fs=require('node:fs'),Module=require('node:module'),ts=require('typescript');
require('@next/env').loadEnvConfig(process.cwd());
const original=Module._load;
Module._load=function(id,...args){if(id==='server-only')return {};return original.call(this,id,...args)};
Module._extensions['.ts']=function(module,file){module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,file)};
const creators=require('../lib/db/creators.ts'),games=require('../lib/db/games.ts');
const timer=setTimeout(()=>{console.log('DIAGNOSTIC deadline reached');process.exit(1)},25000);
(async()=>{
 const start=performance.now();const creator=await creators.getCreatorBySlug('alex-mercer');console.log('lookup',Math.round(performance.now()-start));
 globalThis.bondsGameSql.options.debug=(id,q)=>console.log('wire',id,q.trim().replace(/\s+/g,' ').slice(0,90));
 await Promise.all([
  ['creators',()=>creators.getCreators()],['games',()=>games.getGames()],['benchmarks',()=>creators.getCreatorBenchmarks(creator.id)],['reviews',()=>creators.getCreatorGameReviews(creator.id)],['posts',()=>creators.getCreatorBlogPosts(creator.id)]
 ].map(async([name,fn])=>{const t=performance.now();console.log('start',name);try{const rows=await fn();console.log('done',name,Math.round(performance.now()-t),rows.length)}catch(e){console.log('error',name,e.code||e.name)}}));
 clearTimeout(timer);process.exit(0);
})();
