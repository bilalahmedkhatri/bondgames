import nextEnv from '@next/env';
import postgres from 'postgres';
nextEnv.loadEnvConfig(process.cwd());
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing');
const sql = postgres(process.env.DATABASE_URL, {prepare:false,max:1,connect_timeout:8,idle_timeout:5,ssl:'require',onnotice:()=>{}});
for (const [name,query,params] of [
 ['creator','SELECT id,slug FROM creators WHERE slug = $1 LIMIT 1',['alex-mercer']],
 ['creators','SELECT id,slug FROM creators',[]],
 ['benchmarks','SELECT id FROM hardware_benchmarks WHERE creator_id = $1 ORDER BY fps_score DESC',[3]],
 ['reviews','SELECT * FROM game_reviews WHERE creator_id = $1 ORDER BY score DESC',[3]],
 ['posts',`SELECT p.id,p.slug FROM blog_posts p LEFT JOIN blog_assets a ON p.cover_asset_id=a.id LEFT JOIN blog_categories c ON p.category_id=c.id WHERE p.creator_id=$1 AND p.status='published' ORDER BY p.published_at DESC`,[3]],
]) {
 const start=performance.now();
 try { const rows=await sql.begin('read only',async tx=>{await tx`SET LOCAL statement_timeout = '8s'`;await tx`SET LOCAL lock_timeout = '2s'`;return tx.unsafe(query,params)}); console.log(JSON.stringify({name,ms:Math.round(performance.now()-start),rows:rows.length})); }
 catch(e){console.log(JSON.stringify({name,ms:Math.round(performance.now()-start),code:e.code}));}
}
await sql.end({timeout:2});
