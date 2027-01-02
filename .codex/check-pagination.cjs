const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict');
const resolve=Module._resolveFilename;
Module._resolveFilename=function(id,...args){return resolve.call(this,id.startsWith('@/')?path.join(process.cwd(),id.slice(2)):id,...args)};
Module._extensions['.tsx']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,p);
const {NewsPagination}=require('../components/NewsPagination.tsx'),{GamesPagination}=require('../components/GamesPagination.tsx'),{Pagination}=require('../components/Pagination.tsx');
const news=NewsPagination({page:2,totalPages:3,category:'Hardware & Tech'});
assert.equal(news.props.hrefForPage(1),'/news?category=Hardware+%26+Tech');
assert.equal(news.props.hrefForPage(3),'/news?category=Hardware+%26+Tech&page=3');
const games=GamesPagination({page:2,totalPages:4,params:{q:'ray tracing',genre:'RPG',platform:'PC',status:'Released',sort:'rating'}});
assert.equal(games.props.hrefForPage(3),'/games?q=ray+tracing&genre=RPG&platform=PC&status=Released&sort=rating&page=3');
const plain=GamesPagination({page:2,totalPages:3,params:{genre:'all',platform:'all',sort:'popular'}});
assert.equal(plain.props.hrefForPage(1),'/games');
const flat=children=>children.flatMap(child=>Array.isArray(child)?flat(child):child?[child]:[]);
for(let total=2;total<=20;total++)for(let page=1;page<=total;page++){
 const nav=Pagination({page,totalPages:total,hrefForPage:p=>p===1?'/games':`/games?page=${p}`});
 assert.equal(nav.type,'nav');
 const children=flat(nav.props.children);
 assert(!children.some(c=>c.type==='button'));
 const numbers=children.filter(c=>c.props['aria-label']?.startsWith('Page '));
 const values=numbers.map(c=>Number(c.props.children));
 assert.equal(new Set(values).size,values.length);
 assert(values.includes(page)&&values.includes(1)&&values.includes(total));
 if(page>1)assert(values.includes(page-1));
 if(page<total)assert(values.includes(page+1));
 const previous=children.find(c=>c.props['aria-label']==='Previous page'),next=children.find(c=>c.props['aria-label']==='Next page');
 assert.equal(Boolean(previous.props.href),page>1);assert.equal(Boolean(next.props.href),page<total);
}
assert.equal(Pagination({page:1,totalPages:1,hrefForPage:()=>'/games'}),null);
console.log('PASS: filter encoding/preservation, first-page URLs and pagination boundaries/neighbours for every page in 2–20 page collections.');
