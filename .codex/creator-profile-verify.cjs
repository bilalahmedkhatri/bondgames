const fs=require('node:fs'),Module=require('node:module'),ts=require('typescript');
require('@next/env').loadEnvConfig(process.cwd());
const original=Module._load;
Module._load=function(id,...args){if(id==='server-only')return {};return original.call(this,id,...args)};
Module._extensions['.ts']=function(module,file){module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,file)};
const {getCreatorProfileBySlug}=require('../lib/db/creators.ts');
const timer=setTimeout(()=>{console.error('Profile verification deadline');process.exit(1)},45000);
(async()=>{
 for(let round=1;round<=2;round++)await Promise.all(['alex-mercer','bilal-ahmed'].map(async slug=>{const t=performance.now(),p=await getCreatorProfileBySlug(slug);if(!p||p.creator.slug!==slug||!p.allCreators.length)throw new Error('Profile data mismatch');console.log(JSON.stringify({round,slug,ms:Math.round(performance.now()-t),creators:p.allCreators.length,reviews:p.reviews.length,articles:p.blogPosts.length,benchmarks:p.benchmarks.length}));}));
 if(await getCreatorProfileBySlug('missing-creator-profile-verification'))throw new Error('Unknown creator must be absent');
 clearTimeout(timer);process.exit(0);
})().catch(e=>{console.error(e.code||e.name,e.message);process.exit(1)});
