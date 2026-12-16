const copiesKey='replog_data_v1.snapshots77';
let blocked=false,previousRaw=null,lastDay='',lastSaved='';
function warn7(msg){
 const b=$('notice7');b.hidden=false;b.textContent=msg;
}
function validate7(x){
 const arr=Array.isArray, obj=v=>v&&typeof v==='object'&&!arr(v);
 const session=w=>obj(w)&&arr(w.exercises)&&w.exercises.every(e=>obj(e)&&typeof e.name==='string'&&arr(e.sets)&&e.sets.every(obj)&&(!e.secondary||arr(e.secondary)));
 if(!obj(x)||!arr(x.workouts)||!arr(x.routines)||!x.workouts.every(session)||!x.routines.every(r=>obj(r)&&arr(r.exercises)&&r.exercises.every(n=>typeof n==='string'))||
 (x.activeWorkout&&!session(x.activeWorkout))||['bodyWeights','schedule'].some(k=>x[k]&&(!arr(x[k])||!x[k].every(obj)))||
 (x.nutrition&&(!obj(x.nutrition)||['entries','foods','recipes','plans','groceries','reminders'].some(k=>!arr(x.nutrition[k]))||!x.nutrition.entries.every(e=>obj(e)&&obj(e.n)))))throw Error('Invalid backup');
 return x;
}
function readState(){
 try{previousRaw=localStorage.getItem(KEY);if(!previousRaw)return {};
 const result=validate7(JSON.parse(previousRaw));lastSaved=previousRaw;return result}
 catch{blocked=true;warn7('Saved data could not be read. Saving paused. Open Settings to restore a backup.');return {}}
}
function copies(){try{return JSON.parse(localStorage.getItem(copiesKey)||'[]').filter(c=>c.raw)}catch{return []}}
function eraseCopies(){localStorage.removeItem(copiesKey);lastDay=localDay();listCopies()}
function checkpoint(label,raw=lastSaved){
 if(!raw||blocked)return false;
 const rows=copies().filter(x=>x.raw!==raw);
 rows.unshift({label,raw,time:Date.now()});
 while(rows.length){
 try{localStorage.setItem(copiesKey,JSON.stringify(rows.slice(0,4)));lastDay=localDay();return true}catch{rows.pop()}
 }
 warn7('Could not save a snapshot. Export a full backup in Settings.');return false
}
function persist7(){
 if(blocked)return false;
 try{
 const raw=JSON.stringify(data);
 if(raw===lastSaved)return true;
 if(lastSaved&&lastDay!==localDay()){
 const recent=copies()[0];
 if(!recent||localDay(new Date(recent.time))!==localDay())checkpoint('Daily backup');
 lastDay=localDay()
 }
 try{localStorage.setItem(KEY,raw)}catch(error){
 const rows=copies();
 if(error.name!=='QuotaExceededError'||!rows.length)throw error;
 while(rows.length){
 rows.pop();localStorage.setItem(copiesKey,JSON.stringify(rows));
 try{localStorage.setItem(KEY,raw);break}catch(failure){if(!rows.length)throw failure}
 }
 warn7('Space is low. Older snapshots were removed to save your changes. Export a backup.')
 }
 lastSaved=raw;return true
 }catch{warn7('Changes could not be saved. Export your data in Settings before closing.');return false}
}
function listCopies(){
 $('snapshots').innerHTML='<h3>Local recovery</h3><p>Up to four snapshots on this device. Export a copy to protect against browser storage loss.</p><button class="secondary full" onclick="checkpoint(\'Manual backup\');listCopies()">Create snapshot</button>'+copies().map((c,i)=>`<div class="copy7"><div><strong>${esc(c.label)}</strong><br>${new Date(c.time).toLocaleString()}</div><button class="secondary" onclick="restore7(copies()[${i}].raw)">Restore</button></div>`).join('')
}
function restore7(raw){
 let x;
 try{x=validate7(JSON.parse(raw))}catch{return alert('Invalid or incomplete backup. No data changed.')}
 if(!confirm('Replace current data with '+x.workouts.length+' workouts and '+(x.nutrition?.entries.length||0)+' food entries?'))return;
 if(!blocked&&lastSaved&&!checkpoint('Before restore'))return;
 try{localStorage.setItem(KEY,raw);location.reload()}catch{warn7('Restore failed. Free storage and retry.')}
}
async function importData(e){
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{restore7(await f.text())}catch{alert('Could not read backup.')}
}
function validSet(s){return Number.isInteger(+s.reps)&&+s.reps>0&&Number.isFinite(+s.weight)&&+s.weight>=0}
function finishWorkout(){
 if(!active)return;
 const pending=[],done=[];
 active.exercises.forEach((e,i)=>e.sets.forEach((s,j)=>{
 if(s.done)done.push(s);
 else if(!s.suggested&&[s.weight,s.reps,s.note,s.rir].some(v=>String(v??'').trim()))pending.push({s,e,j,i})
 }));
 if(done.some(s=>!validSet(s)))return alert('Check completed sets for positive whole reps and a nonnegative weight.');
 if(!pending.length)return commit7([]);
 const box=$('review7');
 box.innerHTML=`<div class="small">SESSION REVIEW</div><h2 id="reviewTitle">Unchecked sets</h2><p>Select the sets you finished. Unselected rows will be skipped.</p>${pending.map(({e,j,s},k)=>`<label class="copy7"><input type="checkbox" value="${k}" ${validSet(s)?'checked':'disabled'}><span>${esc(e.name)} · Set ${j+1}<br>${esc(s.weight||0)} ${data.unit} × ${esc(s.reps||'—')} ${validSet(s)?'':' · Needs editing'}</span></label>`).join('')}<button class="primary full" id="commit7">Save workout</button><button class="ghost full" onclick="$('review7').close()">Back to editing</button>`;
 $('commit7').onclick=()=>commit7([...box.querySelectorAll(':checked')].map(x=>pending[x.value].s));
 box.showModal()
}
function commit7(included){
 const exercises=active.exercises.map(e=>({...e,sets:e.sets.filter(s=>s.done||included.includes(s)).map(s=>({...s,done:true,suggested:false}))})).filter(e=>e.sets.length);
 if(!exercises.length)return alert('Select or complete at least one set.');
 const before=data;const pr=V.record(exercises);
 data={...data,activeWorkout:null,workouts:[{...active,finished:new Date().toISOString(),exercises},...data.workouts],schedule:data.schedule.filter(p=>!active.planId||p.id!==active.planId)};
 if(!persist7()){data=before;return alert('Save failed. Your session is still open.')}
 active=null;$('review7').close();stopRest();renderActive();renderAll();checkpoint('Workout saved');showPage('history');if(pr)V.celebrate('Personal record',pr,1)
}
let sessionCache7=null;
function lastSessions(){
 if(sessionCache7)return sessionCache7;
 const map=new Map();
 for(const w of data.workouts)for(const e of w.exercises){
 const sets=e.sets.filter(s=>s.done!==false&&s.type!=='warmup'&&validSet(s));
 if(!sets.length||map.get(e.name)?.date>=w.finished)continue;
 const top=sets.reduce((a,b)=>+a.weight>+b.weight||(+a.weight===+b.weight&&+a.reps>=+b.reps)?a:b);
 map.set(e.name,{date:w.finished,top,sets})
 }return sessionCache7=map
}
function target7(ex,i,map){
 const h=map.get(ex.name);if(!h)return '<div class="hint7">Log a working set to establish your first target.</div>';
 const t=h.top,w=+t.weight,r=+t.reps,hard=t.type==='failure'||(t.rir!=null&&t.rir!==''&&+t.rir<1);
 const increase=!hard&&w>0&&h.sets.filter(s=>+s.weight===w&&+s.reps>=12).length>=2;
 const weight=increase?w+(data.unit==='kg'?2.5:5):w,reps=increase?10:hard?r:r+1;
 const label=(a,b)=>(a?a+' '+data.unit+' × ':'')+b+' reps';
 return `<div class="hint7"><div class="small">LAST · ${label(w,r)}</div><strong>Target · ${label(weight,reps)}</strong><p>${hard?'Repeat after a max effort.':increase?'Two sets reached 12 reps. Try a small increase.':'Try one more rep at the same load.'}</p><button class="secondary" onclick="use7(${i},${weight},${reps})">Use target</button></div>`
}
function use7(i,w,r){
 const sets=active.exercises[i].sets;
 let s=sets.find(s=>!s.done&&s.type!=='warmup'&&(s.suggested||(!s.weight&&!s.reps&&!s.note&&!s.rir)));
 if(!s){s={...historySet(),done:false};sets.push(s)}
 Object.assign(s,{weight:w?String(w):'',reps:String(r),suggested:true});renderActive()
}
function load7(now=Date.now()){
 const load=Object.fromEntries(muscleNames.map(n=>[n,0]));
 for(const w of data.workouts){
 const age=(now-Date.parse(w.finished))/36e5;
 if(!(age>=0&&age<72))continue;
 for(const e of w.exercises){
 const count=e.sets.filter(s=>s.done!==false&&s.type!=='warmup'&&+s.reps>0).length;
 const ex=catalog.find(x=>x.name===e.name)||e,primary=muscleKey(ex.primary||ex.group);
 for(const k of new Set([primary,...(ex.secondary||[]).map(muscleKey)]))if(k)load[k]+=count*(k===primary?1:.5)*(1-age/72)
 }
 }return load
}
function heatColor(v){return v>=6?'#ff647f':v>=3?'#ffc25b':v>0?'#41e6bf':'#6082a5'}
function drawRecovery(){
 const load=load7();
 $('recovery').innerHTML=`<div class="small">TRAINING LOAD  /  72 H</div><h2>Muscle recovery</h2><p>Tap a muscle for its training history.</p><div class="heat7">${bodyMap(load,false,0,true)}${bodyMap(load,true,0,true)}</div><div class="key7">${['None','Light','Moderate','High'].map((v,i)=>`<span style="color:${heatColor([0,1,3,6][i])}">◆ ${v}</span>`).join('')}</div><div class="loads7">${Object.entries(load).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<button onclick="showMuscle('${n}')">${n}<i style="background:${heatColor(v)};width:${Math.min(100,v*12)}%"></i></button>`).join('')}</div><details><summary>How this estimate works</summary>Each working set adds one point for the primary muscle and half for secondary muscles. Points fade evenly over 72 hours. Moderate starts at 3 and high at 6. This shows recent workload only. It cannot measure physical readiness.</details>`
}
setInterval(()=>{if(!document.hidden&&$('progress').classList.contains('active'))drawRecovery()},300000)
