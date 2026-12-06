const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const STORE = 'life-os-workspace-v3';
const OLD_STORE = 'life-os-workspace-v2';
const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const defaults = {name:'',motto:'',lang:'fa',calendarType:'persian',mode:'dark',accent:'violet',tasks:[],goals:[],notes:[],events:[],weekly:[],photo:''};
function readData(){
  try {
    let raw=localStorage.getItem(STORE);
    if(!raw) raw=localStorage.getItem(OLD_STORE);
    const old=raw?JSON.parse(raw):{};
    const d={...defaults,...old};
    d.tasks=(d.tasks||[]).map(x=>({...x,id:x.id||Date.now()+Math.random(),text:x.text||x.title||'',done:!!x.done,priority:x.priority||'medium',date:x.date||'',time:x.time||''}));
    d.goals=(d.goals||[]).map(x=>({...x,id:x.id||Date.now()+Math.random(),text:x.text||x.title||'',progress:Number(x.progress)||0,priority:x.priority||'medium',date:x.date||'',time:x.time||''}));
    d.notes=(d.notes||[]).map(x=>({...x,id:x.id||Date.now()+Math.random(),text:x.text||'',created:x.created||new Date().toISOString()}));
    d.weekly=Array.isArray(d.weekly)?d.weekly:[];
    d.events=(d.events||[]).map(x=>({...x,id:x.id||Date.now()+Math.random(),text:x.text||x.title||'',date:x.date||'',time:x.time||'',category:x.category||x.kind||x.type||'personal'}));
    d.calendarType=d.calendarType||({fa:'persian',en:'gregory',zh:'chinese'}[d.lang]||'persian');
    return d;
  } catch { return {...defaults}; }
}
let data=readData();
let selectedDate=todayISO();
let cursor=new Date(`${selectedDate}T12:00:00`);
const dictionaries={
fa:{
personalSystem:'سیستم شخصی',menu:'منو',home:'خانه',tasks:'وظایف',calendar:'تقویم',goals:'اهداف',notes:'یادداشت‌ها',personalize:'شخصی‌سازی',settings:'تنظیمات',myWorkspace:'فضای شخصی من',workspace:'فضای کار',personalDashboard:'داشبورد شخصی',hello:'سلام، خوش آمدی',welcomeLine:'اینجا مرکز فرماندهی روزهای توست؛ برنامه‌ریزی کن، یاد بگیر و پیشرفتت را ببین.',newTask:'وظیفه جدید',openCalendar:'باز کردن تقویم',yourDay:'روز تو، با برنامه تو',overview:'نمای کلی',atGlance:'نمای کلی عملکرد',liveSummary:'خلاصه زنده فعالیت‌ها',tasksCompleted:'وظایف انجام‌شده',taskProgress:'پیشرفت وظایف',activeGoals:'اهداف فعال',goalsInProgress:'هدف در حال پیگیری',notesSaved:'یادداشت‌ها',ideasCollected:'ایده‌های ثبت‌شده',overallProgress:'پیشرفت کلی',keepMoving:'قدم‌های کوچک، نتیجه بزرگ',todayPlan:'امروز',todaysFocus:'تمرکز امروز',seeAll:'مشاهده همه',addTask:'افزودن وظیفه',longTerm:'بلندمدت',yourGoals:'اهداف تو',manage:'مدیریت',addGoal:'افزودن هدف',planTasks:'برنامه‌ریزی وظایف',planTasksSub:'اولویت‌ها و زمان‌بندی',calendarEvents:'تقویم و مناسبت‌ها',calendarEventsSub:'قرارها و رویدادهای مهم',trackGoals:'پیگیری اهداف',trackGoalsSub:'پیشرفت قدم‌به‌قدم',organize:'برنامه‌ریزی',tasksTitle:'وظایف من',tasksSub:'کارهایت را با اولویت و زمان مشخص ثبت کن.',create:'ایجاد',createTask:'ثبت وظیفه جدید',taskName:'عنوان وظیفه',taskPlaceholder:'عنوان کار را بنویس...',priority:'اولویت',high:'بالا',medium:'متوسط',low:'پایین',dueDate:'تاریخ انجام',time:'ساعت',saveTask:'ثبت وظیفه',yourTaskList:'فهرست وظایف',future:'آینده',goalsTitle:'اهداف من',goalsSub:'هدف‌ها را تعریف کن و میزان پیشرفت را ثبت کن.',createGoal:'ثبت هدف جدید',goalName:'عنوان هدف',goalPlaceholder:'عنوان هدف را بنویس...',targetDate:'تاریخ هدف',saveGoal:'ثبت هدف',updateProgress:'درصد پیشرفت را هر زمان تغییر بده',schedule:'برنامه زمانی',calendarTitle:'تقویم و رویدادها',calendarSub:'تقویم را با زبان و نوع تاریخ دلخواهت ببین.',calendarType:'نوع تقویم',solar:'شمسی',gregorian:'میلادی',chinese:'چینی',addToCalendar:'افزودن به تقویم',newEvent:'ثبت مناسبت یا مراسم',eventName:'عنوان رویداد',eventPlaceholder:'نام مناسبت یا مراسم',eventCategory:'دسته‌بندی',official:'مناسبت رسمی',personal:'شخصی',school:'مدرسه و آموزش',eventDate:'تاریخ رویداد',saveEvent:'ثبت رویداد',selectedDay:'برنامه روز انتخاب‌شده',event:'رویداد',calendarNote:'تاریخ‌ها در داده‌ها استاندارد ذخیره می‌شوند و فقط شیوه نمایش آن‌ها تغییر می‌کند.',captureIdeas:'ثبت ایده‌ها',notesTitle:'یادداشت‌ها',notesSub:'ایده‌ها و نکته‌های مهم را یک‌جا نگه دار.',newNote:'یادداشت تازه',notePlaceholder:'ایده یا یادآوری خودت را بنویس...',localStorageNote:'یادداشت‌ها روی همین دستگاه ذخیره می‌شوند.',saveNote:'ذخیره یادداشت',customize:'شخصی‌سازی',settingsTitle:'تنظیمات محیط',settingsSub:'زبان، ظاهر و اطلاعات فضای شخصی‌ات را تنظیم کن.',identity:'هویت',profile:'پروفایل',displayName:'نام نمایشی',namePlaceholder:'نام تو',motto:'جمله شخصی',mottoPlaceholder:'جمله‌ای کوتاه برای خودت',saveChanges:'ذخیره تغییرات',language:'زبان',interfaceLanguage:'زبان رابط کاربری',fontHint:'فونت متناسب با هر زبان به‌صورت خودکار انتخاب می‌شود.',appearance:'ظاهر',theme:'رنگ و ظاهر',accent:'رنگ اصلی',mode:'حالت نمایش',dark:'تیره',light:'روشن',yourData:'اطلاعات تو',backup:'پشتیبان‌گیری',backupHint:'اطلاعات در همین مرورگر ذخیره می‌شود. برای انتقال به دستگاه دیگر، نسخه پشتیبان بگیر.',export:'خروجی گرفتن',import:'بازیابی نسخه',footer:'یک قدم بهتر، هر روز.',emptyTasks:'هنوز وظیفه‌ای ثبت نکرده‌ای',emptyTasksSub:'از فرم بالا اولین وظیفه‌ات را اضافه کن.',emptyGoals:'هنوز هدفی ثبت نکرده‌ای',emptyGoalsSub:'یک هدف مشخص بنویس تا بتوانی پیشرفتش را دنبال کنی.',emptyNotes:'هنوز یادداشتی وجود ندارد',emptyNotesSub:'اولین ایده‌ات را اینجا ذخیره کن.',emptyEvents:'برای این روز رویدادی ثبت نشده است.',saved:'با موفقیت ذخیره شد',deleted:'حذف شد',eventSaved:'رویداد ثبت شد',profileSaved:'پروفایل به‌روزرسانی شد',backupDone:'نسخه پشتیبان دانلود شد',backupImported:'اطلاعات بازیابی شد',invalidBackup:'فایل پشتیبان معتبر نیست.',due:'موعد',target:'هدف',completed:'انجام‌شده',pending:'در انتظار',delete:'حذف',task:'وظیفه',goal:'هدف',noDate:'بدون تاریخ',today:'امروز',priorityLabel:'اولویت',tasksCount:'وظیفه',eventOfficial:'رسمی',eventPersonal:'شخصی',eventSchool:'آموزشی',helloDefault:'دوست من',allDone:'همه کارها انجام شده‌اند؛ عالی پیش رفتی.'},
en:{
personalSystem:'PERSONAL SYSTEM',menu:'MENU',home:'Home',tasks:'Tasks',calendar:'Calendar',goals:'Goals',notes:'Notes',personalize:'PERSONALIZE',settings:'Settings',myWorkspace:'My workspace',workspace:'Workspace',personalDashboard:'PERSONAL DASHBOARD',hello:'Hello, welcome',welcomeLine:'Your personal command center. Plan your day, keep learning and see your progress.',newTask:'New task',openCalendar:'Open calendar',yourDay:'Your day, your plan',overview:'OVERVIEW',atGlance:'Your activity at a glance',liveSummary:'Live activity summary',tasksCompleted:'Tasks completed',taskProgress:'Task progress',activeGoals:'Active goals',goalsInProgress:'Goals in progress',notesSaved:'Notes saved',ideasCollected:'Ideas collected',overallProgress:'Overall progress',keepMoving:'Small steps, meaningful progress',todayPlan:'TODAY',todaysFocus:"Today's focus",seeAll:'See all',addTask:'Add a task',longTerm:'LONG TERM',yourGoals:'Your goals',manage:'Manage',addGoal:'Add a goal',planTasks:'Plan your tasks',planTasksSub:'Priorities and due dates',calendarEvents:'Calendar & events',calendarEventsSub:'Appointments and important dates',trackGoals:'Track your goals',trackGoalsSub:'Progress, one step at a time',organize:'ORGANIZE',tasksTitle:'My tasks',tasksSub:'Add tasks with a priority and a due date.',create:'CREATE',createTask:'Create a task',taskName:'Task title',taskPlaceholder:'What needs to get done?',priority:'Priority',high:'High',medium:'Medium',low:'Low',dueDate:'Due date',time:'Time',saveTask:'Save task',yourTaskList:'Your task list',future:'FUTURE',goalsTitle:'My goals',goalsSub:'Define your goals and track your progress.',createGoal:'Create a goal',goalName:'Goal title',goalPlaceholder:'Give your goal a name...',targetDate:'Target date',saveGoal:'Save goal',updateProgress:'Update progress whenever you like',schedule:'SCHEDULE',calendarTitle:'Calendar & events',calendarSub:'Choose the calendar system that works for you.',calendarType:'Calendar system',solar:'Solar Hijri',gregorian:'Gregorian',chinese:'Chinese',addToCalendar:'ADD TO CALENDAR',newEvent:'Add an event or occasion',eventName:'Event title',eventPlaceholder:'Name this event',eventCategory:'Category',official:'Official occasion',personal:'Personal',school:'School & learning',eventDate:'Event date',saveEvent:'Save event',selectedDay:'Selected day',event:'Event',calendarNote:'Dates are stored consistently; only their display format changes.',captureIdeas:'CAPTURE IDEAS',notesTitle:'Notes',notesSub:'Keep useful ideas and reminders in one place.',newNote:'New note',notePlaceholder:'Write an idea or reminder...',localStorageNote:'Notes are saved on this device.',saveNote:'Save note',customize:'CUSTOMIZE',settingsTitle:'Workspace settings',settingsSub:'Set your language, appearance and personal details.',identity:'IDENTITY',profile:'Profile',displayName:'Display name',namePlaceholder:'Your name',motto:'Personal line',mottoPlaceholder:'A short line about you',saveChanges:'Save changes',language:'Language',interfaceLanguage:'Interface language',fontHint:'A suitable typeface is selected automatically for each language.',appearance:'APPEARANCE',theme:'Color & theme',accent:'Accent color',mode:'Display mode',dark:'Dark',light:'Light',yourData:'YOUR DATA',backup:'Backup & restore',backupHint:'Your data is saved in this browser. Export a backup to move it to another device.',export:'Export backup',import:'Restore backup',footer:'A little better, every day.',emptyTasks:'No tasks yet',emptyTasksSub:'Add your first task using the form above.',emptyGoals:'No goals yet',emptyGoalsSub:'Set a clear goal and start tracking it here.',emptyNotes:'No notes yet',emptyNotesSub:'Save your first idea here.',emptyEvents:'There are no events on this day.',saved:'Saved successfully',deleted:'Deleted',eventSaved:'Event saved',profileSaved:'Profile updated',backupDone:'Backup downloaded',backupImported:'Backup restored',invalidBackup:'This backup file is not valid.',due:'Due',target:'Target',completed:'Completed',pending:'Pending',delete:'Delete',task:'Task',goal:'Goal',noDate:'No date',today:'Today',priorityLabel:'Priority',tasksCount:'tasks',eventOfficial:'Official',eventPersonal:'Personal',eventSchool:'School',helloDefault:'there',allDone:'Everything is complete. Great work.'},
zh:{
personalSystem:'个人管理系统',menu:'菜单',home:'首页',tasks:'任务',calendar:'日历',goals:'目标',notes:'笔记',personalize:'个性化',settings:'设置',myWorkspace:'我的空间',workspace:'工作空间',personalDashboard:'个人仪表盘',hello:'你好，欢迎回来',welcomeLine:'你的个人管理中心。规划今天，持续学习，查看自己的进步。',newTask:'新建任务',openCalendar:'打开日历',yourDay:'你的每一天，由你安排',overview:'总览',atGlance:'活动概览',liveSummary:'实时活动摘要',tasksCompleted:'已完成任务',taskProgress:'任务进度',activeGoals:'进行中的目标',goalsInProgress:'正在推进的目标',notesSaved:'已保存笔记',ideasCollected:'已记录想法',overallProgress:'总体进度',keepMoving:'每天进步一点点',todayPlan:'今天',todaysFocus:'今日重点',seeAll:'查看全部',addTask:'添加任务',longTerm:'长期计划',yourGoals:'你的目标',manage:'管理',addGoal:'添加目标',planTasks:'任务计划',planTasksSub:'优先级和截止日期',calendarEvents:'日历与活动',calendarEventsSub:'重要日期和安排',trackGoals:'目标追踪',trackGoalsSub:'一步一步取得进展',organize:'任务管理',tasksTitle:'我的任务',tasksSub:'为任务设置优先级、日期和时间。',create:'创建',createTask:'创建任务',taskName:'任务名称',taskPlaceholder:'要完成什么？',priority:'优先级',high:'高',medium:'中',low:'低',dueDate:'截止日期',time:'时间',saveTask:'保存任务',yourTaskList:'任务列表',future:'未来',goalsTitle:'我的目标',goalsSub:'设定目标并记录进度。',createGoal:'创建目标',goalName:'目标名称',goalPlaceholder:'输入目标名称...',targetDate:'目标日期',saveGoal:'保存目标',updateProgress:'随时更新进度',schedule:'日程安排',calendarTitle:'日历与活动',calendarSub:'选择你喜欢的日历系统。',calendarType:'日历类型',solar:'波斯历',gregorian:'公历',chinese:'中国农历',addToCalendar:'添加到日历',newEvent:'添加活动或纪念日',eventName:'活动名称',eventPlaceholder:'输入活动名称',eventCategory:'类别',official:'官方纪念日',personal:'个人活动',school:'学校与学习',eventDate:'活动日期',saveEvent:'保存活动',selectedDay:'所选日期安排',event:'活动',calendarNote:'日期以统一格式保存，仅显示方式会改变。',captureIdeas:'记录灵感',notesTitle:'笔记',notesSub:'把有用的想法和提醒放在一起。',newNote:'新笔记',notePlaceholder:'写下想法或提醒...',localStorageNote:'笔记保存在此设备上。',saveNote:'保存笔记',customize:'个性化',settingsTitle:'空间设置',settingsSub:'设置语言、外观和个人资料。',identity:'个人信息',profile:'个人资料',displayName:'显示名称',namePlaceholder:'你的名字',motto:'个人签名',mottoPlaceholder:'写一句简短的话',saveChanges:'保存更改',language:'语言',interfaceLanguage:'界面语言',fontHint:'系统会自动为每种语言选择合适的字体。',appearance:'外观',theme:'颜色与主题',accent:'主题颜色',mode:'显示模式',dark:'深色',light:'浅色',yourData:'你的数据',backup:'备份与恢复',backupHint:'数据保存在此浏览器中。更换设备前请导出备份。',export:'导出备份',import:'恢复备份',footer:'每天进步一点。',emptyTasks:'还没有任务',emptyTasksSub:'使用上方表单添加第一个任务。',emptyGoals:'还没有目标',emptyGoalsSub:'设定一个明确的目标并在这里跟踪。',emptyNotes:'还没有笔记',emptyNotesSub:'在这里保存你的第一个想法。',emptyEvents:'这一天没有活动。',saved:'保存成功',deleted:'已删除',eventSaved:'活动已保存',profileSaved:'资料已更新',backupDone:'备份已下载',backupImported:'备份已恢复',invalidBackup:'备份文件无效。',due:'截止',target:'目标',completed:'已完成',pending:'待完成',delete:'删除',task:'任务',goal:'目标',noDate:'无日期',today:'今天',priorityLabel:'优先级',tasksCount:'项任务',eventOfficial:'官方',eventPersonal:'个人',eventSchool:'学校',helloDefault:'朋友',allDone:'所有事项都已完成，做得很好。'}
};
const t=k => (dictionaries[data.lang]||dictionaries.en)[k] || dictionaries.en[k] || k;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem(STORE,JSON.stringify(data));}
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200);}
function locale(){return {fa:'fa-IR',en:'en-US',zh:'zh-CN'}[data.lang]||'en-US';}
function calName(){return $('#calendarType')?.value||({fa:'persian',en:'gregory',zh:'chinese'}[data.lang]);}
function localDate(iso){if(!iso)return null;const [y,m,d]=iso.split('-').map(Number);return new Date(y,m-1,d,12);}
function fmtDate(iso,opts={year:'numeric',month:'short',day:'numeric'}){const d=localDate(iso);return d?new Intl.DateTimeFormat(locale(),{...opts,calendar:calName()}).format(d):t('noDate');}
function fmtToday(){return new Intl.DateTimeFormat(locale(),{weekday:'long',year:'numeric',month:'long',day:'numeric',calendar:calName()}).format(new Date());}
function applyLanguage(){
  document.documentElement.lang=data.lang;document.documentElement.dir=data.lang==='fa'?'rtl':'ltr';
  document.body.classList.toggle('lang-fa',data.lang==='fa');document.body.classList.toggle('lang-zh',data.lang==='zh');
  $$('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;el.textContent=t(key);});
  $$('[data-placeholder]').forEach(el=>el.placeholder=t(el.dataset.placeholder));
  $('#language').value=data.lang;$('#calendarType').value=data.calendarType||({fa:'persian',en:'gregory',zh:'chinese'}[data.lang]);
  updateHeader();
}
function updateHeader(){
  $('#todayDate').textContent=fmtToday();$('#heroDate').textContent=fmtToday();
  $('#currentPage').textContent=t(({home:'home',tasks:'tasks',calendar:'calendar',goals:'goals',notes:'notes',settings:'settings'})[$('.page.active')?.id]||'home');
}
function applyAppearance(){
  document.body.classList.toggle('light',data.mode==='light');
  const colors={violet:'#9b8cff',blue:'#59a5ff',mint:'#42d6b0',orange:'#ffad66',pink:'#f07fbd',cyan:'#4bc9dd'};
  const c=colors[data.accent]||colors.violet;document.documentElement.style.setProperty('--accent',c);
  const n=parseInt(c.slice(1),16);document.documentElement.style.setProperty('--accent-rgb',`${n>>16},${(n>>8)&255},${n&255}`);
  $$('.swatch').forEach(b=>b.classList.toggle('selected',b.dataset.accent===data.accent));
  $$('.mode-btn').forEach(b=>b.classList.toggle('active',b.dataset.mode===data.mode));
  $('#themeBtn').textContent=data.mode==='dark'?'◐':'☼';
}
function empty(title,sub){return `<div class="empty"><b>${esc(title)}</b>${esc(sub)}</div>`;}
function priorityBadge(p){return `<span class="priority ${p||'medium'}">${t(p||'medium')}</span>`;}
function dateMeta(date,time){return `${date?fmtDate(date):t('noDate')}${time?' · '+esc(time):''}`;}
const weekDaysFa=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const weekDaysEn=['Sat','Sun','Mon','Tue','Wed','Thu','Fri'];
const weekStartDate=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+1)%7));return d;};
const isoDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function renderWeekly(){
 const start=weekStartDate(),days=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d;});
 let html='<thead><tr><th>ساعت</th>'+days.map((d,i)=>`<th>${(data.lang==='en'?weekDaysEn:weekDaysFa)[i]}<small>${new Intl.DateTimeFormat(locale(),{day:'numeric',month:'numeric'}).format(d)}</small></th>`).join('')+'</tr></thead><tbody>';
 for(let h=7;h<=22;h++){const tm=String(h).padStart(2,'0')+':00';html+=`<tr><th>${tm}</th>`+days.map(d=>{const date=isoDate(d),item=data.weekly.find(x=>x.date===date&&x.time===tm);return `<td>${item?`<button class="week-cell filled" style="--cell-color:${item.color||'#9b8cff'}" data-week-edit="${item.id}"><b>${esc(item.text)}</b><small>${priorityBadge(item.priority)}${item.reminder?' ⏰':''}</small></button>`:`<button class="week-cell" data-week-add="${date}" data-week-time="${tm}">＋</button>`}</td>`;}).join('')+'</tr>';}
 $('#weeklyTable').innerHTML=html+'</tbody>';
}
function openSlot(date,time,item){$('#slotHeading').textContent=`${date} · ${time}`;$('#slotDate').value=date;$('#slotTime').value=time;$('#slotId').value=item?.id||'';$('#slotText').value=item?.text||'';$('#slotPriority').value=item?.priority||'medium';$('#slotColor').value=item?.color||'#9b8cff';$('#slotReminder').value=item?.reminder||'';$('#deleteSlot').style.display=item?'inline-flex':'none';$('#slotDialog').showModal();}
function renderTasks(){
  const open=data.tasks.filter(x=>!x.done).length;$('#taskBadge').textContent=open;$('#taskCount').textContent=data.tasks.length;$('#taskSummary').textContent=`${open} ${t('pending')} · ${data.tasks.length} ${t('tasksCount')}`;
  const sorted=[...data.tasks].sort((a,b)=>Number(a.done)-Number(b.done)||({high:0,medium:1,low:2}[a.priority]??1)-({high:0,medium:1,low:2}[b.priority]??1)||(a.date||'9999').localeCompare(b.date||'9999'));
  const card=x=>`<div class="managed-card ${x.done?'done':''}" style="${x.color?`border-inline-start:4px solid ${x.color}`:''}"><input class="check" type="checkbox" data-check-task="${x.id}" ${x.done?'checked':''} aria-label="${t('completed')}"><div class="managed-body"><div class="managed-title">${esc(x.text)}</div><div class="managed-meta">${priorityBadge(x.priority)}<span>${t('due')}: ${dateMeta(x.date,x.time)}</span></div></div><button class="delete-btn" data-delete-task="${x.id}" aria-label="${t('delete')}">×</button></div>`;
  $('#taskList').innerHTML=sorted.length?sorted.map(card).join(''):empty(t('emptyTasks'),t('emptyTasksSub'));
  const todayTasks=data.tasks.filter(x=>!x.done&&(!x.date||x.date===todayISO())).slice(0,4);
  $('#todayTasks').innerHTML=todayTasks.length?todayTasks.map(x=>`<div class="preview-row"><input class="check" type="checkbox" data-check-task="${x.id}"><div class="preview-main"><b>${esc(x.text)}</b><small>${dateMeta(x.date,x.time)}</small></div>${priorityBadge(x.priority)}</div>`).join(''):empty(t('allDone'),t('emptyTasksSub'));
}
function renderGoals(){
  $('#goalCount').textContent=data.goals.length;
  const sorted=[...data.goals].sort((a,b)=>({high:0,medium:1,low:2}[a.priority]??1)-({high:0,medium:1,low:2}[b.priority]??1));
  const card=g=>`<div class="managed-card goal-card"><div class="goal-card-top"><div class="managed-body"><div class="managed-title">${esc(g.text)}</div><div class="managed-meta">${priorityBadge(g.priority)}<span>${t('target')}: ${dateMeta(g.date,g.time)}</span></div></div><button class="delete-btn" data-delete-goal="${g.id}" aria-label="${t('delete')}">×</button></div><div class="goal-slider"><input type="range" min="0" max="100" value="${g.progress||0}" data-goal-progress="${g.id}"><span>${g.progress||0}%</span></div></div>`;
  $('#goalList').innerHTML=sorted.length?sorted.map(card).join(''):empty(t('emptyGoals'),t('emptyGoalsSub'));
  $('#goalPreview').innerHTML=sorted.length?sorted.slice(0,3).map(g=>`<div class="goal-preview"><div class="goal-preview-top"><b>${esc(g.text)}</b><span>${g.progress||0}%</span></div><div class="progress-track"><span style="width:${Math.max(0,Math.min(100,g.progress||0))}%"></span></div></div>`).join(''):empty(t('emptyGoals'),t('emptyGoalsSub'));
}
function renderNotes(){
  $('#noteCount').textContent=data.notes.length;
  $('#noteList').innerHTML=data.notes.length?[...data.notes].sort((a,b)=>b.created.localeCompare(a.created)).map(n=>`<article class="note-card"><p>${esc(n.text)}</p><footer><span>${new Intl.DateTimeFormat(locale(),{dateStyle:'medium'}).format(new Date(n.created))}</span><button class="delete-btn" data-delete-note="${n.id}" aria-label="${t('delete')}">×</button></footer></article>`).join(''):empty(t('emptyNotes'),t('emptyNotesSub'));
}
function renderStats(){
  const total=data.tasks.length,done=data.tasks.filter(x=>x.done).length,tp=total?Math.round(done/total*100):0;
  const gp=data.goals.length?Math.round(data.goals.reduce((s,g)=>s+(Number(g.progress)||0),0)/data.goals.length):0;
  const all=total||data.goals.length?Math.round((tp+gp)/2):0;
  $('#statTasks').textContent=`${done}/${total}`;$('#statGoals').textContent=data.goals.length;$('#statNotes').textContent=data.notes.length;$('#statOverall').textContent=all+'%';
  $('#taskBar').style.width=tp+'%';$('#goalBar').style.width=gp+'%';$('#noteBar').style.width=Math.min(100,data.notes.length*12)+'%';$('#overallBar').style.width=all+'%';
}
function monthKey(d){const f=new Intl.DateTimeFormat(locale(),{calendar:calName(),year:'numeric',month:'long'});return f.format(d);}
function monthStart(d){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12),k=monthKey(x);for(let i=0;i<35;i++){const p=new Date(x);p.setDate(p.getDate()-1);if(monthKey(p)!==k)break;x.setDate(x.getDate()-1);}return x;}
function shiftMonth(dir){const start=monthStart(cursor);let probe=new Date(start);if(dir>0){probe.setDate(probe.getDate()+1);const k=monthKey(start);while(monthKey(probe)===k)probe.setDate(probe.getDate()+1);}else probe.setDate(probe.getDate()-1);cursor=probe;selectedDate=`${probe.getFullYear()}-${String(probe.getMonth()+1).padStart(2,'0')}-${String(probe.getDate()).padStart(2,'0')}`;renderCalendar();}
function renderCalendar(){
  const start=monthStart(cursor),key=monthKey(start);$('#monthTitle').textContent=new Intl.DateTimeFormat(locale(),{calendar:calName(),year:'numeric',month:'long'}).format(start);$('#selectedDateText').textContent=fmtDate(selectedDate,{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  const weekStart=data.lang==='fa'?6:data.lang==='zh'?1:0;
  const weekBase=new Date(2024,0,7);const wdFmt=new Intl.DateTimeFormat(locale(),{weekday:'short'});
  $('#weekdays').innerHTML=Array.from({length:7},(_,i)=>`<span>${wdFmt.format(new Date(weekBase.getFullYear(),weekBase.getMonth(),weekBase.getDate()+(i+weekStart)%7))}</span>`).join('');
  const offset=(start.getDay()-weekStart+7)%7;let cells='';for(let i=0;i<offset;i++)cells+='<span class="day blank"></span>';
  const dayFmt=new Intl.DateTimeFormat(locale(),{calendar:calName(),day:'numeric'});
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);if(monthKey(d)!==key)break;const iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const hasTask=data.tasks.some(x=>x.date===iso),hasEvent=data.events.some(x=>x.date===iso),hasGoal=data.goals.some(x=>x.date===iso);const today=iso===todayISO();cells+=`<button class="day ${iso===selectedDate?'selected':''} ${today?'today':''}" data-date="${iso}"><span>${dayFmt.format(d)}</span><span class="dots">${hasTask||hasGoal?'<i></i>':''}${hasEvent?'<i class="event-dot"></i>':''}</span></button>`;}
  $('#days').innerHTML=cells;
  const items=[...data.events.filter(x=>x.date===selectedDate).map(x=>({...x,kind:'event'})),...data.tasks.filter(x=>x.date===selectedDate).map(x=>({...x,text:x.text,kind:'task'})),...data.goals.filter(x=>x.date===selectedDate).map(x=>({...x,text:x.text,kind:'goal'}))].sort((a,b)=>(a.time||'').localeCompare(b.time||''));
  $('#dayEvents').innerHTML=items.length?items.map(x=>`<div class="event-line ${x.kind==='task'?'task-event':''}"><i class="event-bullet"></i><div><b>${esc(x.text)}</b><small>${x.time||'—'} · ${x.kind==='task'?t('task'):x.kind==='goal'?t('goal'):x.kind==='event'?t(x.category==='official'?'eventOfficial':x.category==='school'?'eventSchool':'eventPersonal'):t('event')}</small></div>${x.kind==='event'?`<button class="delete-btn" data-delete-event="${x.id}" aria-label="${t('delete')}">×</button>`:''}</div>`).join(''):empty(t('emptyEvents'),'');
}
function renderProfile(){
  $('#helloName').textContent=data.name?' '+data.name:'';$('#helloMotto').textContent=data.motto||t('welcomeLine');
  $('#topName').textContent=data.name||'LIFE OS';$('#sideName').textContent=data.name||'LIFE OS';
  const initial=(data.name||'L').trim().charAt(0).toUpperCase();$('#topAvatar').textContent=initial;$('#sideAvatar').textContent=initial;[ $('#topAvatar'),$('#sideAvatar') ].forEach(el=>{el.style.backgroundImage=data.photo?`url(${data.photo})`:'';el.style.backgroundSize='cover';el.style.backgroundPosition='center';if(data.photo)el.textContent='';});$('#profilePhotoPreview').src=data.photo||'';$('#profilePhotoPreview').style.display=data.photo?'block':'none';
  $('#displayName').value=data.name;$('#motto').value=data.motto;
}
function render(){
  renderWeekly();renderTasks();renderGoals();renderNotes();renderStats();renderProfile();updateHeader();renderCalendar();save();
}
function navigate(id){
  const page=$('#'+id);if(!page)return;
  $$('.page').forEach(x=>x.classList.toggle('active',x.id===id));
  $$('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.page===id));
  updateHeader();window.scrollTo({top:0,behavior:'smooth'});
}
document.addEventListener('click',e=>{
  const addSlot=e.target.closest('[data-week-add]');if(addSlot){openSlot(addSlot.dataset.weekAdd,addSlot.dataset.weekTime);return;}
  const editSlot=e.target.closest('[data-week-edit]');if(editSlot){const item=data.weekly.find(x=>String(x.id)===editSlot.dataset.weekEdit);if(item)openSlot(item.date,item.time,item);return;}
  const nav=e.target.closest('[data-page]');if(nav){navigate(nav.dataset.page);return;}
  const day=e.target.closest('[data-date]');if(day){selectedDate=day.dataset.date;cursor=localDate(selectedDate);renderCalendar();return;}
  const delTask=e.target.closest('[data-delete-task]');if(delTask){data.tasks=data.tasks.filter(x=>String(x.id)!==delTask.dataset.deleteTask);render();toast(t('deleted'));return;}
  const delGoal=e.target.closest('[data-delete-goal]');if(delGoal){data.goals=data.goals.filter(x=>String(x.id)!==delGoal.dataset.deleteGoal);render();toast(t('deleted'));return;}
  const delNote=e.target.closest('[data-delete-note]');if(delNote){data.notes=data.notes.filter(x=>String(x.id)!==delNote.dataset.deleteNote);render();toast(t('deleted'));return;}
  const delEvent=e.target.closest('[data-delete-event]');if(delEvent){data.events=data.events.filter(x=>String(x.id)!==delEvent.dataset.deleteEvent);render();toast(t('deleted'));return;}
  const accent=e.target.closest('[data-accent]');if(accent){data.accent=accent.dataset.accent;applyAppearance();save();return;}
  const mode=e.target.closest('[data-mode]');if(mode){data.mode=mode.dataset.mode;applyAppearance();save();return;}
});
document.addEventListener('change',e=>{
  if(e.target.matches('[data-check-task]')){const x=data.tasks.find(x=>String(x.id)===e.target.dataset.checkTask);if(x)x.done=e.target.checked;render();}
  if(e.target.matches('[data-goal-progress]')){const x=data.goals.find(x=>String(x.id)===e.target.dataset.goalProgress);if(x)x.progress=Number(e.target.value);render();}
});
$('#taskForm').addEventListener('submit',e=>{e.preventDefault();const text=$('#taskText').value.trim();if(!text)return;data.tasks.unshift({id:Date.now(),text,done:false,priority:$('#taskPriority').value,date:$('#taskDate').value,time:$('#taskTime').value,color:$('#taskColor').value,reminder:$('#taskReminder').value,reminded:false});e.target.reset();if(data.tasks[0].reminder&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission();render();toast(t('saved'));});
$('#slotForm').addEventListener('submit',e=>{e.preventDefault();const id=$('#slotId').value;const item={id:id||String(Date.now()),date:$('#slotDate').value,time:$('#slotTime').value,text:$('#slotText').value.trim(),priority:$('#slotPriority').value,color:$('#slotColor').value,reminder:$('#slotReminder').value,reminded:false};if(!item.text)return;if(id)data.weekly=data.weekly.map(x=>String(x.id)===id?item:x);else data.weekly.push(item);$('#slotDialog').close();if(item.reminder&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission();render();toast(t('saved'));});
$('#deleteSlot').addEventListener('click',()=>{const id=$('#slotId').value;if(id){data.weekly=data.weekly.filter(x=>String(x.id)!==id);$('#slotDialog').close();render();toast(t('deleted'));}});
$('#closeSlot').addEventListener('click',()=>$('#slotDialog').close());$('#cancelSlot').addEventListener('click',()=>$('#slotDialog').close());
$('#weekToday').addEventListener('click',renderWeekly);
$('#profilePhoto').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(f.size>1500000){toast('حجم عکس باید کمتر از ۱.۵ مگابایت باشد');e.target.value='';return;}const reader=new FileReader();reader.onload=()=>{data.photo=reader.result;renderProfile();save();};reader.readAsDataURL(f);});
$('#goalForm').addEventListener('submit',e=>{e.preventDefault();const text=$('#goalText').value.trim();if(!text)return;data.goals.unshift({id:Date.now(),text,progress:0,priority:$('#goalPriority').value,date:$('#goalDate').value,time:$('#goalTime').value});e.target.reset();render();toast(t('saved'));});
$('#eventForm').addEventListener('submit',e=>{e.preventDefault();const text=$('#eventText').value.trim(),date=$('#eventDate').value;if(!text||!date)return;data.events.unshift({id:Date.now(),text,date,time:$('#eventTime').value,category:$('#eventKind').value});e.target.reset();selectedDate=date;cursor=localDate(date);render();toast(t('eventSaved'));});
$('#noteForm').addEventListener('submit',e=>{e.preventDefault();const text=$('#noteText').value.trim();if(!text)return;data.notes.unshift({id:Date.now(),text,created:new Date().toISOString()});e.target.reset();render();toast(t('saved'));});
$('#profileForm').addEventListener('submit',e=>{e.preventDefault();data.name=$('#displayName').value.trim();data.motto=$('#motto').value.trim();render();toast(t('profileSaved'));});
$('#language').addEventListener('change',e=>{data.lang=e.target.value;data.calendarType=({fa:'persian',en:'gregory',zh:'chinese'}[data.lang]);applyLanguage();render();save();});
$('#calendarType').addEventListener('change',()=>{data.calendarType=$('#calendarType').value;renderCalendar();updateHeader();save();});
$('#prevMonth').addEventListener('click',()=>shiftMonth(-1));$('#nextMonth').addEventListener('click',()=>shiftMonth(1));
$('#reloadBtn').addEventListener('click',()=>location.reload());
$('#themeBtn').addEventListener('click',()=>{data.mode=data.mode==='dark'?'light':'dark';applyAppearance();save();});
$('#exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='life-os-backup.json';a.click();URL.revokeObjectURL(url);toast(t('backupDone'));});
$('#importFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d||!Array.isArray(d.tasks)||!Array.isArray(d.goals)||!Array.isArray(d.notes))throw Error();data={...defaults,...d};data.events=Array.isArray(data.events)?data.events:[];applyLanguage();applyAppearance();render();
toast(t('backupImported'));}catch{toast(t('invalidBackup'));}e.target.value='';});
applyLanguage();applyAppearance();render();
if('Notification' in window && Notification.permission==='default')setTimeout(()=>{if(data.tasks.some(x=>x.reminder)||data.weekly.some(x=>x.reminder))Notification.requestPermission();},1200);
setInterval(()=>{if(!('Notification' in window)||Notification.permission!=='granted')return;const now=new Date();const due=[...data.tasks,...data.weekly].filter(x=>x.reminder&&!x.reminded&&new Date(x.reminder)<=now);due.forEach(x=>{new Notification('یادآور LIFE OS',{body:x.text});x.reminded=true;});if(due.length)save();},30000);
