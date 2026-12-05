const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const today = () => new Date().toISOString().slice(0,10);
const fa = n => new Intl.NumberFormat('fa-IR').format(n);
const read = (key, fallback=[]) => { try{return JSON.parse(localStorage.getItem('lifeos_'+key)) ?? fallback}catch{return fallback} };
const save = (key, value) => localStorage.setItem('lifeos_'+key, JSON.stringify(value));
let tasks=read('tasks'), events=read('events'), habits=read('habits'), notes=read('notes');
let filter='all', monthCursor=new Date(), selectedDate=today(), toastTimer;
let language=localStorage.getItem('lifeos_language')||'fa';
let theme=localStorage.getItem('lifeos_theme')||'night';
let displayName=localStorage.getItem('lifeos_name')||'';
const priorityName={high:{fa:'بالا',en:'High'},medium:{fa:'متوسط',en:'Medium'},low:{fa:'کم',en:'Low'}};
const words={
 fa:{overview:'نمای کلی',tasks:'کارها و وظایف',calendar:'تقویم',habits:'عادت‌ها',notes:'یادداشت‌ها',today:'امروز',welcome:'به نسخه بهتر خودت خوش آمدی',yourSpace:'فضای شخصی من',namePlaceholder:'نام شما',weeklyChart:'گزارش هفتگی',completedTasks:'کارهای انجام‌شده',footerLine:'طراحی کن، پیگیری کن، رشد کن.',taskEmpty:'هنوز کاری اینجا نیست. یک کار جدید اضافه کن.',todayEmpty:'برای امروز کاری ثبت نکردی.',eventsEmpty:'برنامه‌ای ثبت نشده است.',habitEmpty:'هنوز عادتی اضافه نکردی. از یک عادت کوچک شروع کن.',noteEmpty:'یادداشتی ثبت نشده است.',selectedEvents:'برنامه‌های',addTask:'کار جدید اضافه شد.',addEvent:'برنامه در تقویم ثبت شد.',addHabit:'عادت جدید اضافه شد.',addNote:'یادداشت ذخیره شد.',done:'انجام شد',doToday:'ثبت انجام امروز',all:'همه',active:'در حال انجام',finished:'انجام‌شده',focusText:'با تکمیل کارهایت، نوار پیشرفتت کامل می‌شود.',taskHeading:'کارهای امروز',upcoming:'برنامه نزدیک',allTasks:'مشاهده همه ←',calendarAll:'تقویم کامل ←'},
 en:{overview:'Overview',tasks:'Tasks',calendar:'Calendar',habits:'Habits',notes:'Notes',today:'Today',welcome:'Welcome back to your better self',yourSpace:'My personal space',namePlaceholder:'Your name',weeklyChart:'Weekly report',completedTasks:'Completed tasks',footerLine:'Plan it. Track it. Grow.',taskEmpty:'Nothing here yet. Add your first task.',todayEmpty:'No tasks planned for today.',eventsEmpty:'No events scheduled.',habitEmpty:'No habits yet. Start with one small habit.',noteEmpty:'No notes yet.',selectedEvents:'Events for',addTask:'Task added.',addEvent:'Event added to calendar.',addHabit:'Habit added.',addNote:'Note saved.',done:'Completed',doToday:'Mark done today',all:'All',active:'Active',finished:'Completed',focusText:'Complete tasks to fill your progress bar.',taskHeading:"Today's tasks",upcoming:'Coming up',allTasks:'View all →',calendarAll:'Full calendar →'}
};
function tr(k){return words[language][k]||k}
function locale(){return language==='fa'?'fa-IR-u-ca-persian':'en-GB'}
function formatDate(iso,opts={year:'numeric',month:'short',day:'numeric'}){if(!iso)return language==='fa'?'بدون تاریخ':'No date';const d=new Date(iso+'T12:00:00');return new Intl.DateTimeFormat(locale(),opts).format(d)}
function dateFa(d){return formatDate(d,{month:'short',day:'numeric'})}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
function empty(msg){return `<div class="empty">${msg}</div>`}
function updateHeader(){
 const d=new Date();
 $('#todayLabel').textContent=d.toLocaleDateString(locale(),{weekday:'long'});
 $('#topDate').textContent=d.toLocaleDateString(locale(),{year:'numeric',month:'long',day:'numeric'});
 $('#taskDate').value=today();$('#eventDate').value=today();
 $('#displayName').value=displayName;$('#displayName').placeholder=tr('namePlaceholder');
 $('#profileName').textContent=displayName||tr('yourSpace');$('#profileAvatar').textContent=(displayName.trim()[0]||'L').toLocaleUpperCase();
 $('#profileSub').textContent=tr('welcome');
 document.documentElement.lang=language;document.body.dir=language==='fa'?'rtl':'ltr';
 $('#languageSelect').value=language;$('#themeSelect').value=theme;
}
function updateLabels(){
 $('#pageTitle').textContent=tr($('#pageTitle').dataset.key||'overview');
 $$('[data-i18n]').forEach(el=>el.textContent=tr(el.dataset.i18n));
 const titles={overview:'overview',tasks:'tasks',calendar:'calendar',habits:'habits',notes:'notes'};
 $$('.nav-item').forEach(b=>{b.lastChild.textContent=' '+tr(titles[b.dataset.view])});
 $$('.filter').forEach(b=>b.textContent=tr(b.dataset.filter==='all'?'all':b.dataset.filter==='active'?'active':'finished'));
 $('#taskInput').placeholder=language==='fa'?'چه کاری باید انجام بدی؟':'What do you need to do?';
 $('#eventTitle').placeholder=language==='fa'?'عنوان برنامه':'Event title';
 $('#habitInput').placeholder=language==='fa'?'مثلاً مطالعه، پیاده‌روی، نوشیدن آب...':'e.g. Reading, walking, hydration...';
 $('#noteTitle').placeholder=language==='fa'?'عنوان یادداشت':'Note title';
 $('#noteBody').placeholder=language==='fa'?'هر چیزی که دوست داری ثبت کنی...':'Write your thoughts...';
 $('#focusPanelText')?.replaceChildren(document.createTextNode(tr('focusText')));
}
function taskHTML(t){return `<div class="task-row ${t.done?'completed':''}"><input class="task-check" type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><div class="task-info"><strong>${escapeHTML(t.title)}</strong><small>${dateFa(t.date)}</small></div><span class="priority ${t.priority}">${priorityName[t.priority][language]}</span><button class="delete-btn" data-delete-task="${t.id}" title="Delete">×</button></div>`}
function renderTasks(){
 const list=tasks.filter(t=>filter==='all'||(filter==='done'?t.done:!t.done)).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 $('#allTasks').innerHTML=list.length?list.map(taskHTML).join(''):empty(tr('taskEmpty'));
 const todays=tasks.filter(t=>t.date===today());
 $('#todayTasks').innerHTML=todays.length?todays.slice(0,5).map(taskHTML).join(''):empty(tr('todayEmpty'));
 const done=todays.filter(t=>t.done).length,percent=todays.length?Math.round(done/todays.length*100):0;
 $('#focusPercent').textContent=(language==='fa'?fa(percent):percent)+'%';$('#focusProgress').style.width=percent+'%';
 $('#statTasks').textContent=language==='fa'?fa(todays.length):todays.length;
 $('#statDone').textContent=language==='fa'?fa(done):done;
 drawChart();
}
function renderEvents(){
 const upcoming=events.filter(e=>e.date>=today()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 $('#upcomingEvents').innerHTML=upcoming.length?upcoming.slice(0,4).map(e=>`<div class="event-row"><div class="event-date">${dateFa(e.date)}</div><div><strong>${escapeHTML(e.title)}</strong><small>${e.time||'—'}</small></div></div>`).join(''):empty(tr('eventsEmpty'));
 renderDayEvents();
}
function calendarParts(date){
 // The calendar is a real Jalali month grid in Persian mode, and Gregorian in English mode.
 if(language==='fa'){
  const parts=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);
  const get=t=>Number(parts.find(p=>p.type===t)?.value);
  return {year:get('year'),month:get('month'),day:get('day')};
 }
 return {year:date.getFullYear(),month:date.getMonth()+1,day:date.getDate()};
}
function calendarMonthStart(y,m){
 if(language==='en')return new Date(y,m-1,1,12);
 // Search around the cursor; the cursor always stays close to the month being shown.
 let d=new Date(monthCursor); d.setHours(12,0,0,0);
 for(let i=-45;i<=45;i++){const candidate=calendarAddDays(d,i);const p=calendarParts(candidate);if(p.year===y&&p.month===m&&p.day===1)return candidate}
 return new Date();
}
function calendarAddDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function renderCalendar(){
 const target=calendarParts(monthCursor), first=calendarMonthStart(target.year,target.month);
 const firstDay=language==='fa'?(first.getDay()+1)%7:first.getDay();
 const days=language==='fa'?((()=>{let n=0,d=new Date(first);while(true){const p=calendarParts(d);if(p.year!==target.year||p.month!==target.month)break;n++;d=calendarAddDays(d,1);if(n>32)break}return n})()):new Date(target.year,target.month,0).getDate();
 const labels=language==='fa'?['ش','ی','د','س','چ','پ','ج']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 $('#monthTitle').textContent=language==='fa'?first.toLocaleDateString('fa-IR-u-ca-persian',{year:'numeric',month:'long'}):first.toLocaleDateString('en-GB',{year:'numeric',month:'long'});
 let html=labels.map(x=>`<div class="calendar-cell weekday">${x}</div>`).join('');
 for(let i=0;i<42;i++){
  const n=i-firstDay+1;let d;
  if(n<1)d=calendarAddDays(first,n-1);else d=calendarAddDays(first,n-1);
  const p=calendarParts(d),isCurrent=p.year===target.year&&p.month===target.month;
  const key=iso(d),has=events.some(e=>e.date===key),isToday=key===today(),selected=key===selectedDate;
  html+=`<button class="calendar-cell ${!isCurrent?'muted':''} ${isToday?'today':''} ${selected?'selected':''} ${has?'has-event':''}" data-date="${key}">${language==='fa'?fa(p.day):p.day}</button>`;
 }
 $('#calendarGrid').innerHTML=html;$('#selectedDateTitle').textContent=tr('selectedEvents')+' '+formatDate(selectedDate,{year:'numeric',month:'long',day:'numeric'});
}
function renderDayEvents(){
 const day=events.filter(e=>e.date===selectedDate).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 $('#dayEvents').innerHTML=day.length?day.map(e=>`<div class="event-row"><div class="event-date">${e.time||'—'}</div><div style="flex:1"><strong>${escapeHTML(e.title)}</strong></div><button class="delete-btn" data-delete-event="${e.id}">×</button></div>`).join(''):empty(tr('eventsEmpty'));
}
function renderHabits(){
 const key=today();
 $('#habitList').innerHTML=habits.length?habits.map(h=>{const done=(h.done||[]).includes(key);return `<article class="habit-card"><button class="delete-btn habit-delete" data-delete-habit="${h.id}">×</button><div class="habit-symbol">✧</div><h3>${escapeHTML(h.name)}</h3><p>${done?(language==='fa'?'امروز انجامش دادی؛ عالیه!':'Done for today — great!'):(language==='fa'?'هر روز یک قدم کوچک':'One small step every day')}</p><button class="habit-action ${done?'done':''}" data-habit="${h.id}">${done?'✓ '+tr('done'):tr('doToday')}</button></article>`}).join(''):empty(tr('habitEmpty'));
 const completed=habits.filter(h=>(h.done||[]).includes(key)).length;
 $('#statHabits').textContent=language==='fa'?fa(completed)+'/'+fa(habits.length):completed+'/'+habits.length;
}
function renderNotes(){
 $('#notesGrid').innerHTML=notes.length?notes.slice().reverse().map(n=>`<article class="note-card"><button class="delete-btn" style="float:left" data-delete-note="${n.id}">×</button><h3>${escapeHTML(n.title)}</h3><small>${dateFa(n.date)}</small><p>${escapeHTML(n.body)}</p></article>`).join(''):empty(tr('noteEmpty'));
 $('#statNotes').textContent=language==='fa'?fa(notes.length):notes.length;
}
function drawChart(){
 const canvas=$('#weeklyChart');if(!canvas)return;
 const rect=canvas.getBoundingClientRect(),w=Math.max(280,rect.width||600),h=175,dpr=window.devicePixelRatio||1;
 canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(iso(d))}
 const vals=days.map(day=>tasks.filter(t=>t.done&&t.date===day).length),max=Math.max(3,...vals),pad=28,base=h-30,usable=h-55,barW=Math.min(34,(w-pad*2)/10),gap=(w-pad*2-barW*7)/6;
 ctx.font='10px Vazirmatn, sans-serif';ctx.textAlign='center';
 days.forEach((day,i)=>{const x=pad+i*(barW+gap),bh=(vals[i]/max)*usable;ctx.fillStyle=theme==='hacker'?'#00e676':theme==='night'?'#9183ff':'#8c7bea';ctx.globalAlpha=.88;ctx.beginPath();ctx.roundRect(x,base-bh,barW,Math.max(3,bh),7);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--muted');const date=new Date(day+'T12:00:00');ctx.fillText(date.toLocaleDateString(locale(),{weekday:'short'}),x+barW/2,h-9);if(vals[i])ctx.fillText(language==='fa'?fa(vals[i]):vals[i],x+barW/2,base-bh-7)});
}
function renderAll(){updateHeader();renderTasks();renderEvents();renderCalendar();renderHabits();renderNotes();updateLabels()}
function showView(name){
 $$('.view').forEach(v=>v.classList.toggle('active',v.id===name));
 $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
 const titles={overview:'overview',tasks:'tasks',calendar:'calendar',habits:'habits',notes:'notes'};
 $('#pageTitle').dataset.key=titles[name]||'overview';$('#pageTitle').textContent=tr(titles[name]||'overview');
 window.scrollTo({top:0,behavior:'smooth'});
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-view]');if(nav)showView(nav.dataset.view);
 const go=e.target.closest('[data-goto]');if(go)showView(go.dataset.goto);
 const check=e.target.closest('[data-task]');if(check){const t=tasks.find(x=>x.id===check.dataset.task);if(t){t.done=check.checked;save('tasks',tasks);renderTasks();notify(t.done?(language==='fa'?'آفرین! یک کار انجام شد.':'Nice work! Task completed.'):(language==='fa'?'وضعیت کار تغییر کرد.':'Task status updated.'))}}
 const del=e.target.closest('[data-delete-task]');if(del){tasks=tasks.filter(t=>t.id!==del.dataset.deleteTask);save('tasks',tasks);renderTasks()}
 const ev=e.target.closest('[data-date]');if(ev){selectedDate=ev.dataset.date;renderCalendar();renderDayEvents()}
 const de=e.target.closest('[data-delete-event]');if(de){events=events.filter(x=>x.id!==de.dataset.deleteEvent);save('events',events);renderEvents();renderCalendar()}
 const hb=e.target.closest('[data-habit]');if(hb){const h=habits.find(x=>x.id===hb.dataset.habit);h.done=h.done||[];h.done=h.done.includes(today())?h.done.filter(x=>x!==today()):[...h.done,today()];save('habits',habits);renderHabits()}
 const dh=e.target.closest('[data-delete-habit]');if(dh){habits=habits.filter(x=>x.id!==dh.dataset.deleteHabit);save('habits',habits);renderHabits()}
 const dn=e.target.closest('[data-delete-note]');if(dn){notes=notes.filter(x=>x.id!==dn.dataset.deleteNote);save('notes',notes);renderNotes()}
 const f=e.target.closest('[data-filter]');if(f){filter=f.dataset.filter;$$('.filter').forEach(x=>x.classList.toggle('active',x===f));renderTasks()}
});
$('#taskForm').addEventListener('submit',e=>{e.preventDefault();tasks.push({id:crypto.randomUUID(),title:$('#taskInput').value.trim(),date:$('#taskDate').value||today(),priority:$('#taskPriority').value,done:false});save('tasks',tasks);$('#taskInput').value='';renderTasks();notify(tr('addTask'))});
$('#eventForm').addEventListener('submit',e=>{e.preventDefault();events.push({id:crypto.randomUUID(),title:$('#eventTitle').value.trim(),date:$('#eventDate').value,time:$('#eventTime').value});save('events',events);selectedDate=$('#eventDate').value;$('#eventTitle').value='';$('#eventTime').value='';renderEvents();renderCalendar();notify(tr('addEvent'))});
$('#habitForm').addEventListener('submit',e=>{e.preventDefault();habits.push({id:crypto.randomUUID(),name:$('#habitInput').value.trim(),done:[]});save('habits',habits);$('#habitInput').value='';renderHabits();notify(tr('addHabit'))});
$('#noteForm').addEventListener('submit',e=>{e.preventDefault();notes.push({id:crypto.randomUUID(),title:$('#noteTitle').value.trim(),body:$('#noteBody').value.trim(),date:today()});save('notes',notes);$('#noteTitle').value='';$('#noteBody').value='';renderNotes();notify(tr('addNote'))});
$('#prevMonth').onclick=()=>{const c=calendarParts(monthCursor),prev=calendarAddDays(calendarMonthStart(c.year,c.month),-1),p=calendarParts(prev);monthCursor=calendarMonthStart(p.year,p.month);renderCalendar()};
$('#nextMonth').onclick=()=>{const c=calendarParts(monthCursor),next=calendarAddDays(calendarMonthStart(c.year,c.month),35),p=calendarParts(next);monthCursor=calendarMonthStart(p.year,p.month);renderCalendar()};
$('#languageSelect').addEventListener('change',e=>{language=e.target.value;localStorage.setItem('lifeos_language',language);monthCursor=new Date();renderAll();showView($('.view.active')?.id||'overview')});
$('#themeSelect').addEventListener('change',e=>{theme=e.target.value;localStorage.setItem('lifeos_theme',theme);document.body.dataset.theme=theme;drawChart()});
$('#displayName').addEventListener('input',e=>{displayName=e.target.value;localStorage.setItem('lifeos_name',displayName);$('#profileName').textContent=displayName||tr('yourSpace');$('#profileAvatar').textContent=(displayName.trim()[0]||'L').toLocaleUpperCase()});
window.addEventListener('resize',()=>drawChart());
document.body.dataset.theme=theme;
renderAll();
