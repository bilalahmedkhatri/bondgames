import env from '@next/env';import postgres from 'postgres';
env.loadEnvConfig(process.cwd());
const sql=postgres(process.env.DATABASE_URL,{prepare:false,max:1,connect_timeout:8,ssl:'require',onnotice:()=>{}});
const creators=await sql`SELECT id,slug FROM creators WHERE slug='alex-mercer'`;
console.log('creator',creators[0]);
const rows=await sql`SELECT to_jsonb(r) AS review FROM game_reviews r WHERE creator_id=${creators[0].id} ORDER BY score DESC`;
for(const {review:r} of rows)console.log(JSON.stringify({id:r.id,game_slug:r.game_slug,fields:Object.fromEntries(Object.entries(r).map(([k,v])=>[k,{type:typeof v,array:Array.isArray(v),length:typeof v==='string'||Array.isArray(v)?v.length:undefined}])),arrays:{genres:r.genres,platforms:r.platforms,pros:r.pros,cons:r.cons}}));
await sql.end({timeout:2});
