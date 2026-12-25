#!/usr/bin/env python3
"""Apply a version-checked, idempotent change ONLY to a local copy of the active Код.gs.
Does not connect to Google, change deployments, or replace sibling project files."""
import sys,pathlib
def apply(source):
    if '// lili.math: lesson timezone guard v1.' in source:
        raise ValueError('The guard is already present; no changes made.')
    if "const SERVER_VERSION = '9.7';" not in source or 'grade5Review' not in source or 'fipiAdminRead' not in source:
        raise ValueError('Expected the current 9.7 main file including the Grade5 and FIPI routing; no changes made.')
    replacements = [
 [
  "function lrRequest_(ss, code, st, body, now) {",
  "// lili.math: lesson timezone guard v1. The booking keeps its existing UTC timestamp.\nfunction lrZoneOk_(z) {\n  if(typeof z!=='string'||z.length>80||!(/^(?:UTC|GMT|[A-Za-z_]+\\/[A-Za-z0-9_+./-]+)$/.test(z)))return false;\n  try { if(typeof Intl!=='undefined'&&typeof Intl.DateTimeFormat==='function'){new Intl.DateTimeFormat('en',{timeZone:z});return true;} } catch(e){return false;}\n  return lrSupportedZones_().includes(z);\n}\nfunction lrCityZone_(city){\n  const groups=[\n['Europe/Kaliningrad','Калининград'],\n['Europe/Moscow','Москва,Санкт-Петербург,Нижний Новгород,Казань,Ростов-на-Дону,Краснодар,Воронеж,Волгоград,Ярославль,Тверь,Иваново,Рязань,Тула,Курск,Белгород,Смоленск,Псков,Петрозаводск,Мурманск,Архангельск,Вологда,Ставрополь,Владикавказ,Махачкала,Грозный,Нальчик,Пятигорск,Кисловодск,Новороссийск,Сочи,Таганрог,Шахты,Армавир,Липецк,Тамбов,Орёл,Брянск,Калуга,Владимир,Кострома,Чебоксары,Йошкар-Ола,Саранск,Киров,Пенза,Великий Новгород,Сыктывкар,Ухта,Воркута,Череповец,Старый Оскол,Набережные Челны,Нижнекамск,Дзержинск,Рыбинск,Обнинск,Балашиха,Химки,Подольск,Мытищи,Королёв,Люберцы,Красногорск,Одинцово,Домодедово,Элиста,Майкоп,Черкесск,Магас,Назрань'],\n['Europe/Samara','Самара,Тольятти,Ижевск,Ульяновск,Сызрань,Новокуйбышевск'],\n['Europe/Saratov','Саратов,Энгельс,Балаково'],\n['Europe/Astrakhan','Астрахань'],\n['Asia/Yekaterinburg','Екатеринбург,Челябинск,Тюмень,Пермь,Уфа,Магнитогорск,Оренбург,Курган,Сургут,Нижневартовск,Ханты-Мансийск,Нижний Тагил,Златоуст,Миасс,Копейск,Каменск-Уральский,Первоуральск,Стерлитамак,Салават,Нефтекамск,Орск,Березники,Ноябрьск,Новый Уренгой,Салехард'],\n['Asia/Omsk','Омск'],\n['Asia/Novosibirsk','Новосибирск,Барнаул,Бийск,Рубцовск,Кемерово,Новокузнецк,Прокопьевск,Горно-Алтайск'],\n['Asia/Krasnoyarsk','Красноярск,Норильск,Абакан,Кызыл,Ачинск'],\n['Asia/Tomsk','Томск,Северск'],\n['Asia/Irkutsk','Иркутск,Улан-Удэ,Ангарск,Братск,Усть-Илимск'],\n['Asia/Yakutsk','Якутск,Чита,Благовещенск'],\n['Asia/Vladivostok','Владивосток,Хабаровск,Комсомольск-на-Амуре,Биробиджан,Находка,Уссурийск'],\n['Asia/Magadan','Магадан,Южно-Сахалинск'],\n['Asia/Kamchatka','Петропавловск-Камчатский'],\n['Asia/Anadyr','Анадырь']];\ngroups.push(['Asia/Seoul','Южная Корея']);\n\n  const found=groups.find(g=>g[1].split(',').includes(city));return found?found[0]:'';\n}\nfunction lrSupportedZones_(){return [\"UTC\",\"GMT\",\"Etc/UTC\",\"Pacific/Honolulu\",\"America/Anchorage\",\"America/Los_Angeles\",\"America/Vancouver\",\"America/Denver\",\"America/Chicago\",\"America/Mexico_City\",\"America/New_York\",\"America/Toronto\",\"America/Sao_Paulo\",\"America/Argentina/Buenos_Aires\",\"America/Santiago\",\"Atlantic/Reykjavik\",\"Europe/London\",\"Europe/Dublin\",\"Europe/Lisbon\",\"Europe/Berlin\",\"Europe/Paris\",\"Europe/Madrid\",\"Europe/Rome\",\"Europe/Vienna\",\"Europe/Zurich\",\"Europe/Amsterdam\",\"Europe/Brussels\",\"Europe/Prague\",\"Europe/Budapest\",\"Europe/Warsaw\",\"Europe/Stockholm\",\"Europe/Oslo\",\"Europe/Copenhagen\",\"Africa/Lagos\",\"Africa/Johannesburg\",\"Europe/Kaliningrad\",\"Europe/Moscow\",\"Europe/Minsk\",\"Europe/Kyiv\",\"Europe/Istanbul\",\"Europe/Riga\",\"Europe/Tallinn\",\"Europe/Vilnius\",\"Europe/Helsinki\",\"Europe/Athens\",\"Europe/Bucharest\",\"Europe/Sofia\",\"Europe/Chisinau\",\"Asia/Jerusalem\",\"Africa/Cairo\",\"Africa/Nairobi\",\"Asia/Tehran\",\"Europe/Samara\",\"Europe/Saratov\",\"Europe/Astrakhan\",\"Asia/Tbilisi\",\"Asia/Yerevan\",\"Asia/Baku\",\"Asia/Dubai\",\"Asia/Muscat\",\"Asia/Yekaterinburg\",\"Asia/Almaty\",\"Asia/Oral\",\"Asia/Tashkent\",\"Asia/Ashgabat\",\"Asia/Karachi\",\"Asia/Kolkata\",\"Asia/Omsk\",\"Asia/Bishkek\",\"Asia/Dhaka\",\"Asia/Novosibirsk\",\"Asia/Krasnoyarsk\",\"Asia/Tomsk\",\"Asia/Bangkok\",\"Asia/Jakarta\",\"Asia/Ho_Chi_Minh\",\"Asia/Irkutsk\",\"Asia/Shanghai\",\"Asia/Hong_Kong\",\"Asia/Singapore\",\"Asia/Taipei\",\"Australia/Perth\",\"Asia/Yakutsk\",\"Asia/Tokyo\",\"Asia/Seoul\",\"Asia/Vladivostok\",\"Australia/Sydney\",\"Australia/Brisbane\",\"Asia/Magadan\",\"Asia/Kamchatka\",\"Asia/Anadyr\",\"Pacific/Auckland\"];}\nfunction lrZoneParts_(value){\n  const raw=String(value==null?'':value).trim(), cm=/^\\[([^\\]]{1,40})\\]\\s*/.exec(raw), city=cm?cm[1]:'', rest=cm?raw.slice(cm[0].length):raw, bar=rest.indexOf('|'), suffix=bar<0?'':rest.slice(bar+1).trim();\n  return {city,slots:(bar<0?rest:rest.slice(0,bar)).trim(),suffix,zone:lrZoneOk_(suffix)?suffix:lrCityZone_(city)};\n}\nfunction lrGuardDays_(previous,incoming,clear){\n  if(typeof incoming!=='string')throw Error('bad_value');\n  const a=lrZoneParts_(previous),b=lrZoneParts_(incoming);\n  if(clear && !b.suffix && !b.city)return b.slots;\n  if(b.suffix && !lrZoneOk_(b.suffix) && b.suffix!==a.suffix)throw Error('bad_value');\n  if(b.suffix&&b.city&&lrCityZone_(b.city)&&lrCityZone_(b.city)!==b.suffix)throw Error('bad_value');\n  const zone=b.suffix||(b.city&&lrCityZone_(b.city))||a.suffix||a.zone;\n  const city=b.city||((!b.zone||b.zone===a.zone)?a.city:'');\n  return ((city?'['+city+'] ':'')+b.slots+(zone?' | '+zone:'')).trim();\n}\nfunction lrRequestClock_(row,request){\n  if(request&&lrZoneOk_(request.zone))return {zone:request.zone,device:request.zoneSource==='device'};\n  return {zone:lrZoneParts_(row&&row[4]).zone,device:false};\n}\nfunction lrDualWhen_(ms,clock){\n  const teacher=lrWhen_(ms,'Europe/Samara');\n  if(!clock.zone)return 'Самара: '+teacher+' · пояс ученика не указан';\n  const pupil=lrWhen_(ms,clock.zone);\n  const city=({'Europe/Moscow':'Москва','Europe/Samara':'Самара','Asia/Seoul':'Сеул'})[clock.zone]||clock.zone;\n  return (clock.device?'Часы устройства ученика':'Ученик')+' ('+city+'): '+pupil+(pupil===teacher?' (совпадает с Самарой)':' · Самара: '+teacher)+(clock.device?' (пояс в кабинете не указан)':'');\n}\n\nfunction lrRequest_(ss, code, st, body, now) {"
 ],
 [
  "const pr = progOf_(st.row, f);",
  "if (f.days !== undefined) {\n          if (b.expectedDays !== undefined && String(st.row[4]||'') !== b.expectedDays)return {error:'changed'};\n          try{f.days=lrGuardDays_(st.row[4],f.days,b.clearScheduleZone===true && b.expectedDays===String(st.row[4]||''));}catch(e){return {error:'bad_value'};}\n        }\n        const pr = progOf_(st.row, f);"
 ],
 [
  "const {id, status, kind, from, expected, to} = request;\n  return {id, status, kind, from, expected, to};",
  "const {id, status, kind, from, expected, to} = request;\n  return {id, status, kind, from, expected, to,...(lrZoneOk_(request.zone)?{zone:request.zone,zoneSource:request.zoneSource==='device'?'device':'profile'}:{})};"
 ],
 [
  "owner[field]={id:Utilities.getUuid(),status:'pending',kind,from,expected,to:body.to};",
  "const profileZone=lrZoneParts_(st.row[4]).zone, deviceZone=lrZoneOk_(body.deviceZone)?body.deviceZone:'';\n  owner[field]={id:Utilities.getUuid(),status:'pending',kind,from,expected,to:body.to,...(profileZone||deviceZone?{zone:profileZone||deviceZone,zoneSource:profileZone?'profile':'device'}:{})};"
 ],
 [
  "const before = request.expected ? lrWhen_(request.expected, 'Europe/Samara') + ' → ' : '';",
  "const clock=lrRequestClock_(row,request);\n  const before = request.expected ? 'Было: '+lrDualWhen_(request.expected, clock)+'\\nСтало: ' : '';"
 ],
 [
  "before + lrWhen_(request.to, 'Europe/Samara') + ' по Самаре'",
  "before + lrDualWhen_(request.to, clock)"
 ],
 [
  "lrWhen_(request.to, 'Europe/Samara') + ' по Самаре.'",
  "lrDualWhen_(request.to,lrRequestClock_(st.row,request)) + '.'"
 ],
 [
  "lrWhen_(t, P.tz) +\n            (P.tz !== 'Europe/Samara' ? ' (по твоему времени)' : '')",
  "lrDualWhen_(t,lrRequestClock_(r,null))"
 ],
 [
  "const SERVER_VERSION = '9.7';",
  "const SERVER_VERSION = '9.7.1';"
 ]
]
    for old,new in replacements:
        if source.count(old)!=1: raise ValueError('Source differs at '+old[:85]+'; no changes made.')
        source=source.replace(old,new,1)
    return source
if __name__=='__main__':
    if len(sys.argv)!=3: raise SystemExit('Usage: apply_timezone_guard.py current_Code.gs new_Code.gs')
    src,out=map(pathlib.Path,sys.argv[1:])
    if src.resolve()==out.resolve() or out.exists():raise SystemExit('Choose a new output file; original untouched.')
    text=apply(src.read_text(encoding='utf-8'))
    with out.open('x',encoding='utf-8') as f:f.write(text)
