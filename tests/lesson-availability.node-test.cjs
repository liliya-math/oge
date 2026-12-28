const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../kabinet-apps-script.txt'), 'utf8');
const samara = (date, time) => Date.parse(date + 'T' + time + ':00+04:00');
const friday = '2026-11-06';
const saturday = '2026-11-07';
const hour = 3600000;
const workweek = [null, null, null, null, null, [540, 900], null];

function load(pupils = [], moves = {}, availability) {
  const rows = pupils.map(({code, days, active}) => {
    const row = Array(12).fill('');
    row[0] = code;
    row[4] = days;
    row[11] = active;
    return row;
  });
  const props = new Map(Object.entries(moves).map(([code,list]) => ['LESSON_' + code, JSON.stringify({minutes:null,moves:list})]));
  if (availability) props.set('LESSON_AVAILABILITY', JSON.stringify(availability));
  const sheet = {
    getLastRow: () => rows.length + 1,
    getRange: row => ({getValues: () => rows, getDisplayValues: () => pupils.map(p => [p.time || '']), setValue: value => {rows[row - 2][4] = value;}})
  };
  const ctx = vm.createContext({
    Date: class extends Date { static now() { return samara(friday, '08:00'); } },
    Utilities:{getUuid:()=> 'request-id', formatDate:()=> '00'},
    PropertiesService: {getScriptProperties: () => ({
      getProperty: key => props.get(key), setProperty:(key,value)=>props.set(key,value)
    })}
  });
  vm.runInContext(source, ctx);
  return {ctx, sheet: {getSheetByName: () => sheet}, rows};
}

test('windows leave room for a full lesson and respect blocked dates and hours', () => {
  const {ctx} = load();
  const availability = {week: workweek, blocks: [[friday, 630, 660]]};
  const now = samara(friday, '08:00');
  const expected = samara(friday, '09:00');
  const busy = [samara(friday, '12:15')];
  const end = samara('2026-11-08', '00:00');
  const windows = ctx.lrWindows_(availability, busy, now, end, expected);
  const times = ['11:00', '14:00'].map(time => samara(friday, time));
  assert.deepEqual(Array.from(windows), times);
  assert(!ctx.lrFits_(samara(friday, '14:30'), availability));
  assert(!ctx.lrFits_(samara(saturday, '10:00'), availability));
  assert.equal(ctx.lrWindows_({...availability, blocks: [[friday, 0, 1440]]}, busy, now, end, expected).length, 0);
  assert.throws(() => ctx.lrValidateAvailability_({...availability, blocks: [['2026-02-30', 0, 1440]]}), /bad_value/);
});

test('busy times combine every active pupil and use moved lessons instead of their old times', () => {
  const from = samara(friday, '09:00');
  const ownMove = samara(friday, '10:00');
  const otherFrom = samara(friday, '11:00');
  const otherMove = samara(friday, '13:00');
  const {ctx, sheet} = load([
    {code:'own', days:'пт 09:00, пт 12:30', active:true},
    {code:'other', days:'пт, сб', time:'11:00', active:true},
    {code:'paused', days:'пт 14:00', active:false},
  ], {own:[{from,to:ownMove}],other:[{from:otherFrom,to:otherMove}]});
  const busy = ctx.lrBusy_(sheet, from - hour, samara(friday, '15:00'), 'own', from);
  assert.deepEqual(Array.from(busy), [samara(friday, '12:30'), otherMove]);
  assert.equal(ctx.lrBusy_(sheet, otherMove - hour, otherMove + hour, 'own', from).length, 2);
  assert.equal(ctx.lrBusy_(sheet, otherMove, otherMove + hour, 'own', from).length, 0);
});

test('transfer windows start on the hour even when working hours start at half past', () => {
  const {ctx} = load();
  const availability = {week: workweek.map((hours, day) => day === 5 ? [570, 720] : hours), blocks: []};
  const windows = ctx.lrWindows_(availability, [], samara(friday, '08:00'), samara(saturday, '00:00'));
  assert.deepEqual(Array.from(windows), ['10:00', '11:00'].map(time => samara(friday, time)));
});

