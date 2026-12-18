(()=>{
 const page=(location.pathname.split('/').pop()||'').replace('.html','');
 const rules={
  'zanyatie-05':{
   'tema-1':'НОД: берём общие простые множители в меньших степенях. НОК: берём все нужные множители в больших степенях.',
   'tema-2':'Значение дроби не меняется, если умножить или разделить числитель и знаменатель на одно и то же ненулевое число.',
   'tema-3':'Сначала приведи дроби к общему знаменателю. Складывай или вычитай числители, а знаменатель оставляй общим.',
   'tema-4':'Чтобы записать смешанное число одной дробью, умножь целую часть на знаменатель и прибавь числитель.',
   'tema-5':'Чтобы разделить на дробь, умножь на обратную ей дробь. Переворачиваем делитель, а не первое число.',
   'tema-6':'При сложении и вычитании десятичных дробей запятые ставят друг под другом.',
   'tema-7':'При разных знаках вычитай меньший модуль из большего и бери знак числа с большим модулем.',
   'tema-8':'Стандартный вид положительного числа: a · 10ⁿ, где 1 ≤ a < 10. Скобки перед степенью показывают, входит ли минус в основание.'
  },
  'teoriya-06':{
   divisibility:'НОД ищут по общим множителям; НОК — по всем нужным множителям.',
   fractions:'Сокращай числитель и знаменатель на один и тот же общий делитель. Знаменатель не может равняться нулю.',
   mixed:'Умножь целую часть на знаменатель и прибавь числитель. Знаменатель оставь прежним.',
   multiply:'При делении переворачиваем только делитель и заменяем деление умножением.',
   decimals:'При сложении и вычитании выровняй числа по запятой. В конце проверь, не пропустил ли разряд.',
   rational:'Рациональное число можно записать обыкновенной дробью с целым числителем и ненулевым целым знаменателем.',
   signed:'Если знаки разные, сравни модули. Знак ответа даёт число с большим модулем.',
   power:'В (−a)² квадрат относится ко всему числу; в −a² минус стоит перед результатом возведения в квадрат.',
   order:'Сначала скобки и степени, затем умножение и деление, потом сложение и вычитание. Действия одной ступени выполняй слева направо.'
  },
  'teoriya-07':{
   line:'Правее на координатной прямой — больше. Например, −2 больше −5, потому что −2 ближе к нулю справа от −5.',
   fraction:'При одинаковом знаменателе больше дробь с большим числителем. При разных знаменателях можно привести дроби к общему.',
   decimal:'Сначала сравни целые части, затем десятые, сотые и следующие разряды. Нули справа после запятой значения не меняют.',
   signed:'Из двух отрицательных чисел больше то, которое ближе к нулю.',
   root:'Чтобы расположить √a на прямой, найди соседние полные квадраты, между которыми лежит a.'
  },
  'teoriya-08':{
   brackets:'Плюс перед скобками оставляет знаки слагаемых прежними; минус меняет знак каждого слагаемого.',
   product:'Умножь каждый член первой скобки на каждый член второй. Потом приведи подобные слагаемые.',
   like:'Складывай коэффициенты только у слагаемых с одинаковой буквенной частью и одинаковыми степенями.',
   identities:'В квадрате суммы и разности есть средний член ±2ab. В произведении (a − b)(a + b) он исчезает.',
   factor:'Сначала проверь, есть ли общий множитель, затем разность квадратов или квадрат суммы/разности. Проверка — раскрыть скобки обратно.',
   tools:'У алгебраической дроби сначала найди, когда её знаменатель не равен нулю. Сокращай множители, а не слагаемые.'
  },
  'zanyatie-10':{
   route:'Выпиши искомую букву и известные величины. Подставляй числа со знаками и учитывай единицы измерения.',
   'f-c':'Сначала вычти 32, только потом умножь на 5/9.',
   'c-f':'Сначала умножь число градусов Цельсия на 1,8, затем прибавь 32.',
   rad:'Весь знаменатель — 2 sin α. Сначала вычисли это произведение, затем дели.',
   triangle:'Здесь a и b — катеты, c — гипотенуза. При поиске c получаем c = a + b − 2r.',
   energy:'В квадрат возводится напряжение U, а не произведение CU.',
   diagonal:'Чтобы найти одну диагональ, удвой площадь и раздели на произведение второй диагонали и синуса угла между ними.'
  },
  'zanyatie-13':{
   triangle:'Смотри на отметки: медиана идёт в середину стороны, биссектриса делит угол пополам, высота перпендикулярна стороне или её продолжению.',
   isosceles:'В равнобедренном треугольнике углы при основании равны. Высота из вершины между равными сторонами делит основание пополам.',
   right:'Гипотенуза лежит напротив прямого угла: её квадрат равен сумме квадратов катетов.',
   angles:'Внутренние углы дают 180°. Внешний угол равен сумме двух углов, не смежных с ним.',
   trig:'Сначала выбери угол. Для синуса дели противоположный катет на гипотенузу; для косинуса — прилежащий на гипотенузу.'
  },
  'zanyatie-14':{
   circle:'Окружность — граница, круг — граница и всё внутри. Диаметр проходит через центр и равен двум радиусам.',
   angles:'Вписанный угол равен половине градусной меры дуги, которая не содержит его вершину.',
   line:'Сравни d и r: при d < r две точки пересечения, при d = r одна, при d > r ни одной.',
   tangent:'В точке касания радиус перпендикулярен касательной. Для секущей считай от внешней точки: до ближнего края и до дальнего.',
   inscribed:'Вписанная в треугольник окружность касается всех сторон. Её центр — пересечение биссектрис.',
   circumscribed:'Описанная окружность проходит через все вершины. Её центр — пересечение серединных перпендикуляров.',
   polygon:'У правильного многоугольника обе окружности имеют общий центр. Внутренняя касается середин сторон, внешняя проходит через вершины.',
   quadrilateral:'Если четырёхугольник вписан в окружность, проверяй противоположные углы. Если описан около неё, сравнивай суммы противоположных сторон.'
  }
 };
 const graphRules=[
  ['k','У прямой знак k показывает, растёт она или убывает; b — высота пересечения с вертикальной осью.'],
  ['a','Сначала посмотри на направление ветвей. Коэффициент a задаёт его, а положение вершины и пересечение с Oy помогают различить похожие графики.'],
  ['k','У гиперболы знак k определяет, в каких четвертях лежат её ветви. При x = 0 функция не определена.'],
  ['root','График квадратного корня начинается при x = 0. Отрицательные x не входят в область определения.']
 ];
 document.body.classList.add('course-face');
 const byHeading=t=>{const h=t.toLowerCase();return h.includes('гипербол')?graphRules[2][1]:h.includes('корн')?graphRules[3][1]:h.includes('квадрат')||h.includes('парабол')?graphRules[1][1]:h.includes('линейн')||h.includes('прямая')?graphRules[0][1]:'';};
 function box(node,value){
  if(!value||node.querySelector(':scope > .theory-focus'))return;
  const h=node.querySelector(':scope > h2,:scope > h3');if(!h)return;
  const div=document.createElement('aside');div.className='theory-focus';
  const title=document.createElement('b');title.textContent='Главное';
  const p=document.createElement('p');p.textContent=value;div.append(title,p);h.after(div);
 }
 function markTerms(root){
  for(const p of root.querySelectorAll('.theory-block > p:first-of-type, .theory-block > h4 + p')){
   if(p.dataset.termChecked)continue;p.dataset.termChecked='1';
   const q=p.firstChild;if(q?.nodeType!==Node.TEXT_NODE)continue;
   const hit=q.textContent.match(/^([^—.!?;:]{3,48}) — /);if(!hit||/^(Например|Дано|Найти|Точки|Отрезки|Углы)$/i.test(hit[1].trim()))continue;
   const bold=document.createElement('strong');bold.className='theory-term';bold.textContent=hit[1];q.textContent=q.textContent.slice(hit[1].length);p.insertBefore(bold,q);
  }
 }
 function update(){
  const panel=document.querySelector('#panel');
  const current=panel?.getAttribute('aria-labelledby')==='tab-theory';
  if(panel)panel.classList.toggle('theory-primary',current);
  const known=rules[page]||{};
  for(const [id,value] of Object.entries(known)){const node=document.getElementById(id);if(node)box(node,value);}
  if(current&&page==='zanyatie-09')for(const node of panel.querySelectorAll(':scope > .g-card[id]'))box(node,byHeading(node.querySelector(':scope > h3')?.textContent||''));
  if(current)markTerms(panel);
 }
 function dayFive(){
  if(page!=='zanyatie-05')return;
  for(const details of document.querySelectorAll('#primery details[data-solution]')){
   const list=details.querySelector(':scope > ol');if(!list?.children.length)continue;
   const clone=list.cloneNode(true), answer=details.querySelector(':scope > p:last-of-type')?.cloneNode(true);
   const area=document.createElement('div');area.className='calc-walk';
   const steps=[...clone.children];clone.classList.add('calc-steps');clone.id='calc-steps-'+document.querySelectorAll('.calc-steps').length;
   const status=document.createElement('p');status.className='calc-status';status.setAttribute('role','status');
   const toolbar=document.createElement('div');toolbar.className='calc-controls actions';
   const button=(label,cls)=>{const el=document.createElement('button');el.type='button';el.textContent=label;el.className=cls;el.setAttribute('aria-controls',clone.id);return el;};
   const prev=button('Назад','calc-prev'),next=button('Далее','calc-next'),reset=button('Начать заново','calc-reset');
   toolbar.append(prev,next,reset);area.append(status,clone);if(answer){answer.classList.add('calc-answer');area.append(answer);}area.append(toolbar);
   details.replaceWith(area);let at=0;
   const render=()=>{
    for(let i=0;i<steps.length;i++){steps[i].hidden=i>=at;steps[i].classList.toggle('calc-current',i===at-1);}
    if(answer)answer.hidden=at!==steps.length;
    status.textContent=at?'Шаг '+at+' из '+steps.length:'Нажми «Далее», чтобы открыть первый шаг.';
    prev.disabled=!at;reset.disabled=!at;next.disabled=at===steps.length;
   };
   prev.onclick=()=>{at--;render();if(prev.disabled)next.focus();};next.onclick=()=>{at++;render();if(next.disabled)prev.focus();};reset.onclick=()=>{at=0;render();next.focus();};render();
  }
 }
 update();dayFive();
 const panel=document.querySelector('#panel');if(panel)new MutationObserver(update).observe(panel,{childList:true});
})();
