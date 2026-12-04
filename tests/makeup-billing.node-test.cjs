const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync(require.resolve('../kabinet-apps-script.txt'),'utf8');
const samara=(d,h)=>Date.parse(d+'T'+h+':00+04:00');
function context(){
 const props=new Map(),ledger=[];
 const ctx=vm.createContext({Date,Utilities:{getUuid:()=>String(Math.random()),formatDate:()=>''},PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v),deleteProperty:k=>props.delete(k)})}});
 vm.runInContext(src,ctx);
 ctx.billingRows_=()=>ledger.map(x=>({...x}));ctx.billingAppend_=(_,items)=>ledger.push(...items.map(x=>({...x})));
 return {ctx,ledger,props};
}
test('two cancelled lessons keep distinct requests and fourteen day limits',()=>{
 const {ctx,props}=context(),now=samara('2026-12-04','08:00');
 const dates=[samara('2026-12-03','09:00'),samara('2026-12-04','09:00')];
 const cfg={minutes:null,moves:[],states:dates.map(t=>({from:t,start:t,status:'cancelled',makeup:true,deadlineBase:t}))};
 props.set('LESSON_A',JSON.stringify(cfg));
 ctx.lrBusy_=()=>[];ctx.lrAvailability_=()=>({});
 ctx.lrWindows_=(_,__,___,deadline)=>[samara('2026-12-05','10:00'),deadline-3600000,deadline];
 const pupil={row:['','','','', 'чт 09:00'],time:'09:00'};
 const requests=[];
 dates.forEach((date,i)=>{
  const options=ctx.lrPupilOptions_(null,'A',pupil,'makeup',now,date);
  assert.equal(options.options.length,2);
  assert.equal(options.options.at(-1),ctx.lrSamaraDay_(date)+15*86400000-3600000);
  const result=ctx.lrRequest_(null,'A',pupil,{kind:'makeup',expected:date,from:date,to:options.options[0]},now);
  assert.equal(result.ok,true);requests.push(result.request);
 });
 assert.equal(ctx.lrConfig_('A').states.filter(x=>x.makeupRequest?.status==='pending').length,2);
 assert.equal(ctx.lrDecideRequest_(null,'A',pupil,{id:requests[0].id,approve:true},now).ok,true);
 assert.equal(ctx.lrConfig_('A').states.filter(x=>x.makeupRequest?.status==='pending').length,1);
 assert.equal(ctx.lrDecideRequest_(null,'A',pupil,{id:requests[1].id,approve:false},now).ok,true);
 assert.equal(ctx.lrConfig_('A').states[0].makeupRequest.status,'rejected');
});
test('conducted lessons bill once, duplicate transfers are ignored and unmatched names block the batch',()=>{
 const {ctx,ledger}=context(),ss={};
 assert.equal(ctx.billingProfile_(ss,'A',{rate:150000,opening:0,payers:['Ольга Ивановна Н']}).ok,true);
 ctx.billingMark_(ss,'A',1,1,'done');ctx.billingMark_(ss,'A',1,1,'done');ctx.billingMark_(ss,'A',2,2,'done');
 assert.equal(ctx.billingBook_(ss,'A').balance,300000);
 const payments=[{id:'bank-1',date:'2026-12-04',payer:' ольга ивановна н ',amount:200000}];
 assert.equal(ctx.billingImport_(ss,'A',{payments}).added,1);
 assert.equal(ctx.billingImport_(ss,'A',{payments}).added,0);
 assert.equal(ctx.billingBook_(ss,'A').lessons[1].paid,50000);
 assert.match(ctx.billingImport_(ss,'A',{payments:[{...payments[0],id:'bank-2',payer:'Неизвестный'}]}).error,/Уточни/);
 assert.equal(ledger.filter(x=>x.type==='payment').length,1);
 ctx.billingMark_(ss,'A',2,2,'cancelled');assert.equal(ctx.billingBook_(ss,'A').balance,-50000);
});