test('consecutive lessons need no additional break, but overlap remains forbidden', () => {
  const {ctx} = load();
  const at = time => samara(friday, time);
  const busy = ['09:00', '10:00', '11:00'].map(at);
  assert.equal(ctx.lrMoveError_(at('08:00'), busy), '');
  assert.equal(ctx.lrMoveError_(at('12:00'), busy), '');
  assert.equal(ctx.lrMoveError_(at('12:30'), busy), '');
  assert.equal(ctx.lrMoveError_(at('13:00'), busy), '');
  assert.equal(ctx.lrMoveError_(at('11:30'), busy), 'lesson_conflict');
  assert.equal(ctx.lrMoveError_(at('11:00'), ['09:00', '10:00', '12:30'].map(at)), '');
  assert.equal(ctx.lrMoveError_(at('11:00'), ['09:00', '10:00', '13:00'].map(at)), '');
  const availability = {week: workweek, blocks: []};
  const windows = ctx.lrWindows_(availability, busy, at('08:00'), samara(saturday, '00:00'));
  assert.deepEqual(Array.from(windows), ['12:00', '13:00', '14:00'].map(at));
});

test('published working hours permit an eighth non-overlapping lesson', () => {
  const {ctx} = load();
  const at = time => samara(friday, time);
  const six = ['08:00', '09:00', '10:00', '12:00', '13:00', '14:00'].map(at);
  assert.equal(ctx.lrMoveError_(at('20:00'), six), '');
  const seven = six.concat(at('16:00'));
  assert.equal(ctx.lrMoveError_(at('20:00'), seven), '');
  const availability = {week: workweek.map((hours, day) => day === 5 ? [480, 1320] : hours), blocks: []};
  assert.deepEqual(Array.from(ctx.lrWindows_(availability, seven, at('19:00'), samara(saturday, '00:00'))), ['20:00','21:00'].map(at));
  assert.equal(ctx.lrMoveError_(samara(saturday, '20:00'), seven), '');
});

test('a lesson spanning midnight blocks overlapping time but not an unrelated evening', () => {
  const {ctx} = load();
  const at = time => samara(friday, time);
  const busy = ['08:00', '09:00', '10:00', '12:00', '13:00', '14:00'].map(at);
  const previous = samara('2026-11-05', '23:30');
  assert.equal(ctx.lrMoveError_(at('00:00'), [previous, ...busy]), 'lesson_conflict');
  assert.equal(ctx.lrMoveError_(at('18:00'), [previous, ...busy]), '');
  assert.equal(ctx.lrMoveError_(at('18:00'), [previous - hour, ...busy]), '');
});


test('extra dates extend working hours or open a day off, with closed hours taking precedence', () => {
  const {ctx} = load();
  const availability = {week: workweek, blocks: [[friday, 1140, 1200]], extra: [[friday, 1080, 1260], [saturday, 1080, 1260]]};
  const windows = Array.from(ctx.lrWindows_(availability, [], samara(friday, '17:00'), samara('2026-11-08','00:00')));
  assert(windows.includes(samara(friday, '20:00')));
  assert(!windows.includes(samara(friday, '19:00')));
  assert(!windows.includes(samara(saturday, '17:00')));
  assert(windows.includes(samara(saturday, '18:00')));
  assert(!windows.includes(samara(saturday, '21:00')));
});

test('pupil requests leave the timetable alone until teacher approval and recheck availability', () => {
  const availability = {week: workweek, blocks: [], extra: [[saturday, 1080, 1260]]};
  const {ctx,sheet,rows} = load([{code:'pupil',days:'пт 10:00',active:true},{code:'other',days:'',active:true}],{},availability);
  const st = {row:rows[0],index:2,time:''};
  const now = samara(friday,'08:00'), to = samara(saturday,'18:00');
  const options = ctx.lrPupilOptions_(sheet,'pupil',st,'once',now);
  assert(options.options.includes(to));
  assert(!ctx.lrPupilOptions_(sheet,'pupil',st,'weekly',now).options.includes(to));
  const result = ctx.lrRequest_(sheet,'pupil',st,{kind:'once',from:options.from,expected:options.expected,to},now);
  assert.equal(result.request.status,'pending');
  assert.equal(ctx.lrConfig_('pupil').moves.length,0);
  rows[1][4] = 'сб 18:00';
  const approval = {id:result.request.id,approve:true};
  assert.equal(ctx.lrDecideRequest_(sheet,'pupil',st,approval,now).error,'lesson_request_stale');
  rows[1][4] = '';
  assert(ctx.lrDecideRequest_(sheet,'pupil',st,approval,now).ok);
  assert.equal(ctx.lrConfig_('pupil').moves[0].to,to);
  assert.equal(ctx.lrConfig_('pupil').request.status,'approved');
  assert(ctx.lrDecideRequest_(sheet,'pupil',st,approval,now).ok);
  assert.equal(ctx.lrConfig_('pupil').moves.length,1);
});

