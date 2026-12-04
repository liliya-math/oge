(function (root) {
  'use strict';
  const ZONE = 'Europe/Samara';
  const HOUR = 3600000;
  const DAY = 24 * HOUR;
  const OFFSET = 4 * HOUR;
  const CLOSED = 'Недоступно для записи';
  const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const dateFormat = new Intl.DateTimeFormat('ru-RU', {timeZone: ZONE, day: 'numeric', month: 'long', year: 'numeric'});
  const headerFormat = new Intl.DateTimeFormat('ru-RU', {timeZone: ZONE, day: 'numeric', month: 'long', weekday: 'long'});
  const clockFormat = new Intl.DateTimeFormat('ru-RU', {timeZone: ZONE, hour: '2-digit', minute: '2-digit'});
  const pupilClocks = new Map();
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const dayStart = time => Math.floor((time + OFFSET) / DAY) * DAY - OFFSET;
  const localDate = time => new Date(time + OFFSET);
  const dayIndex = time => (localDate(time).getUTCDay() + 6) % 7;
  const weekStart = time => dayStart(time) - dayIndex(time) * DAY;
  const clock = time => clockFormat.format(time);
  const range = start => clock(start) + '–' + clock(start + HOUR);
  const name = student => [student.name, student.fname].filter(Boolean).join(' ');
  const validSlot = slot => Number.isInteger(slot.h) && slot.h >= 0 && slot.h < 24 && Number.isInteger(slot.m) && slot.m >= 0 && slot.m < 60;
  const overlaps = (a, b) => Math.abs(a - b) < HOUR;

  function events(students, parse, start, end) {
    const result = [];
    for (const student of students) {
      if (!student.active) continue;
      const parsed = parse(student.days, student.time);
      const moves = (student.lessonMoves || []).filter(move => Number.isSafeInteger(move.from) && Number.isSafeInteger(move.to));
      const states = (student.lessonStates || []).filter(item => Number.isSafeInteger(item.from) && Number.isSafeInteger(item.start));
      const skipped = new Set(moves.filter(move => !move.extra).map(move => move.from));
      for (const item of states) if (!item.extra && item.start !== item.from) skipped.add(item.from);
      const entries = new Map();
      for (let day = dayStart(start); day < end; day += DAY) {
        for (const slot of parsed.slots) {
          if (!validSlot(slot) || (slot.wd + 6) % 7 !== dayIndex(day)) continue;
          const time = day + slot.h * HOUR + slot.m * 60000;
          if (!skipped.has(time)) entries.set(time, {start: time, from: time, moved: false});
        }
      }
      for (const move of moves) entries.set(move.to, {start: move.to, from: move.from, moved: move.from !== move.to, extra: move.extra});
      for (const item of states) entries.set(item.start, {...item, moved: item.from !== item.start});
      for (const event of entries.values()) {
        if (event.start + HOUR > start && event.start < end) result.push({...event, student, parsed});
      }
    }
    return result.sort((a, b) => a.start - b.start || name(a.student).localeCompare(name(b.student), 'ru'));
  }

  function hoursFor(day, availability) {
    const date = localDate(day);
    const regular = availability.week[date.getUTCDay()];
    const extra = (availability.extra || []).find(row => row[0] === date.toISOString().slice(0, 10));
    return extra ? (regular ? [regular[0], Math.max(regular[1], extra[2])] : extra.slice(1)) : regular;
  }

  function openAt(time, availability) {
    if (!availability || (!availability.week.some(Boolean) && !availability.extra?.length && !availability.blocks?.length)) return true;
    const day = dayStart(time);
    const date = localDate(day).toISOString().slice(0, 10);
    const minutes = (time - day) / 60000;
    const work = hoursFor(day, availability);
    return !!work && minutes >= work[0] && minutes + 60 <= work[1] &&
      !(availability.blocks || []).some(row => row[0] === date && row[1] < minutes + 60 && row[2] > minutes);
  }

  function regularConflict(students, parse, time) {
    const local = localDate(time);
    const minutes = local.getUTCDay() * 1440 + local.getUTCHours() * 60 + local.getUTCMinutes();
    return students.find(student => student.active && parse(student.days, student.time).slots.some(slot => {
      if (!validSlot(slot)) return false;
      const difference = Math.abs(minutes - (slot.wd * 1440 + slot.h * 60 + slot.m));
      return Math.min(difference, 10080 - difference) < 60;
    }));
  }

  function lessonHTML(event, now, zoneLabel, index, list) {
    const {student, start, from, moved, extra, parsed, status: mark = ''} = event;
    const past = start + HOUR <= now;
    const canMove = !mark && start > now && (extra || moved || start < dayStart(now) + 8 * DAY);
    const conflict = mark !== 'cancelled' && list.some(other => other !== event && other.status !== 'cancelled' && overlaps(start, other.start));
    if (parsed.tz && !pupilClocks.has(parsed.tz)) pupilClocks.set(parsed.tz, new Intl.DateTimeFormat('ru-RU', {timeZone: parsed.tz, hour: '2-digit', minute: '2-digit'}));
    const local = pupilClocks.get(parsed.tz)?.format(start);
    const status = [mark === 'done' && 'проведено', mark === 'cancelled' && 'отменено', extra && 'дополнительное', moved && 'перенесено', past && !mark && 'прошло по расписанию', conflict && 'пересечение'].filter(Boolean).join(' · ');
    const date = localDate(start).toISOString().slice(0, 10);
    return `<article class="week-lesson${moved ? ' week-moved' : ''}${extra ? ' week-extra' : ''}${past ? ' week-past' : ''}${mark ? ' week-' + mark : ''}">
      <a href="#lilia-${esc(student.code)}" data-week-date="${date}">
        <span class="week-lesson-time">${range(start)} ${status ? `<span class="week-lesson-status">· ${status}</span>` : ''}</span>
        <strong>${esc(name(student))}</strong>
        ${student.cls ? `<span class="week-lesson-meta">${esc(student.cls)} кл.</span>` : ''}
        ${local ? `<span class="week-lesson-meta">У ученика ${local} · ${esc(parsed.city || zoneLabel(parsed.tz))}</span>` : ''}
        ${moved ? `<span class="week-lesson-meta">Было ${esc(headerFormat.format(from))}, ${clock(from)}</span>` : ''}
      </a>
      <div class="week-lesson-actions">
        ${canMove ? `<button class="week-move-button" type="button" data-week-move="${index}" aria-label="Перенести занятие: ${esc(name(student))}, ${esc(headerFormat.format(start))}, ${clock(start)}">Перенести</button>` : ''}
        <button class="week-move-button" type="button" data-week-status="${index}" aria-label="Отметить занятие: ${esc(name(student))}, ${esc(headerFormat.format(start))}, ${clock(start)}">${mark ? 'Изменить отметку' : 'Отметить'}</button>
      </div>
    </article>`;
  }

  function render(box, {students, parse, zoneLabel, state, availability, add, move, status, block, workHours, now = Date.now()}) {
    const start = weekStart(now) + state.week * 7 * DAY;
    const days = DAYS.map((_, i) => start + i * DAY);
    const list = events(students, parse, start - HOUR, start + 7 * DAY);
    const completedByDay = Array(7).fill(0);
    for (const event of list) {
      if (event.status === 'done' && event.start >= start) {
        completedByDay[dayIndex(event.start)]++;
      }
    }
    const firstHours = [8], lastHours = [19];
    const blocks = availability?.blocks || [];
    const openings = new Set(availability?.openings || []);
    const key = day => localDate(day).toISOString().slice(0, 10);
    for (const day of days) {
      const work = availability && hoursFor(day, availability);
      for (const row of blocks) {
        if (row[0] !== key(day) || (!row[3] && row[1] === 0 && row[2] === 1440)) continue;
        firstHours.push(Math.floor(row[1] / 60));
        lastHours.push(Math.ceil(row[2] / 60) - 1);
      }
      if (work) {
        firstHours.push(Math.floor(work[0] / 60));
        lastHours.push(Math.ceil(work[1] / 60) - 1);
      }
    }
    for (const event of list) {
      const hour = localDate(event.start).getUTCHours();
      const last = localDate(event.start + HOUR - 1).getUTCHours();
      if (last < hour) {
        firstHours.push(0);
        lastHours.push(23);
      } else {
        firstHours.push(hour);
        lastHours.push(last);
      }
    }
    for (const time of openings) {
      if (time < start || time >= start + 7 * DAY) continue;
      const hour = localDate(time).getUTCHours();
      firstHours.push(hour);
      lastHours.push(hour);
    }
    const first = Math.min(...firstHours);
    const hours = Array.from({length: Math.max(...lastHours) - first + 1}, (_, i) => first + i);
    const dayAttr = i => `data-week-day="${i}"${i === state.day ? ' class="week-selected"' : ''}`;
    const focus = box.contains(box.ownerDocument.activeElement) ? box.ownerDocument.activeElement.dataset : {};
    const dateRange = typeof dateFormat.formatRange === 'function'
      ? dateFormat.formatRange(start, days[6]) : dateFormat.format(start) + ' – ' + dateFormat.format(days[6]);
    const scroll = box.querySelector('.week-grid')?.scrollLeft || 0;
    box.innerHTML = `<header class="week-toolbar">
      <div><h1 id="teacher-week-title">Расписание</h1><p class="week-range" aria-live="polite">${dateRange} · Самара</p></div>
      <div class="week-nav" aria-label="Переход между неделями">
        <button type="button" class="week-prev" data-week-nav="-1" aria-label="Предыдущая неделя">‹</button>
        <button type="button" data-week-nav="0">Сегодня</button>
        <button type="button" class="week-next" data-week-nav="1" aria-label="Следующая неделя">›</button>
        <button type="button" data-week-hours>Рабочие часы</button>
        <a href="svobodnye-okna.html" target="_blank" rel="noopener">Свободные окна</a>
      </div>
    </header>
    <ul class="week-legend" aria-label="Обозначения">
      <li><i></i> Свободно</li><li><i class="week-key-regular"></i> Постоянный ученик</li>
      <li><i class="week-key-moved"></i> Перенесено</li><li><i class="week-key-personal"></i> Личное дело</li>
      <li><i class="week-key-extra"></i> Дополнительное занятие</li><li><i class="week-key-opening"></i> Разовое окно</li><li><i class="week-key-closed"></i> Недоступно для записи</li>
    </ul>
    <div class="week-day-tabs" aria-label="Дни недели">${days.map((day, i) => `<button type="button" data-week-pick="${i}" aria-label="${headerFormat.format(day)}" aria-pressed="${i === state.day}">${DAYS[i]}<br>${localDate(day).getUTCDate()}</button>`).join('')}</div>
    <div class="week-grid" tabindex="0" role="region" aria-label="Сетка занятий">
      <table aria-labelledby="teacher-week-title">
        <colgroup><col class="week-clock"></colgroup>
        <thead><tr><th aria-label="Время по Самаре"></th>${days.map((day, i) => `<th scope="col" ${dayAttr(i)}${day === dayStart(now) ? ' aria-current="date"' : ''} aria-label="${headerFormat.format(day)}"><span>${DAYS[i]}</span>${localDate(day).getUTCDate()}</th>`).join('')}</tr></thead>
        <tbody>${hours.map(hour => `<tr><th scope="row">${clock(start + hour * HOUR)}</th>${days.map((day, i) => {
          const time = day + hour * HOUR;
          const occupied = list.filter(event => overlaps(event.start, time));
          const starting = occupied.filter(event => event.start >= time);
          const continuing = occupied.filter(event => event.start < time && event.status !== 'cancelled');
          const minute = hour * 60;
          const personal = blocks.map((row, index) => ({row, index})).filter(({row}) => row[0] === key(day) && row[1] < minute + 60 && row[2] > minute);
          const formatMinute = m => m === 1440 ? '24:00' : clock(day + m * 60000);
          let content = '';
          let style = 'week-cell-off';
          const withinWork = openAt(time, availability);
          const canAdd = time < now + 7 * DAY && withinWork;
          const opened = openings.has(time);
          if (continuing.length || starting.length) {
            content = continuing.map(event => `<div class="week-continuation">${esc(name(event.student))} · до ${clock(event.start + HOUR)}</div>`).join('') +
              starting.map(event => lessonHTML(event, now, zoneLabel, list.indexOf(event), list)).join('');
          }
          if (personal.length) {
            content += personal.map(({row, index}) => `<button type="button" class="week-personal${!row[3] || row[3] === CLOSED ? ' week-blocked' : ''}" data-week-block="${index}">
              <strong>${esc(row[3] || CLOSED)}</strong><span>${formatMinute(row[1])}–${formatMinute(row[2])}</span>
            </button>`).join('');
          } else if (time > now && !occupied.some(event => event.status !== 'cancelled')) {
            if (withinWork || opened) style = 'week-cell-open';
            content += `<button type="button" class="${opened ? 'week-personal week-opening' : 'week-plus'}" data-week-add="${time}" data-week-can-add="${canAdd}" data-week-opening="${opened}" aria-label="${opened ? 'Разовое окно' : 'Действия с клеткой'}: ${headerFormat.format(day)}, ${clock(time)}">${opened ? `<strong>Разовое окно</strong><span>${range(time)}</span>` : '+'}</button>`;
          }
          return `<td class="${style}${i === state.day ? ' week-selected' : ''}" data-week-day="${i}">${content}</td>`;
        }).join('')}</tr>`).join('')}</tbody>
        <tfoot class="week-totals"><tr>
          <th scope="row">Итого<span>Проведено</span></th>
          ${completedByDay.map((count, i) => `<td ${dayAttr(i)}>${count}</td>`).join('')}
        </tr></tfoot>
      </table>
    </div>`;
    box.querySelector('.week-grid').scrollLeft = scroll;
    box.querySelectorAll('[data-week-nav]').forEach(button => button.onclick = () => {
      const offset = Number(button.dataset.weekNav);
      state.week = offset ? state.week + offset : 0;
      if (!offset) state.day = dayIndex(Date.now());
      render(box, {students, parse, zoneLabel, state, availability, add, move, status, block, workHours});
      box.querySelector(`[data-week-nav="${offset}"]`).focus({preventScroll: true});
    });
    box.querySelectorAll('[data-week-pick]').forEach(button => button.onclick = () => {
      state.day = Number(button.dataset.weekPick);
      render(box, {students, parse, zoneLabel, state, availability, add, move, status, block, workHours});
      box.querySelector(`[data-week-pick="${state.day}"]`).focus({preventScroll: true});
      if (box.ownerDocument.defaultView.matchMedia('(max-width: 700px)').matches) {
        const grid = box.querySelector('.week-grid');
        const day = grid.querySelector(`thead [data-week-day="${state.day}"]`);
        if (day) grid.scrollTo({left: Math.max(0, day.offsetLeft - grid.querySelector('.week-clock').offsetWidth - 8), behavior: 'smooth'});
      }
    });
    box.querySelectorAll('[data-week-add]').forEach(button => button.onclick = () => add(Number(button.dataset.weekAdd), button.dataset.weekCanAdd === 'true', button.dataset.weekOpening === 'true'));
    box.querySelectorAll('[data-week-move]').forEach(button => button.onclick = () => move(list[Number(button.dataset.weekMove)]));
    box.querySelectorAll('[data-week-status]').forEach(button => button.onclick = () => status(list[Number(button.dataset.weekStatus)]));
    box.querySelectorAll('[data-week-block]').forEach(button => button.onclick = () => block(blocks[Number(button.dataset.weekBlock)]));
    box.querySelector('[data-week-hours]').onclick = workHours;
    box.querySelectorAll('[data-week-date]').forEach(link => link.onclick = () => {
      try { box.ownerDocument.defaultView.sessionStorage.setItem('lili-teaching-date', link.dataset.weekDate); } catch (_) {}
    });
    if (focus.weekNav !== undefined) box.querySelector(`[data-week-nav="${focus.weekNav}"]`)?.focus({preventScroll: true});
    if (focus.weekPick !== undefined) box.querySelector(`[data-week-pick="${focus.weekPick}"]`)?.focus({preventScroll: true});
  }

  const api = {render, CLOSED, dayIndex, events, openAt, regularConflict, overlaps};
  if (typeof module !== 'undefined') module.exports = api;
  else root.LiliWeek = api;
})(typeof window !== 'undefined' ? window : globalThis);
