const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
let values, writes, uploads, adminCalls;
const sheet={getLastRow:()=>2,getMaxColumns:()=>16,getRange:(r,c,n,w)=>({getValues:()=>[values.slice(c-1,c-1+w)],setValues:rows=>{writes.push({r,c,rows});if(r===2)rows[0].forEach((v,i)=>values[c-1+i]=v)}})};
const ctx={SpreadsheetApp:{getActive:()=>({getSheetByName:()=>sheet})},Utilities:{getUuid:()=> 'new-revision',base64Decode:s=>[1,2],newBlob:()=>({})},DriveApp:{getFoldersByName:()=>({hasNext:()=>true,next:()=>({createFile:()=>{uploads++;return{setSharing:()=>{},getUrl:()=> 'https://drive.google.com/file/test'}}})}),Access:{ANYONE_WITH_LINK:1},Permission:{VIEW:1}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('kabinet-apps-script.txt','utf8'),ctx);
function reset(status='new'){values=['student-a','Дроби','6','2026-10-25','dz.html','',false,'','','',status,'','','','','old-revision'];writes=[];uploads=0;}
function call(fields={},teacher=false){ctx.args={t:'student-a',id:2,text:'Дроби',revision:'old-revision',status:'submitted',note:'Решение: 1,5',...fields};return vm.runInContext('workflowHw_("student-a", args, '+teacher+')',ctx)}
reset();assert.equal(call().ok,true);assert.equal(values[10],'submitted');assert.equal(values[6],true);assert.equal(values[15],'new-revision');
reset();assert.equal(call({revision:'stale'}).error,'changed');assert.equal(writes.length,0);
reset();assert.equal(call({text:'Иное ДЗ'}).error,'changed');assert.equal(writes.length,0);
reset();values[0]='other-student';assert.equal(call().error,'changed');assert.equal(writes.length,0);
reset();assert.equal(call({status:'checked'}).error,'bad_value');assert.equal(writes.length,0);
reset('checked');assert.equal(call({status:'solving'}).error,'changed');assert.equal(writes.length,0);
reset();assert.equal(call({status:'revise',feedback:''},true).error,'bad_value');assert.equal(writes.length,0);
reset('submitted');assert.equal(call({status:'revise',feedback:'Проверь знак'},true).ok,true);assert.equal(values[6],false);assert.equal(values[12],'Проверь знак');
reset('submitted');assert.equal(call({status:'checked',feedback:'Верно'},true).ok,true);assert.equal(values[6],true);
reset();assert.equal(call({status:'help',note:'Не понимаю условие'}).ok,true);assert.equal(values[6],false);
reset();assert.equal(call({note:''}).error,'bad_value');assert.equal(writes.length,0);
reset();assert.equal(call({photo:{mime:'text/html',data:'AA=='}}).error,'bad_value');assert.equal(uploads,0);
reset();assert.equal(call({note:'',photo:{name:'solution.png',mime:'image/png',data:'AA=='}}).ok,true);assert.equal(uploads,1);assert.equal(values[13],'https://drive.google.com/file/test');
reset('revise');assert.equal(call({status:'submitted',note:'Исправила'}).ok,true);
reset();values[12]='Сохрани этот комментарий';
assert.equal(call({status:'opened'}).hw.status,'opened');
assert.equal(values[12],'Сохрани этот комментарий');assert.equal(values[6],false);
assert.equal(call({status:'solving',revision:'new-revision'}).hw.status,'solving');
assert.equal(call({status:'opened',revision:'new-revision'}).hw.status,'solving');
assert.equal(writes.length,2);
reset('revise');assert.equal(call({status:'solving'}).hw.status,'revise');assert.equal(writes.length,0);
ctx.quizAssigned_=()=>({sh:sheet,row:2,values:values.slice()});
ctx.quizLate_=()=>'';
reset();assert.equal(ctx.quizActivity_('student-a',{activity:'opened'}).hw.status,'opened');
assert.equal(ctx.quizActivity_('student-a',{activity:'solving'}).hw.status,'solving');
assert.equal(ctx.quizActivity_('student-a',{activity:'opened'}).hw.status,'solving');
assert.equal(writes.length,2);
reset('checked');assert.equal(ctx.quizActivity_('student-a',{activity:'solving'}).hw.status,'checked');assert.equal(writes.length,0);
ctx.quizAssigned_=()=>null;
assert.equal(ctx.quizActivity_('student-a',{activity:'opened'}).error,'not_assigned');
// Public routing must reach workflow only after the existing student authorization.
const source=fs.readFileSync('kabinet-apps-script.txt','utf8');assert(source.indexOf('findStudentRow_(body.t)')<source.indexOf('body.workflow === true'));
assert(source.includes("case 'hwReview': { need();"));
console.log('Workflow checks passed: ownership, revisions, transitions, review, validation, photo and API guards.');

const snapshot = n => 'Автопроверка · День 1 · Базовый · Выполнено '+n+'% · Попытки по заданиям — 1✓ (вариант 2), 0–';
const save = n => call({status:'solving',note:snapshot(n),revision:values[15]});
ctx.Utilities.getUuid=()=> 'rev-'+writes.length;
reset();
values[11]='Вопрос';values[12]='Подсказка';values[13]='photo';
for(const percent of [10,50,100]){
 const res=save(percent);
 assert.equal(res.hw.status,'solving');
 assert.equal(res.hw.studentNote,snapshot(percent)+'\nВопрос');
 assert.equal(res.hw.studentNote,values[11]);
 assert.equal(res.hw.revision,values[15]);
 assert.equal(values[6],false);assert.equal(values[7],'');
 assert.equal(values[12],'Подсказка');assert.equal(values[13],'photo');
}
assert.equal(writes.length,3);save(100);assert.equal(writes.length,3);
assert.equal(call({status:'solving',note:snapshot(10)}).error,'changed');
call({status:'opened',revision:values[15]});assert.equal(values[11],snapshot(100)+'\nВопрос');
assert.equal(call({note:values[11],revision:values[15]}).hw.done,true);
assert.equal(save(10).error,'changed');
for(const st of ['help','revise']){reset(st);assert.equal(save(10).hw.status,st)}
for(const st of ['checked','done','submitted']){reset(st);assert.equal(save(10).error,'changed');assert.equal(writes.length,0)}
console.log('Draft save, repeated progress, refresh, explicit submission and review protections passed.');