test('weekly approval replaces only the requested slot and keeps the pupil timezone', () => {
  const week = workweek.map((hours, day) => day === 6 ? [540, 900] : hours);
  const {ctx,sheet,rows} = load([{code:'pupil',days:'[Москва] пт 10:00, сб 11:00 | Europe/Moscow',active:true}],{}, {week,blocks:[]});
  const st = {row:rows[0],index:2,time:''}, now = samara(friday,'08:00');
  const to = samara(friday,'12:00');
  const {from,expected,options} = ctx.lrPupilOptions_(sheet,'pupil',st,'weekly',now);
  assert(options.includes(to));
  const request = ctx.lrRequest_(sheet,'pupil',st,{kind:'weekly',from,expected,to},now).request;
  assert(ctx.lrDecideRequest_(sheet,'pupil',st,{id:request.id,approve:true},now).ok);
  assert.equal(rows[0][4],'[Москва] пт 12:00, сб 11:00 | Europe/Moscow');
  assert.equal(ctx.lrPublicRequest_(ctx.lrConfig_('pupil').request).appliedDays,undefined);
});

test('cancelling one occurrence takes it out of busy times and reminders and undo rechecks new blocks', () => {
  const from = samara(friday, '10:00');
  const moved = samara(friday, '12:00');
  const now = samara(friday, '08:00');
  const {ctx, sheet, rows} = load([{code:'pupil', days:'пт 10:00', active:true}],
    {pupil:[{from,to:moved}]}, {week:workweek,blocks:[]});
  const student = {row:rows[0],time:''};
  const mark = {from,start:moved,status:'cancelled',expected:''};
  assert.equal(ctx.lrSetStatus_(sheet,'pupil',student,mark,now).ok,true);
  const cfg = ctx.lrConfig_('pupil');
  assert.equal(ctx.lrApplyMoves_([from],cfg.moves,now,cfg.states).length,0);
  assert.equal(ctx.lrBusy_(sheet,now,moved+hour).length,0);
  assert.equal(ctx.lrSetStatus_(sheet,'pupil',student,mark,now).error,'changed');
  assert.equal(ctx.lrSetBlock_(sheet,{block:[friday,720,780,'Маникюр']},now).ok,true);
  assert.equal(ctx.lrSetStatus_(sheet,'pupil',student,{...mark,status:'',expected:'cancelled'},now).error,'lesson_unavailable');
  assert.equal(ctx.lrSetBlock_(sheet,{original:[friday,720,780,'Маникюр'],block:null},now).ok,true);
  assert.equal(ctx.lrSetStatus_(sheet,'pupil',student,{...mark,status:'',expected:'cancelled'},now).ok,true);
  assert.deepEqual(Array.from(ctx.lrBusy_(sheet,now,moved+hour)),[moved]);
});

test('named blocks cover a range and cannot replace a live lesson', () => {
  const now = samara(friday, '08:00');
  const {ctx, sheet} = load([{code:'pupil',days:'пт 12:00',active:true}],{}, {week:workweek,blocks:[]});
  assert.equal(ctx.lrSetBlock_(sheet,{block:[friday,660,780,'Маникюр']},now).error,'lesson_conflict');
  const result = ctx.lrSetBlock_(sheet,{block:[friday,600,720,'  Маникюр  ']},now);
  assert.equal(result.ok,true);
  assert.equal(result.availability.blocks[0][3],'Маникюр');
  assert.equal(ctx.lrFits_(samara(friday,'11:00'),result.availability),false);
  assert.equal(ctx.lrFits_(samara(friday,'12:00'),result.availability),true);
});

test('marking a lesson as conducted requires its scheduled start and is available for past lessons', () => {
  const {ctx, sheet, rows} = load([{code:'pupil',days:'пт 10:00',active:true}],{}, {week:workweek,blocks:[]});
  const start = samara(friday,'10:00');
  const student = {row:rows[0],time:''};
  assert.equal(ctx.lrSetStatus_(sheet,'pupil',student,{from:start,start,status:'done',expected:''},start-hour).error,'bad_value');
  assert.equal(ctx.lrSetStatus_(sheet,'pupil',student,{from:start,start,status:'done',expected:''},start+hour).ok,true);
  assert.equal(ctx.lrConfig_('pupil').states[0].status,'done');
});

