const V=(()=>{
const opt=()=>data.awakening??={},val=id=>$(id).value,button=(name,action)=>`<button class="secondary" onclick="V.${action}">${name}</button>`;
function panel(title,html){
 $('forgeBody').innerHTML='<h2>'+esc(title)+'</h2>'+html;
 if(!$('forge').open)$('forge').showModal();$('forge').scrollTop=0
}
function generate(){
 panel('Workout generator',`<div onchange="document.getElementById('plan8').innerHTML=''"><label>Focus<select id="focus8">${['Full Body','Upper','Lower','Push','Pull','Legs'].map(x=>'<option>'+x+'</option>').join('')}</select></label><small>Lower includes deadlifts and back extensions. Legs focuses on quads, hamstrings, glutes and calves.</small><label>Time<select id="minutes8">${[15,30,45,60].map(n=>`<option value="${n}">${n} minutes</option>`).join('')}</select></label><h3>Available equipment</h3><div class="tools8">${[...new Set(catalog.map(x=>x.kind))].map(k=>`<label><input type="checkbox" name="kit8" value="${k}" checked> ${k==='body'?'Body weight':k}</label>`).join('')}</div><p>Lower 72-hour muscle loads get priority. Pull-ups and dips require a bar or support.</p></div>${button('Build session','build()')}<div id="plan8"></div>`)
}
let list=[],sessionName,sets;
function library(){
 return catalog.concat([['Bodyweight Squat','Legs','Quadriceps',['Glutes']],['Glute Bridge','Legs','Glutes',['Hamstrings']],['Reverse Lunge','Legs','Quadriceps',['Glutes']],['Pike Push-Up','Shoulders','Front delts',['Triceps']],['Calf Raise','Legs','Calves',[]],['Dead Bug','Core','Abdominals',[]]].map(([name,group,primary,secondary])=>({name,group,primary,secondary,kind:'body'})))
}
function plan(f,kit,time,load){
 const focus=e=>{
  const hinge=e.primary==='Spinal erectors'||e.name==='Good Morning';
  const lower=e.group==='Legs'||hinge;
  const rear=e.primary==='Rear delts';
  switch(f){
   case 'Full Body':return true;
   case 'Upper':return !lower&&e.group!=='Core';
   case 'Lower':return lower;
   case 'Push':return e.group==='Chest'||(e.group==='Shoulders'&&!rear)||e.primary==='Triceps';
   case 'Pull':return e.group==='Back'||rear||['Biceps','Brachialis'].includes(e.primary);
   case 'Legs':return e.group==='Legs'&&!hinge;
   default:return false
  }
 };
 const pool=library().filter(e=>kit.includes(e.kind)&&focus(e));
 const result=[],used={};
 const key=e=>muscleKey(e.primary)||e.group,score=e=>(load[key(e)]||0)+(used[key(e)]||0)*5+Math.random();
 while(pool.length&&result.length<Math.floor(time/(time<=30?6:8))){
 const region=e=>e.group==='Legs'||e.primary==='Spinal erectors'?'lower':e.group==='Core'?'core':'upper';
 const required=f==='Full Body'?['upper','lower'].filter(r=>!result.some(x=>region(x)===r)&&pool.some(x=>region(x)===r)):[];
 const candidates=required.length?pool.filter(e=>required.includes(region(e))):pool;
 const pick=candidates.map(e=>[score(e)+(['Full Body','Upper'].includes(f)&&result.some(x=>x.group===e.group)?4:0),e]).sort((a,b)=>a[0]-b[0])[0][1];
 result.push(pick);used[key(pick)]=(used[key(pick)]||0)+1;pool.splice(pool.indexOf(pick),1)
 }return result
}
function build(){
 const time=+val('minutes8'),load=load7();sessionName=val('focus8')+' · '+time+' min';sets=time<=30?2:3;
 list=plan(val('focus8'),[...document.querySelectorAll('[name=kit8]:checked')].map(x=>x.value),time,load);
 $('plan8').innerHTML=list.length?list.map(e=>`<article>${e.name}<small>${sets} sets · ${e.kind} · ${e.primary} ${load[muscleKey(e.primary)]>=6?' · high recent load':''}</small></article>`).join('')+button('Start session','launch(false)')+button('Save exercise list','launch(true)'):'<p>No matches. Try another focus or equipment option.</p>'
}
function entry(e,n=1){return {...e,sets:Array.from({length:n},()=>({...historySet(),done:false}))}}
function launch(saveOnly){
 if(saveOnly){data.routines.push({name:sessionName,exercises:list.map(x=>x.name)});save();$('forge').close();showPage('workouts');return}
 if(active)return alert('Finish or discard your active session first.');
 $('forge').close();startWorkout(sessionName);active.exercises=list.map(e=>entry(e,sets));renderActive()
}
function swap(i){
 const options=library(),e=active.exercises[i],key=muscleKey(e.primary),matches=options.filter(x=>x.name!==e.name&&(x.group===e.group||(key&&muscleKey(x.primary)===key))).sort((a,b)=>Number(muscleKey(b.primary)===key)-Number(muscleKey(a.primary)===key));
 panel('Exercise alternatives',`<p>${esc(e.name)} · Closest muscle matches first. Logged or edited sets stay under the original exercise.</p><select id="swap8" onchange="V.filter()"><option value="">All equipment</option>${[...new Set(catalog.map(e=>e.kind))].map(k=>`<option>${k}</option>`).join('')}</select><p id="match8"></p>`+(matches.length?matches:options).map(x=>`<button class="secondary full" data-kit="${x.kind}" onclick="V.replace(${i},${options.indexOf(x)})">${x.name}<small>${x.primary} · ${x.kind}</small></button>`).join(''));filter()
}
function filter(){let n=0;document.querySelectorAll('#forge [data-kit]').forEach(b=>{b.hidden=!!val('swap8')&&b.dataset.kit!==val('swap8');if(!b.hidden)n++});$('match8').textContent=n?n+' options':'No matches with this equipment.'}
function replace(i,j){
 const ex=active.exercises[i],kept=ex.sets.filter(s=>s.done||(!s.suggested&&(s.weight||s.reps||s.rir||s.note)));
 const next=entry(library()[j],Math.max(1,ex.sets.length-kept.length));
 if(kept.length){ex.sets=kept;active.exercises.splice(i+1,0,next)}else active.exercises[i]=next;
 $('forge').close();renderActive()
}
let audio;
function tone(level){
 if(!opt().sound)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();[523,784,1046,1318].slice(0,level+1).forEach((hz,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.095;o.frequency.value=hz;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.33)})}catch{}
}
function record(exercises){
 for(const e of exercises){
 const best=sets=>Math.max(0,...sets.filter(s=>s.type!=='warmup'&&s.done!==false&&+s.reps>0).map(s=>+s.weight>0?+s.weight*(1+Math.min(+s.reps,15)/30):0));
 const old=data.workouts.flatMap(w=>w.exercises.filter(x=>x.name===e.name).flatMap(x=>x.sets));
 const reps=ss=>ss.reduce((m,s)=>s.type!=='warmup'&&s.done!==false&&!+s.weight?Math.max(m,+s.reps||0):m,0);
 if(reps(old)&&reps(e.sets)>reps(old))return e.name+' · reps';
 const max=best(old);if(max&&best(e.sets)>max)return e.name+' · estimated 1RM'
 }return ''
}
let queue=[],busy=false;
function celebrate(title,detail,level){
 if(data.rankEffects===false||opt().effects===false)return;
 queue.push([title,detail,level]);if(!busy)play()
}
function play(){
 if(!queue.length){busy=false;return}busy=true;
 const [title,detail,level]=queue.shift(),b=$('burst');b.hidden=false;
 b.innerHTML=`<div>${Array.from({length:18},(_,i)=>`<i style="--a:${20*i}deg"></i>`).join('')}<small>${esc(title)}</small><strong>${esc(detail)}</strong></div>`;tone(level);navigator.vibrate?.([30,50,45]);
 setTimeout(()=>{b.hidden=true;play()},2150)
}
function clock(){
 const b=$('elapsed');b.hidden=!active;if(!active)return;
 const t=Math.max(0,Math.floor((Date.now()-Date.parse(active.started))/1000));b.textContent='◷ '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
const labels=['Rank & avatar','Session','Overview','Recent activity','Templates'];
function day(){
 if(!$('day8'))return;
 const done=data.workouts.some(w=>localDay(new Date(w.finished))===localDay()),p=data.schedule.find(x=>x.date===localDay());
 $('day8').innerHTML=`<div class="row"><strong>${bi(active?'flame':done?'layers':'schedule')} ${active?'Session in progress':done?'Training complete':p?esc(p.name):'Recovery day'}</strong>${button('✧ Awakening','tree()')}</div>`;
 const h=document.querySelector('#home .hero h1');h.textContent=active?'Resume your session':done?'Session logged':p?'Ready to train?':'Rest or train freely';
 document.querySelector('#home .hero .muted').textContent=active?active.name:done?'Review your progress or take time to recover.':p?'Your scheduled session is ready.':'No planned workout today.';
 const b=document.querySelector('#home .session-card button');b.textContent=active?'RESUME WORKOUT':p?'START PLAN':'START WORKOUT';b.onclick=()=>!active&&p?startPlan(p.id):startWorkout();
 document.querySelector('#home .session-card h2').textContent=active?active.name:p?.name||'Start a workout'
}
function home(a,snap){
 day();const r=Math.floor(snap.state.peak/3);document.body.style.setProperty('--rank8',rankColors[rankOf(a.account)]);
 document.body.style.setProperty('--power8',String(.32+r*.075));document.body.dataset.stage=r;
 const unlocks=unlocked(a);if(opt().seen&&unlocks.some(k=>!opt().seen.includes(k)))tone(2);opt().seen=unlocks;
 if(opt().skill&&!unlocks.includes(opt().skill))opt().skill='';
 if(snap.up)celebrate('Rank promotion',rankLabel(a.account),3);
 apply()
}
function order(){return opt().order||[0,1,2,3,4]}
function apply(){
 const o=opt(),body=document.body;body.dataset.oled=!!o.oled;body.dataset.fx=o.effects!==false;body.dataset.trim=!!o.trim;body.dataset.skill=o.skill||'';
 document.querySelectorAll('#home > [data-block]').forEach(x=>{x.style.order=1+order().indexOf(+x.dataset.block);x.hidden=!!o.hide?.includes(+x.dataset.block)})
}
function change(k,v){opt()[k]=v;apply();persist7();if(k==='sound')tone(1)}
function move(i,d){const a=order().slice(),j=a.indexOf(i);if(j+d<0||j+d>=a.length)return;a.splice(j,1);a.splice(j+d,0,i);change('order',a);settings()}
function hide(i){const h=opt().hide||[];change('hide',h.includes(i)?h.filter(x=>x!==i):[...h,i]);settings()}
function settings(){
 panel('Dashboard & effects',[['oled','OLED black'],['trim','Rank-colored frames'],['sound','Sound effects'],['effects','Aura, particles & celebrations']].map(([k,n])=>`<label class="row">${n}<input type="checkbox" ${(k==='effects'?opt()[k]!==false:opt()[k])?'checked':''} onchange="V.change('${k}',this.checked)"></label>`).join('')+'<h3>Home layout</h3>'+order().map(i=>`<article>${labels[i]}<div>${button('↑','move('+i+',-1)')}${button('↓','move('+i+',1)')}${button(opt().hide?.includes(i)?'Show':'Hide','hide('+i+')')}</div></article>`).join('')+button('Preview promotion',"celebrate('Preview','Awakened',3);document.getElementById('forge').close()"))
}
function unlocked(a){
 const days=new Set((data.nutrition?.entries||[]).map(x=>x.date)).size;
 return [a.lifetime,a.prs,days].flatMap((v,i)=>[1,5].flatMap((n,j)=>v>=n?['s'+i+j]:[]))
}
function tree(){
 const a=mastery(),peak=Math.floor(data.rankState.peak/3),days=new Set((data.nutrition?.entries||[]).map(x=>x.date)).size;
 const branches=[['Training',a.lifetime,'training days','Halo','Twin orbit'],['Strength',a.prs,'record gains','Lightning','Starfall'],['Nutrition',days,'logged days','Jade veil','Solar crest']];
 panel('Awakening · '+unlocked(a).length+'/6 skills',`<div class="evolve"><img src="avatar-front.webp" alt="Awakened avatar"><strong>${tiers[peak]} · Form ${peak+1}/9</strong></div><p>Highest rank permanently unlocks brighter aura, orbit rings at Disciple and a crest at Champion. Equip one skill effect at a time.</p>`+branches.map(([name,v,unit,...skills],b)=>`<article><h3>${name}</h3>${v} ${unit}<div class="branch">${skills.map((skill,j)=>{const n=[1,5][j],id='s'+b+j;return `<button class="secondary" ${v<n?'disabled':''} onclick="V.change('skill','${id}');V.tree()">${skill}<small>${v<n?n+' '+unit:opt().skill===id?'Equipped':'Equip'}</small></button>`}).join('')}</div></article>`).join('')+button('Remove effect',"change('skill','');V.tree()"))
}
function init(){
 document.addEventListener('pointerdown',()=>{if(opt().sound&&(!audio||audio.state==='suspended'))try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}},{passive:true});
 
 $('dust').innerHTML=Array.from({length:20},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:-${i*.73}s;animation-duration:${8+i%7}s"></i>`).join('');
 setInterval(clock,1000);setInterval(()=>{if(!document.hidden)day()},60000);clock();apply();document.addEventListener('visibilitychange',()=>{if(!document.hidden){day();clock()}})
}
const field=(id,title,value='',type='number')=>`<label>${title}<input id="${id}" type="${type}" value="${esc(value)}" ${type==='number'?'min="0" step="any"':''}></label>`;
const people=(name,count,k)=>`<article class="person8"><div class="tools8">${field('','Person',name,'text')}${field('','Meals',count)}${field('','Target kcal each',k)}</div><button class="ghost" onclick="this.closest('article').remove();V.reset()">Remove</button></article>`.replaceAll('id=""','');
function reset(){$('portions').innerHTML=''}
function prep(){
 panel('Meal prep',`<div oninput="V.reset()"><label>Load a recipe<select onchange="V.recipe(this.value)"><option value="">Manual batch totals</option>${N.state().recipes.map((x,i)=>`<option value="${i}">${esc(x.name)}</option>`).join('')}</select></label>${field('batch8','Batch name','Meal prep','text')}<div class="tools8">${['Cooked grams','Calories','Protein g','Carbs g','Fat g'].map((x,i)=>field('batch'+i,x)).join('')}</div><p>Enter totals for the whole batch. Portions use each person’s share of requested calories. All cooked food is allocated.</p><div id="people8">${people('Me',5,850)}</div>${button('Add person','person()')}${button('Calculate portions','calculate()')}</div><div id="portions"></div>`)
}
function person(){$('people8').insertAdjacentHTML('beforeend',people('Partner',8,550));reset()}
let loaded=null,portions=[];
function recipe(i){
 loaded=i===''?null:N.state().recipes[i];const n=loaded?N.totals(loaded.parts):{};
 $('batch8').value=loaded?.name||'Meal prep';[loaded?.cooked,n.kcal,n.protein,n.carbs,n.fat].forEach((v,k)=>$('batch'+k).value=v??'');reset()
}
function split(grams,n,rows){
 const total=rows.reduce((a,r)=>a+r.count*r.goal,0);
 return rows.map(r=>({...r,grams:grams*r.goal/total,n:Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v*r.goal/total]))}))
}
function calculate(){
 const rows=[...document.querySelectorAll('.person8')].map(x=>{const [name,c,k]=[...x.querySelectorAll('input')].map(y=>y.value);return {name,count:+c,goal:+k}});
 const n=loaded?N.totals(loaded.parts):{};
 ['kcal','protein','carbs','fat'].forEach((k,i)=>{const v=val('batch'+(i+1));if(v==='')delete n[k];else n[k]=+v});
 if(!rows.length||rows.some(r=>!r.name.trim()||!Number.isInteger(r.count)||r.count<1||!(r.goal>0))||!(+val('batch0')>0&&n.kcal>0)||Object.values(n).some(v=>v<0))return alert('Enter positive batch grams, calories, names, whole meal counts and calorie goals.');
 portions=split(+val('batch0'),n,rows);
 $('portions').innerHTML=portions.map((r,i)=>`<article><h3>${esc(r.name)} · ${r.count} meals</h3><strong>${r.grams.toFixed(1)} g · ${Math.round(r.n.kcal)} kcal each</strong><p>${Math.round(r.n.kcal-r.goal)} kcal vs target · ${(r.count*r.grams).toFixed(1)} g total</p>${['protein','carbs','fat'].map(k=>k+' '+(r.n[k]?.toFixed(1)??'—')).join(' · ')} g<br>${button('Save portion to foods','food('+i+',this)')}</article>`).join('')
}
function food(i,b){
 const r=portions[i];N.state().foods.push({name:val('batch8')+' · '+r.name,n:r.n,qty:1,grams:r.grams,amount:r.grams,unit:'g',serving:r.grams.toFixed(1)+' g',id:N.uid()});if(persist7()){b.disabled=true;b.textContent='Saved';N.render()}
}
function micro(){
 const ds=Array.from({length:7},(_,i)=>N.shift(localDay(),i-6)),s=N.state(),days=ds.map(d=>N.entries(d)),tot=days.map(N.totals);
 panel('Micronutrients',`<p>Last seven days · Tap a nutrient to set a daily goal. Without a goal, shading compares your highest logged day. Dashes mean unknown. Partial logs may undercount intake.</p><div class="heat8"><b>Day</b>${ds.map(d=>'<b>'+d.slice(-2)+'</b>').join('')}${Object.keys(N.defs).filter(k=>!['kcal','protein','carbs','fat','water'].includes(k)).map(k=>{
 const [name,u]=N.defs[k],g=+s.nutrientGoals[k],ref=g||Math.max(1,...tot.map(t=>t[k]||0));
 return `<button onclick="V.goal('${k}')">${name}<small>${g||''} ${u}</small></button>`+tot.map((t,i)=>{const v=t[k],p=Math.min(1,(v||0)/ref);return `<button style="background:rgba(40,154,255,${v==null?0:.1+.77*p})" onclick="V.cell('${k}','${ds[i]}')">${v==null?'—':g?Math.round(100*v/g)+'%':+v.toPrecision(2)}</button>`}).join('')
 }).join('')}</div>`)
}
function cell(k,d){const rows=N.entries(d);alert(d+' · '+N.defs[k][0]+' '+(N.totals(rows)[k]?.toFixed(2)??'unknown')+' '+N.defs[k][1]+' · '+rows.filter(x=>x.n?.[k]!=null).length+'/'+rows.length+' entries with data')}
function goal(k){const s=N.state(),x=prompt('Daily goal for '+N.defs[k].join(' · ')+' (blank clears)',s.nutrientGoals[k]??'');if(x===null)return;if(!x)delete s.nutrientGoals[k];else if(+x>0&&Number.isFinite(+x))s.nutrientGoals[k]=+x;else return alert('Enter a positive number.');persist7();micro()}
function reverse(){
 const ds=Array.from({length:28},(_,i)=>N.shift(localDay(),-i-1)),k=ds.map(d=>N.totals(N.entries(d)).kcal).filter(x=>x>0),w=data.bodyWeights.filter(x=>ds.includes(x.date)&&+x.kg>0),e=N.estimate();
 panel('Reverse calorie calculator',`<article>ESTIMATED MAINTENANCE<h2>${e>0?e+' kcal/day':'More data needed'}</h2>${k.length} / 28 days with calories · ${w.length} weigh-ins<p>Average intake · ${k.length?Math.round(k.reduce((a,b)=>a+b)/k.length):'—'} kcal/day</p></article><p>Uses the last 28 complete days. Requires 21 logged days and four weigh-ins with early and late averages at least ten days apart. Partial logs and water shifts can distort this estimate.</p><h3>Try your own numbers</h3>${field('in8','Average daily kcal',k.length?Math.round(k.reduce((a,b)=>a+b)/k.length):'')}${field('from8','Starting average · '+data.unit)}${field('to8','Ending average · '+data.unit)}${field('span8','Days between averages',28)}${button('Estimate','estimate()')}<h3 id="out8"></h3><p>Approximation using intake minus 7,700 kcal per kg of weight change divided by elapsed days. Does not change your goals.</p>`)
}
function estimate(){
 const [k,a,b,d]=['in8','from8','to8','span8'].map(x=>+val(x)),v=Math.round(k-7700*(b-a)/(data.unit==='kg'?1:2.20462262)/d);
 $('out8').textContent=k>0&&a>0&&b>0&&d>=10&&v>0?v+' kcal/day':'Check values and use at least 10 days.'
}
const inventory=()=>N.state().inventory??=[];
function stock(){
 panel('Food inventory',`${field('item8','Ingredient','','text')}<div class="tools8">${field('qty8','On hand') }${field('unit8','Unit','g','text')}${field('min8','Restock to')}</div>${field('expiry8','Use by (optional)','','date')}${button('Add item','add()')}${button('Send shortages to groceries','shop()')}<p id="stockMsg"></p>${inventory().map((x,i)=>`<article><strong>${esc(x.name)} · ${x.qty} ${esc(x.unit)}</strong><small>${x.qty<x.min?'Low stock · ':''}${x.expiry&&x.expiry<localDay()?'Past date · ':''}${esc(x.expiry)}</small>${button('Update quantity','qty('+i+')')}${button('Remove','drop('+i+')')}</article>`).join('')}`)
}
function add(){
 if(!val('item8').trim()||!val('unit8').trim()||!val('qty8')||+val('qty8')<0||+val('min8')<0)return alert('Enter an ingredient, unit and nonnegative amounts.');
 inventory().push({name:val('item8'),qty:+val('qty8'),unit:val('unit8'),min:+val('min8'),expiry:val('expiry8'),id:N.uid()});persist7();stock()
}
function qty(i){const x=inventory()[i],v=prompt('Quantity on hand in '+x.unit,x.qty);if(v!==null&&v.trim()&&+v>=0&&Number.isFinite(+v)){x.qty=+v;persist7();stock()}}
function drop(i){if(confirm('Remove item?')){inventory().splice(i,1);persist7();stock()}}
function shop(){
 const g=N.state().groceries;let count=0;for(let i=g.length-1;i>=0;i--){const x=inventory().find(x=>x.id===g[i].stock);if(x&&x.qty>=x.min&&!g[i].done)g.splice(i,1)}
 for(const x of inventory())if(x.qty<x.min){let item=g.find(y=>y.stock===x.id&&!y.done);if(!item){item={id:N.uid(),stock:x.id,done:false};g.push(item)}item.name=x.name+' · '+ +(x.min-x.qty).toFixed(3)+' '+x.unit;count++}
 persist7();N.render();$('stockMsg').textContent=count+' grocery items updated.'
}
return {library,panel,generate,plan,build,launch,swap,filter,replace,tone,record,celebrate,clock,day,home,change,move,hide,settings,tree,init,prep(){loaded=null;prep()},reset,person,recipe,calculate,split,food,micro,goal,cell,reverse,estimate,stock,add,qty,drop,shop}
})();
