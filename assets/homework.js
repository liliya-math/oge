/* Permanent math notation, independent of any seasonal decoration. */
(()=>{if(window.LiliMathNotation||document.querySelector('script[data-lili-math-notation]'))return;const s=document.createElement('script');s.src='/assets/math-notation.js?v=1';s.dataset.liliMathNotation='1';s.async=true;document.head.append(s);})();
window.Homework=(()=>{
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 // A run of mathematical notation stays together. Prose, SVG and explicit
 // line breaks between separate problems keep their existing layout.
 const notation=/[0-9A-Za-zα-ωΑ-Ω∠√∞≤≥≠=<>+−×·÷±:\/^_{}()[\]|∣□∈∉∪∩π!°²³⁰¹⁴⁵⁶⁷⁸⁹₀-₉-](?:(?:[0-9A-Za-zα-ωΑ-Ω∠√∞≤≥≠=<>+−×·÷±:\/^_{}()[\]|∣□∈∉∪∩π!°²³⁰¹⁴⁵⁶⁷⁸⁹₀-₉-]|(?<=\d)[.,](?=\d)|(?<=\d);(?=\s*[-−\d])|[ \u00a0\u202f])*(?<!\s))?/gu;
 const mathSignal=/[∠√∞≤≥≠=<>+−×·÷±\/^_∣□∈∉∪∩π!°²³⁰¹⁴⁵⁶⁷⁸⁹₀-₉]|\d\s*[:–-]\s*\d|\d\s*[a-zA-Z](?![a-zA-Z])/u;
 const operand=String.raw`(?:\([^()]+\)|(?:√[\dA-Za-z]+|\d+(?:[.,]\d+)?(?:[A-Za-z]{1,4})?|[a-zA-Z]{1,4}))(?:\^\{?-?\d+\}?|_[0-9]+|[²³⁴⁵⁶⁷⁸⁹₀-₉])*`;
 const fraction=new RegExp('(?<![\\p{L}\\p{N}])('+operand+') */ *('+operand+')(?![\\p{L}\\p{N}])','gu');
 function mathGlyphs(value){
  return escape(value).replace(/&lt;=/g,'≤').replace(/&gt;=/g,'≥').replace(/!=/g,'≠')
   .replace(/\^\{?(-?\d+)\}?/g,'<sup>$1</sup>').replace(/_(\d+)/g,'<sub>$1</sub>')
 }
 function formula(value,display){
  const chunks=[];
  let start=0;
  for(const match of value.matchAll(fraction)){
   chunks.push(mathGlyphs(value.slice(start,match.index)));
   chunks.push('<span class="frac"><span>'+mathGlyphs(match[1])+'</span><span>'+mathGlyphs(match[2])+'</span></span>');
   start=match.index+match[0].length;
  }
  chunks.push(mathGlyphs(value.slice(start)));
  const focus=value.length>=20?' tabindex="0" title="Если формула шире экрана, её можно прокрутить."':'';
  return '<span class="math-expression'+(display?' math-display':'')+'"'+focus+'><span class="math-content">'+chunks.join('')+'</span></span>'
 }
 function fmt(value,standalone=true){
  return String(value).split(/(<svg[\s\S]*?<\/svg>|<br>)/g).map((segment,i)=>{
   if(i%2)return segment;
   segment=segment.replace(/« +/g,'«').replace(/ +»/g,'»');
   let html='', start=0;
   for(const match of segment.matchAll(notation)){
    const raw=match[0], index=match.index;
    if(!/[\dA-Za-zα-ωΑ-Ω∞□]/u.test(raw))continue;
    if(!mathSignal.test(raw)&&!(raw.trim()===segment.trim()&&/\d/.test(raw)))continue;
    let from=index, end=index+raw.length;
    if(segment[index-1]==='«'&&segment[end]==='»'){
     from--;
     end++;
    }
    const punctuation=/^[.,?!;:…]+(?!\d)/.exec(segment.slice(end))?.[0]||'';
    const to=end+punctuation.length;
    const display=standalone&&!segment.slice(0,from).trim()&&!segment.slice(to).trim();
    html+=escape(segment.slice(start,from))+formula(segment.slice(from,to),display);
    start=to;
   }
   return html+escape(segment.slice(start));
  }).join('')
 }
 const models={
  '5-101':'<table aria-label="Разряды числа 5072"><tr><th>Тыс.</th><th>Сот.</th><th>Дес.</th><th>Ед.</th></tr><tr><td>5</td><td>0</td><td>7</td><td>2</td></tr></table>',
  '7G-109':'<svg viewBox="0 0 280 150" role="img" aria-label="AB и CD пересекаются в O. Слева угол AOC, справа BOD"><path d="M37 115L243 35M37 35L243 115" stroke="#f3ece2" stroke-width="2"/><path d="M102 60Q96 75 102 90M178 60Q184 75 178 90" fill="none" stroke="#f5dc6a" stroke-width="3"/><g fill="#f3ece2" text-anchor="middle" font-size="17"><text x="25" y="130">A</text><text x="255" y="32">B</text><text x="25" y="32">C</text><text x="255" y="130">D</text><text x="140" y="60">O</text><text x="73" y="81">42°</text><text x="205" y="81">?</text></g></svg>'
 };
 function sketch(label,path,letters,marks=''){
  const text=letters.map(([x,y,t])=>'<text x="'+x+'" y="'+y+'">'+t+'</text>').join('');
  return '<svg viewBox="0 0 280 150" role="img" aria-label="'+label+'"><path stroke="#b6cbe3" stroke-width="2" fill="none" d="'+path+'"/><path stroke="#f5dc6a" stroke-width="2" fill="none" d="'+marks+'"/><g text-anchor="middle" fill="#f3ece2" font-size="16">'+text+'</g></svg>';
 }
 function figure(ids,model){for(const id of ids.split(' '))models[id]=model}
 figure('7G-101 7G-106 7G-951 5-102',sketch('M между A и B. Слева четыре единицы, справа семь.','M24 80H255M24 73V87M108 73V87M255 73V87',[[24,108,'A'],[108,108,'M'],[255,108,'B'],[66,63,'4'],[181,63,'7']]));
 figure('7G-108 OGE-15-1',sketch('Луч OC делит развёрнутый угол AOB. Слева 64 градуса.','M22 117H257M140 117L94 23',[[22,139,'A'],[140,139,'O'],[257,139,'B'],[93,17,'C'],[81,96,'64°'],[188,89,'?']],'M110 117A30 30 0 0 1 127 90M125 86A35 35 0 0 1 175 117'));
 figure('7G-503 7G-514',sketch('Медиана BM делит AC на равные части','M32 117L105 26L248 117ZM105 26L140 117',[[31,137,'A'],[105,18,'B'],[248,137,'C'],[140,137,'M']],'M85 110V124M194 110V124'));
 const iso='M36 116L140 26L244 116Z',ticks='M81 64l13 15M186 79l13 -15';
 figure('7G-111 OGE-15-3',sketch('AB равно BC, основание AC равно восьми',iso,[[25,128,'A'],[140,18,'B'],[255,128,'C'],[140,138,'8']],ticks));
 figure('7G-112 7G-701 OGE-15-2',sketch('При равных AB и BC углы A и C равны. Схема без масштаба','M90 123L140 28L190 123Z',[[77,135,'A'],[140,19,'B'],[203,135,'C'],[140,82,'44°']],'M108 71l14 8M158 79l14 -8'));
 figure('7G-113 7G-505 5-118 5-519 6-129',sketch('Диаметр AB проходит через центр O','M80 75a60 60 0 1 0 120 0a60 60 0 1 0 -120 0M80 75H200',[[65,81,'A'],[215,81,'B'],[140,61,'O']],'M140 70V80'));
 figure('7G-124 7G-510 7G-704 OGE-18-2',sketch('AH перпендикулярен прямой HB, AB наклонная','M20 121H255M100 121V25L172 121',[[100,17,'A'],[100,141,'H'],[172,141,'B'],[80,81,'4'],[157,72,'5']],'M100 106H115V121'));
 figure('7G-518 OGE-04-1 OGE-15-5',sketch('Катеты AC и BC, прямой угол C','M66 21V120H198Z',[[52,24,'A'],[212,130,'B'],[52,135,'C'],[45,74,'3'],[132,140,'4']],'M66 107H79V120'));
 figure('5-104 6-130 OGE-07-2',sketch('От двух до четырнадцати четыре равных шага','M16 73H264l-9 -5M264 73l-9 5M25 67V79M80 67V79M135 67V79M190 67V79M245 67V79',[[25,102,'2'],[80,102,'?'],[245,102,'14']],'M25 58v-8H80v8'));
 figure('6-115 5-526',sketch('Пять равных частей составляют сорок. Берём первые три.','M20 55H260V96H20ZM68 55V96M116 55V96M164 55V96M212 55V96',[[140,36,'40'],[44,82,'8'],[92,82,'8'],[140,82,'8']],'M20 103v10H164v-10'));
 figure('5-119 5-520',sketch('Третий шаг от нуля на отрезке из пяти равных долей','M20 77H260M20 70V84M68 70V84M116 70V84M164 70V84M212 70V84M260 70V84',[[20,110,'0'],[260,110,'1'],[164,54,'?']],'M20 77H164M164 68V86'));
 function explain(parts){
  return '<section class="reason"><h3>Почему это работает</h3>'+fmt(parts.why)+'</section>'
 }
 function check(parts){
  return '<section class="unit probe"><h3>Проверь себя</h3>'+fmt(parts.ask)+'<details><summary>Сверить рассуждение</summary>'+fmt(parts.answer)+'</details></section>'
 }
 function lesson(id,rule,title,d){
  const day=id+'@'+(d+1);
  const parts=hwLessons.get(day)||hwLessons.get(id);
  const [goal,problem,first,last,error]=parts;
  const related={
   '6-115':['5-119','6-115','5-708','6-121','5-708','6-115'],
   '8A-120':['8A-119','8A-120','8A-120','8A-123','8A-501','8A-124'],
   '5-951':['5-101','5-106','5-108','5-110','5-113','5-115'],
   '5-952':['5-119','5-121','5-124','5-125','5-128','5-135'],
   '6-951':['6-108','6-109','6-111','6-114','6-120','6-121'],
   '6-952':['6-131','6-133','6-136','6-137','6-138','6-144'],
   '7G-951':['7G-101','7G-102','7G-103','7G-106','7G-108','7G-109'],
   '7G-952':['7G-110','7G-111','7G-112','7G-114','7G-115','7G-116'],
   '7G-954':['7G-121','7G-122','7G-123','7G-124','7G-506','7G-507']
  }[id]?.[d];
  const example=related&&hwLessons.get(related);
  const more=example&&example[1]!==problem?'<details><summary>Ещё один пример</summary>'+example.slice(1,4).map(x=>'<p>'+fmt(x)+'</p>').join('')+'</details>':'';
  let prior=({
   '5-101':'Десять единиц составляют один десяток. В записи 14 один десяток и четыре единицы',
   '7G-109':'Развёрнутый угол равен 180°',
   'OGE-08-2':'Формула разности квадратов. a² − b² = (a − b)(a + b)',
   '6-101':'Если 12 : 3 = 4 без остатка, то 12 делится на 3 нацело',
   '7A-114':'Множитель перед скобкой относится к каждому слагаемому. 2(x + 3) = 2x + 6'
  })[id];
  const prerequisites=[
   [/биссектрис|угол|угл|∠/i,'Прямой угол равен 90°, развёрнутый — двум прямым, то есть 180°'],
   [/радиус|окружност|диаметр/i,'Радиус соединяет центр с точкой окружности. Диаметр состоит из двух радиусов'],
   [/площад|клетк/i,'Единица площади — квадрат со стороной 1. Два ряда по три таких квадрата занимают 6 квадратных единиц'],
   [/периметр|длин|отрез|треугольник/i,'Длины складывают в одинаковых единицах. 1 см + 2 мм = 10 мм + 2 мм = 12 мм'],
   [/процент|%/i,'100% — всё целое. Его половина составляет 50%'],
   [/дроб|знаменат|числител|дол[яиею]|[0-9]\/[0-9]/i,'В записи 2/5 нижнее число показывает, на сколько равных долей разделили целое, верхнее — сколько взяли'],
   [/неравен|промежут|[<>≤≥]/i,'На числовой прямой большее число правее. Например, −1 > −3'],
   [/график|координат|прямой y/i,'В паре (2, 5) первая координата x = 2, вторая y = 5'],
   [/степен|квадрат|корн|²|³/i,'Квадрат числа — произведение двух одинаковых множителей. (−3)² = (−3) · (−3) = 9'],
   [/уравнен|[xy]/i,'Буква заменяет число. При x = 4 запись 3x означает 3 · 4 = 12'],
   [/скорост|путь|стоимост/i,'Если за каждый час пройдено по 3 км, то за 2 часа пройдено 3 + 3 = 6 км'],
   [/дели|кратн|групп|множит/i,'Деление можно проверить умножением. 12 : 4 = 3, так как 3 · 4 = 12'],
   [/десятич|цифр|разряд|округл/i,'В числе 24,5 два десятка, четыре единицы и пять десятых'],
   [/слож|сумм|вычи/i,'Сложение и вычитание отменяют друг друга. 8 + 3 = 11, значит, 11 − 3 = 8']
  ];
  prior ||= prerequisites.find(([pattern])=>pattern.test(goal+' '+problem))?.[1]||first.split('. ')[0].replace(/\.$/,'');
  const review=id==='5-101'&&d!==1?'<section class="unit example"><h3>Разряды в практике</h3>'+models[id]+fmt(hwLessons.get(id).slice(2,4).join(' '))+'<p><b>Проверь ноль.</b> '+fmt(hwLessons.get(id)[4])+'</p></section>':'';
  rule=parts.rule||rule;
  const memo=rule;
  const guide=parts.diagram&&window.oge17Guide?'<details class="area-guide"><summary>📘 Полный гид по заданию 17 ОГЭ по математике «Площади фигур»</summary>'+window.oge17Guide()+'</details>':'';
  const checklist=!guide&&parts.checklist?'<details><summary>Чек-лист перед ответом</summary>'+parts.checklist.map((line,i)=>'<p class="step"><b>'+(i+1)+'</b><span>'+fmt(line)+'</span></p>').join('')+'</details>':'';
  const model=review?'':parts.diagram?(window.oge17Figure?window.oge17Figure(id.slice(7)):'<div class="area-sketch">'+sketch(...parts.diagram)+'</div>'):models[id]||'';
  return '<header class="theory"><span>Теория · День '+(d+1)+'</span><h2>'+fmt(title)+'</h2><h3>Что ты научишься делать</h3><p>'+fmt(goal[0].toUpperCase()+goal.slice(1)+'.')+'</p>'+
   (rule.startsWith(prior)?'':'<p><b>Вспомни.</b> '+fmt(prior+'.')+'</p>')+'</header>'+guide+(window.quadraticGuide?.(id,d)||'')+(window.similarityGuide?.show(id)||'')+
   '<section class="unit law"><h3>Правило</h3><div class="key">'+fmt(rule)+(window.similarityGuide?.figure(id)||'')+(parts.diagram&&window.oge17Figure?window.oge17Figure(id):'')+'</div>'+explain(parts)+'</section>'+
   '<section class="unit example"><h3>Пример по шагам</h3><p>'+fmt(problem)+'</p>'+model+
   [first,last].filter(Boolean).flatMap(x=>x.split(/(?<=\.) (?=[А-ЯЁA-Z0-9∠])/)).map((x,i)=>'<p class="step"><b>'+(i+1)+'</b><span>'+fmt(x)+'</span></p>').join('')+'</section>'+
   '<section class="unit error"><h3>Частая ошибка</h3>'+fmt(error)+'</section>'+
   (id.startsWith('OGE-')?'<p>ОГЭ · первая часть. В бланк запиши только ответ. В заданиях 20–25 нужно привести решение с обоснованием.</p>':'')+
   review+check(parts)+more+checklist+'<details><summary>Наизусть</summary>'+fmt(memo)+'</details><h2>Проверка правила</h2>'
 }
 // Assign each problem model a different reasoning task on every return.
 // Rebuild earlier days deterministically, even when a pupil starts on day 6.
 const endings=/ (?:Выбери верный (?:способ решения|результат)|Какой ход решения верный|Как действовать|Какой шаг приведёт к правильному решению|Проверь ход решения\. Какой вариант верен|Ученик предлагает (?:такой шаг — )?«.*?». (?:Как следует действовать|Выбери верное действие)|Проверь предполагаемый ответ .*?\. Выбери верный результат)[.?]$/;
 const stem=q=>q.replace(endings,'');
 const signature=q=>stem(q).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/[\d⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,'#').trim();
 function schedule(sets){
  const used=new Map();
  return sets.map((set,d)=>{
   const keys=set.slice(0,5).map(([q])=>signature(q));
   const plan=[],taken=new Set();
   function assign(i){
    if(i===5)return true;
    const k=keys[i];
    if(!used.has(k))used.set(k,new Set());
    const previous=used.get(k);
    const sequence=Array.from({length:6},(_,n)=>(i+d+n)%6);
    for(const mode of sequence.concat(Array.from({length:16},(_,j)=>j+6))){
     if(taken.has(mode)||previous.has(mode))continue;
     taken.add(mode);previous.add(mode);plan[i]=mode;
     if(assign(i+1))return true;
     taken.delete(mode);previous.delete(mode);
    }
    return false;
   }
   if(!assign(0))throw Error('Нужны новые задания для дня '+(d+1));
   return plan;
  })
 }
 function choice(q,h,pos,yes,no,other){
  const opts=[no,other];opts.splice(pos,0,yes);return [q,pos,h,opts];
 }
 function revise(id,d,l,rows,make){
  if(id==='5-101'&&d===0){
   const tests=[
    ['На полке 12 книг. Какую запись используют для счёта всех книг по одной?','1, 2, …, 12','0, 1, …, 12','2, 4, …, 12','С какого числа ты назовёшь первую книгу?'],
    ['Было 9 единиц, добавили ещё одну. Почему теперь в записи две цифры?','Десять единиц собрали в один десяток','После 9 записывают две девятки','Каждый новый предмет требует новой цифры','Сколько единиц можно связать в полный десяток?'],
    ['Миша сказал, что 12 — цифра. В чём ошибка?','Это число записано двумя цифрами','Цифры начинаются с 10','Ошибки нет, ведь 12 — одно число','Посмотри, сколько знаков ты пишешь на бумаге.'],
    ['Сравни 4 десятка и 40 единиц. Кто прав?','Это одно и то же количество','4 десятка меньше, ведь 4 < 40','4 десятка больше, ведь десяток крупнее единицы','Размени каждый десяток на отдельные единицы.'],
    ['На билете «ряд 4, место 17, пассажиров 2». Сколько человек по нему едут?','2','17','4','Отдели номер места от количества людей.']
   ];
   return [...tests.map(([q,r,x,y,h],i)=>choice(q,h,rows[i][1],r,x,y)),...rows.slice(5)];
  }
  if(id==='OGE-19-1')return rows.map((row,i)=>{
   if(i>=5)return row;
   const [,a,h,opts]=row,r=opts[a],[x,y]=opts.filter((_,j)=>j!==a);
   const prompts=['Какое свойство действует без дополнительных условий?','Какая из трёх формулировок верна для всех таких фигур?'];
   if(i<2)return [prompts[i]+' Проверь в том числе фразу «'+x+'».',a,h,opts];
   if(i===2)return choice('Ученик записал «'+y+'». Как исправить утверждение?',h,a,r,x,'Оставить как есть');
   if(i===3)return choice('Сравни две гипотезы. ① '+x+'. ② '+r+'. Для какой можно привести контрпример?',h,a,'Только для первой','Для обеих','Только для второй');
   return choice('Выбери утверждение, которое можно использовать в доказательстве без дополнительных условий. Проверь, в частности, версию «'+y+'».',h,a,r,y,x);
  });
  if(['5-101','6-101','8A-120'].includes(id)||id.startsWith('7G-'))return rows;
  const sets=make?Array.from({length:d+1},(_,n)=>n===d?rows:make(n,l)):[rows];
  const modes=schedule(sets).at(-1);
  return rows.map((row,i)=>{
   if(i>=5)return row;
   const [q,a,h,opts]=row,task=stem(q),mode=modes[i];
   const r=opts[a],[x,y]=opts.filter((_,j)=>j!==a);
   const pick=(prompt,...choices)=>choice(task+' '+prompt,h,a,...choices);
   if(mode===0)return [q,a,h,opts];
   if(mode===1){
    const pair=[r,x];if((d+l+i)%2)pair.reverse();
    return pick('Сравни две записи. ① '+pair[0]+' ② '+pair[1]+'. Какая подходит?',pair[0]===r?'Только первая':'Только вторая',pair[0]===r?'Только вторая':'Только первая','Подходят обе');
   }
   if(mode===2)return pick('В тетради выбрали «'+x+'». Как исправить ошибку?','Заменить на «'+r+'»','Оставить как есть','Заменить на «'+y+'»');
   if(mode===3)return pick('Какие два варианта нужно отвергнуть?',[x,y].join(' и '),[r,x].join(' и '),[y,r].join(' и '));
   const [next,b,h2,other]=make((d+1)%6,l)[(i+1+d%4)%5],correct=other[b],bad=other[(b+1)%3];
   const second='<br>Б. '+stem(next);
   const answer=(one,two)=>'А. '+one+'<br>Б. '+two;
   if(mode===4)return choice('А. '+task+second+'<br>Подбери верную запись для каждого условия.',h+' '+h2,a,answer(r,correct),answer(x,correct),answer(r,bad));
   if(mode===5){
    const firstWrong=(i+d+l)%2;
    return choice('А. '+task+' Предложено «'+(firstWrong?x:r)+'».'+second+' Предложено «'+(firstWrong?correct:bad)+'».<br>Где нужно исправить решение?',h+' '+h2,a,firstWrong?'Только в А':'Только в Б',firstWrong?'Только в Б':'Только в А','В обоих решениях');
   }
   // Use a different example for transfer, never reveal today's practice key.
   const [p,v]=make((d+3)%6,l)[5+(i+mode)%5];
   const num=x=>{
    if(Number.isInteger(x))return String(x);
    for(let b=1;b<=100000;b++)if(Math.abs(Math.round(x*b)/b-x)<1e-10)return Math.round(x*b)+'/'+b;
    return String(x).replace('.',',')
   };
   const value=num(v);
   const more=[
    ['Определи знак второго результата.',v>0?'положительный':v<0?'отрицательный':'ноль',v>0?'отрицательный':'положительный'],
    ['Целое ли число даст второй пример?',Number.isInteger(v)?'целое':'нецелое',Number.isInteger(v)?'нецелое':'целое'],
    ['Найди пару с двумя ошибками.',value,num(v+1)],
    ['Сопоставь оба задания с записями.',value,num(v+1)],
    ['Между какими числами лежит второй результат?',num(v-1)+' и '+num(v+1),num(v+1)+' и '+num(v+3)],
    ['Сравни второй ответ с единицей.',v>1?'больше 1':v===1?'равен 1':'меньше 1',v>1?'меньше 1':'больше 1'],
    ['Если второй результат удвоить, что получится?',num(2*v),num(2*v+1)],
    ['Какая запись на единицу меньше второго результата?',num(v-1),num(v+1)],
    ['Сравни второй результат с десятью.',v>10?'больше 10':v===10?'равен 10':'меньше 10',v>10?'меньше 10':'больше 10'],
    ['Какая запись на единицу больше второго результата?',num(v+1),num(v-1)],
    ['Какова половина второго результата?',num(v/2),num(v/2+1)],
    ['Сколько получится при увеличении второго ответа в десять раз?',num(10*v),num(10*v+1)],
    ['Сколько получится при делении второго ответа на десять?',num(v/10),num(v/10+1)],
    ['Найди сумму второго ответа и его удвоенного значения.',num(3*v),num(3*v+1)],
    ['Какое число нужно прибавить ко второму ответу, чтобы получить 100?',num(100-v),num(101-v)],
    ['Назови четверть второго результата.',num(v/4),num(v/4+1)]
   ];
   const [prompt,yes,no]=more[mode-6];
   const text='А. '+task+'<br>Б. '+p+'<br>'+prompt;
   return mode===8?choice(text,h,a,answer(x,no),answer(y,yes),answer(r,no)):choice(text,h,a,answer(r,yes),answer(y,yes),answer(r,no));
  });
 }
 function render(main,id,rule,title,d,rows,state,count,grade,update){
  main.innerHTML=lesson(id,rule,title,d);
  rows.forEach(([q,a,h,opts],i)=>{
   if(i===count)main.insertAdjacentHTML('beforeend','<h2>Практика</h2><p>Запиши число без единиц измерения. Десятичную дробь можно ввести через точку или запятую.'+(grade?' Обычную дробь вводи так — 2/3.':'')+'</p>');
   const f=document.createElement('form'),v=state[i],n=i+1-(i>=count?count:0);
   // Display numeric corrections as a single expression per option.
   // Preserve the original rows, indices and saved selections.
   const correction=opts&&/В тетради выбрали «[^«»]+»\. Как исправить ошибку\?$/.test(q)
    &&opts.every(t=>t==='Оставить как есть'||/^Заменить на «[^а-яёА-ЯЁ«»]+»$/u.test(t));
   const question=correction?q.replace(/В тетради выбрали «([^«»]+)»\. Как исправить ошибку\?$/,'Как исправить запись?<br>$1'):q;
   if(correction)f.classList.add('math-correction');
   const option=t=>correction?t.replace(/^Заменить на «(.+)»$/,'$1'):t;
   f.innerHTML='<fieldset><legend>'+n+'. '+fmt(question,false)+'</legend>'+(opts?opts.map((t,j)=>'<label class="choice"><input required type="radio" name="answer" value="'+j+'"><span>'+fmt(option(t),false)+'</span></label>').join(''):'<input required name="answer" aria-label="Ответ '+n+'" maxlength="14" placeholder="Ответ">')+'</fieldset><button class="primary">Проверить</button><output aria-live="polite"></output>';
   main.append(f);
   const answer=f.elements.namedItem('answer'),out=f.querySelector('output');
   const promptHint=opts?h:(h.startsWith('Проверь выражение')?rule:h);
   function paint(){
    if(v.ok){
     f.classList.add('ok');f.querySelector('fieldset').disabled=f.querySelector('button').disabled=true;
     out.innerHTML='Верно!'+(opts?'':'<details><summary>Проверить ход</summary>'+fmt(h)+'</details>');
    }else if(v.tries)out.innerHTML='Попробуй ещё раз. '+fmt(promptHint);
   }
   if(v.value!=null)answer.value=String(v.value);
   paint();
   f.onsubmit=e=>{
    e.preventDefault();if(v.ok)return;
    const s=answer.value.trim().replace('−','-').replace(',','.').replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ');
    const ok=opts?s!==''&&Number(s)===a:grade?grade(s,a,/несократимую дробь|ответ сократи/i.test(q)):/^-?\d+(\.\d+)?$/.test(s)?Number(s)===a:'Введи число.';
    if(typeof ok==='string'){out.textContent=ok;return}
    v.value=s;v.tries++;v.ok=ok;paint();update(true);
    if(!ok)f.querySelector('input:checked,input:not([type=radio])')?.focus({preventScroll:true});
   };
  });
 }
 return {fmt,render,revise,lesson,check,explain}
})();