test('additional lesson appears only on its date and respects closures and occupied times', () => {
  const now = samara(friday, '08:00');
  const start = samara(friday, '10:00');
  const {ctx, sheet, rows} = load(
    [{code:'pupil',days:'пт 09:00',active:true}], {},
    {week:workweek,blocks:[[friday,660,720,'Недоступно для записи']]}
  );
  const student = {row:rows[0],time:''};
  assert.equal(ctx.lrAddExtra_(sheet,'pupil',student,samara(friday,'09:00'),now).error,'lesson_conflict');
  assert.equal(ctx.lrAddExtra_(sheet,'pupil',student,samara(friday,'11:00'),now).error,'lesson_unavailable');
  assert.equal(ctx.lrAddExtra_(sheet,'pupil',student,start,now).ok,true);
  assert.equal(ctx.lrAddExtra_(sheet,'pupil',student,start,now).error,'lesson_conflict');
  assert.equal(rows[0][4],'пт 09:00');
  const cfg = ctx.lrConfig_('pupil');
  assert.equal(cfg.moves[0].extra,true);
  assert.deepEqual(Array.from(ctx.lrApplyMoves_([],cfg.moves,now)),[start]);
  assert.equal(ctx.lrSetStatus_(sheet,'pupil',student,{from:start,start,status:'done',expected:''},start+hour).ok,true);
  assert.equal(ctx.lrConfig_('pupil').states[0].extra,true);
});

test('a one-off opening publishes one hour outside work, follows occupancy and can be removed', () => {
  const now = samara(friday, '08:00');
  const start = samara(saturday, '11:00');
  const end = samara('2026-11-09','00:00');
  const {ctx, sheet, rows} = load([{code:'pupil',days:'',active:true}],{}, {week:Array(7).fill(null),blocks:[]});
  const student = {row:rows[0],time:''};
  const open = ctx.lrSetOpening_(sheet,{start,open:true},now);
  assert.equal(open.ok,true);
  assert.equal(rows[0][4],'');
  assert.deepEqual(Array.from(ctx.lrWindows_(ctx.lrAvailability_(),[],now,end,0)),[start]);
  assert.equal(ctx.lrFits_(start-hour,ctx.lrAvailability_()),false);
  assert.equal(ctx.lrFits_(start+hour,ctx.lrAvailability_()),false);
  assert.equal(ctx.lrAddExtra_(sheet,'pupil',student,start,now).ok,true);
  assert.equal(ctx.lrWindows_(ctx.lrAvailability_(),ctx.lrBusy_(sheet,now,end),now,end,0).length,0);
  assert.equal(ctx.lrSetOpening_(sheet,{start,open:false},now).ok,true);
  assert.equal(ctx.lrAvailability_().openings.length,0);
  const next = start+hour;
  assert.equal(ctx.lrSetBlock_(sheet,{block:[saturday,720,780,'Недоступно для записи']},now).ok,true);
  assert.equal(ctx.lrSetOpening_(sheet,{start:next,open:true},now).error,'lesson_unavailable');
});

test('public windows distinguish stable weekly times from one-off openings and later conflicts', () => {
  const now = samara(friday, '08:00');
  const weekly = samara(friday, '11:00');
  const blockedNextWeek = samara(friday, '12:00');
  const oneOff = samara(friday, '10:00');
  const extraDate = samara(saturday, '11:00');
  const {ctx, sheet} = load([], {}, {
    week:workweek,
    blocks:[['2026-11-20',720,780]],
    extra:[[saturday,660,720]],
    openings:[oneOff]
  });
  const result = ctx.lrPublicWindows_(sheet, now);
  for (const time of [weekly,blockedNextWeek,oneOff,extraDate]) assert.ok(result.windows.includes(time));
  assert.ok(result.weekly.includes(weekly));
  for (const time of [blockedNextWeek,oneOff,extraDate]) assert.ok(!result.weekly.includes(time));
});

test('pupil can request an extra lesson independently of their next lesson and approval creates a one-off', () => {
  const now = samara(friday, '08:00');
  const start = samara(friday, '11:00');
  const {ctx, sheet, rows} = load(
    [{code:'pupil',days:'',active:true}], {}, {week:workweek,blocks:[]}
  );
  const student = {row:rows[0],time:''};
  const options = ctx.lrPupilOptions_(sheet,'pupil',student,'extra',now);
  assert.equal(options.from,null);
  assert.equal(options.expected,null);
  assert.ok(options.options.includes(start));
  const result = ctx.lrRequest_(sheet,'pupil',student,{kind:'extra',from:null,expected:null,to:start},now);
  assert.equal(result.request.status,'pending');
  assert.equal(result.request.kind,'extra');
  assert.equal(ctx.lrConfig_('pupil').moves.length,0);
  assert.equal(ctx.lrRequest_(sheet,'pupil',student,{kind:'extra',from:null,expected:null,to:start},now).error,'lesson_request_pending');
  assert.equal(ctx.lrDecideRequest_(sheet,'pupil',student,{id:result.request.id,approve:true},now).ok,true);
  assert.equal(ctx.lrDecideRequest_(sheet,'pupil',student,{id:result.request.id,approve:true},now).ok,true);
  const cfg = ctx.lrConfig_('pupil');
  assert.equal(cfg.request.status,'approved');
  assert.equal(cfg.moves.length,1);
  assert.equal(cfg.moves[0].to,start);
  assert.equal(cfg.moves[0].extra,true);
  assert.equal(rows[0][4],'');
  assert.ok(ctx.lrBusy_(sheet,now,start+hour).includes(start));
});

