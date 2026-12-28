const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../bank-fipi'),shared=fs.readFileSync(path.join(dir,'exact-trainer.js'),'utf8');
const block=shared.match(/form\.addEventListener\('submit'[\s\S]*?\}\);continue\}/);
assert(block,'shared submit handler is missing');
const files=fs.readdirSync(dir).filter(s=>/^n01-05.*\.html$/.test(s));
const userPages=new Map();
for(const f of files){
  const s=fs.readFileSync(path.join(dir,f),'utf8'),inline=[...s.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes("addEventListener('submit'"));
  for(const m of s.matchAll(/<article class="t" id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)){
    const source=m[2],form=source.match(/<form class="answer" data-key="([^"]+)"([^>]*)>/);if(!form)continue;
    const needed=/последовательность (?:тр[её]х|четыр[её]х) цифр/i.test(source);
    assert.equal(form[2].includes('data-answer-kind="digits"'),needed,'incorrect kind: '+m[1]);
    if(needed)userPages.set(m[1],{inline,key:form[1]});
  }
}
function actual({inline,key},kind,value){
 const stores=[],status={},input={value};let docHandler,formHandler;
 const form={dataset:{key,answerKind:kind},nextElementSibling:status,matches:()=>true,querySelector:()=>input,addEventListener:(_,fn)=>{formHandler=fn;}};
 const ctx=vm.createContext({form,input,c:{},save:(_c,state,val)=>stores.push([state,val]),document:{addEventListener:(e,fn)=>{if(e==='submit')docHandler=fn;}}});
 vm.runInContext(inline,ctx); vm.runInContext(block[0].slice(0,-9),ctx);
 assert(formHandler);assert(docHandler);formHandler();docHandler({target:form,preventDefault(){}});
 return {feedback:status.textContent,stores};
}
test('FIPI: text sequence format and scoring, all sourced sequence cards',()=>{
 assert.equal(userPages.size,19);
 for(const [code,q] of userPages){
  for(const val of ['0'+q.key,'+'+q.key,q.key+',0',q.key.slice(0,1)+' '+q.key.slice(1)]){
   const {stores,feedback}=actual(q,'digits',val);assert.deepEqual(stores,[],code+': '+val);assert.match(feedback,/Впиши ровно/);
  }
  const wrong='0'.repeat(q.key.length);assert.deepEqual(actual(q,'digits',wrong),{stores:[['wrong',wrong]],feedback:'Пока неверно. Проверь порядок цифр.'});
  assert.deepEqual(actual(q,'digits',q.key),{stores:[['correct',q.key]],feedback:'Верно.'});
 }
});
test('ordinary decimal answers still take a comma and Unicode minus',()=>{
 const q={inline:[...userPages.values()][0].inline,key:'-0.62'};
 assert.deepEqual(actual(q,undefined,'−0,62'),{stores:[['correct','−0,62']],feedback:'Верно.'});
});