test('extra lesson approval rechecks availability while the request is pending', () => {
  const now = samara(friday, '08:00');
  const start = samara(friday, '11:00');
  const {ctx, sheet, rows} = load(
    [{code:'pupil',days:'пт 10:00',active:true}], {}, {week:workweek,blocks:[]}
  );
  const student = {row:rows[0],time:''};
  const result = ctx.lrRequest_(sheet,'pupil',student,{kind:'extra',from:null,expected:null,to:start},now);
  assert.ok(result.ok);
  assert.ok(ctx.lrSetBlock_(sheet,{block:[friday,660,720]},now).ok);
  assert.equal(ctx.lrDecideRequest_(sheet,'pupil',student,{id:result.request.id,approve:true},now).error,'lesson_request_stale');
  assert.equal(ctx.lrConfig_('pupil').moves.length,0);
  assert.equal(ctx.lrConfig_('pupil').request.status,'pending');
  assert.ok(ctx.lrDecideRequest_(sheet,'pupil',student,{id:result.request.id,approve:false},now).ok);
  assert.equal(ctx.lrConfig_('pupil').request.status,'rejected');
  assert.equal(rows[0][4],'пт 10:00');
});

test('saved extra and transfer requests use the teacher notice; simulated delivery failure keeps the request', () => {
  const start = samara(friday, '11:00');
  const {ctx, sheet, rows} = load(
    [{code:'pupil',days:'пт 10:00',active:true}], {}, {week:workweek,blocks:[]}
  );
  rows[0][1] = 'Ученик';
  rows[0][14] = 'Тестовый';
  ctx.findStudentRow_ = () => ({row:rows[0],time:''});
  ctx.SpreadsheetApp = {getActive:()=>sheet};
  ctx.Utilities.formatDate = (_, zone, part) => {
    assert.equal(zone,'Europe/Samara');
    return {u:'5',d:'6',M:'11','HH:mm':'11:00'}[part];
  };
  ctx.json_ = value => value;
  let locked = false;
  ctx.LockService = {getScriptLock:()=>({waitLock:()=>{locked=true;},releaseLock:()=>{locked=false;}})};
  const notices = [];
  ctx.telegramAvailable_ = () => true;
  ctx.telegramTeacherChat_ = () => 'test-teacher';
  ctx.telegramApi_ = (method, body) => {
    assert.equal(method, 'sendMessage');
    assert.equal(body.chat_id, 'test-teacher');
    assert.equal(locked,false);
    notices.push(body);
    throw new Error('test delivery failure');
  };
  const submit = to => ctx.doPostRun_({postData:{contents:JSON.stringify({
    t:'pupil',lessonRequest:{kind:'extra',from:null,expected:null,to}
  })}});
  assert.equal(submit(start-hour).error,'lesson_request_stale');
  assert.equal(notices.length,0);
  assert.equal(submit(start).ok,true);
  assert.equal(submit(start).error,'lesson_request_pending');
  assert.equal(notices.length,1);
  assert.ok(notices[0].reply_markup.inline_keyboard[0].length >= 2);
  assert.match(notices[0].text,/Ученик Тестовый\nДополнительное занятие/);
  assert.match(notices[0].text,/11:00 по Самаре/);
  assert.equal(ctx.lrConfig_('pupil').request.status,'pending');
  assert.equal(ctx.lrDecideRequest_(sheet,'pupil',{row:rows[0],time:''},{id:'request-id',approve:false},samara(friday,'08:00')).ok,true);
  const original = start-hour;
  assert.equal(ctx.doPostRun_({postData:{contents:JSON.stringify({
    t:'pupil',lessonRequest:{kind:'once',from:original,expected:original,to:start}
  })}}).ok,true);
  assert.equal(notices.length,2);
  assert.match(notices[1].text,/Перенос занятия/);
});
