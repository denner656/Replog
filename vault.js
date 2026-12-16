const Vault=(()=>{
let key,db,rows=[],chosen=[],urls=[],epoch=0;
const enc=new TextEncoder(),dec=new TextDecoder(),random=n=>crypto.getRandomValues(new Uint8Array(n));
const base=b=>{const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));return btoa(s)};
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function derive(pass,salt){
 const raw=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes(salt)},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(k,value){const iv=random(12);return {iv:base(iv),payload:base(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,value))}}
async function unseal(k,r){return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(r.iv)},k,bytes(r.payload))}
async function store(method,...args){
 if(!db)db=await new Promise((res,rej)=>{const r=indexedDB.open('osu.photos.8',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onerror=()=>rej(r.error);r.onsuccess=()=>res(r.result)});
 return new Promise((res,rej)=>{const tx=db.transaction('photos',method.startsWith('get')?'readonly':'readwrite'),r=tx.objectStore('photos')[method](...args);tx.oncomplete=()=>res(r.result);tx.onabort=()=>rej(tx.error)})
}
function release(){urls.forEach(x=>URL.revokeObjectURL(x));urls=[]}
function lock(){epoch++;key=null;chosen=[];rows=[];release();if($('vault8'))$('forgeBody').innerHTML=''}
async function open(){
 lock();if(!window.crypto?.subtle||!window.indexedDB)return alert('Use HTTPS with browser storage enabled.');
 const id=epoch;try{
 const meta=await store('get','meta');if(id!==epoch)return;
 V.panel('Photo vault',`<div id="vault8"><p>Encrypted on this device. Photos are separate from fitness backups. Losing your passphrase or clearing site data without a vault export can permanently lose photos.</p><label>${meta?'Passphrase':'Create a passphrase · 10+ characters'}<input type="password" id="pass8" autocomplete="off"></label>${meta?'':'<label>Repeat passphrase<input type="password" id="repeat8" autocomplete="off"></label>'}<button class="primary full" onclick="Vault.unlock(this)">${meta?'Unlock':'Create vault'}</button></div>`)
 }catch{alert('Photo storage is unavailable.')}
}
async function unlock(btn){
 const pass=$('pass8').value,id=epoch;
 if($('repeat8')&&(pass.length<10||pass!==$('repeat8').value))return alert('Use matching passphrases of at least ten characters.');
 btn.disabled=true;
 try{
 const m=await store('get','meta'),salt=m?.salt||base(random(16)),k=await derive(pass,salt);
 if(id!==epoch)return;
 if(m)await unseal(k,m);else await store('add',{salt,...await seal(k,enc.encode('Osu'))},'meta');
 if(id!==epoch)return;key=k;await gallery()
 }catch{alert('Check your passphrase and available storage.')}finally{btn.disabled=false}
}
async function gallery(){
 const id=epoch,all=await store('getAll');if(id!==epoch||!key)return;
 rows=all.filter(x=>x.id).sort((a,b)=>b.date.localeCompare(a.date));chosen=rows.slice(0,2);release();
 V.panel('Photo vault',`<div id="vault8"><button class="secondary" onclick="Vault.open()">Lock</button><label>Photo date<input id="date8" type="date" value="${localDay()}"></label><label>Add progress photo<input type="file" accept="image/*" onchange="Vault.add(this)"></label><p>Choose two dates to compare. Images are encrypted. Dates are stored locally in plain text.</p><div class="compare8">${[0,1].map(i=>`<div><select aria-label="Photo ${i+1}" onchange="Vault.choose(${i},this.value)"><option value="">Select</option>${rows.map((x,j)=>`<option value="${j}" ${j===i?'selected':''}>${esc(x.date)} · ${j+1}</option>`).join('')}</select><img id="photo${i}" hidden alt="Progress photo"><button class="ghost" onclick="Vault.remove(${i})">Delete</button></div>`).join('')}</div><button class="secondary full" onclick="Vault.backup()">Export encrypted vault</button><label>Import encrypted photos<input type="file" accept=".json" onchange="Vault.restore(this)"></label></div>`);
 await Promise.all(chosen.map((x,i)=>choose(i,i)))
}
async function choose(i,j){
 const img=$('photo'+i),row=j===''?null:rows[j];img.hidden=true;chosen[i]=row;
 if(urls[i])URL.revokeObjectURL(urls[i]);if(!row)return;
 const raw=await unseal(key,row);if(!key||chosen[i]!==row)return;
 img.src=urls[i]=URL.createObjectURL(new Blob([raw],{type:'image/jpeg'}));img.hidden=false
}
async function add(input){
 const file=input.files[0],date=$('date8').value,id=epoch;if(!file||!date)return;input.disabled=true;
 try{
 const im=await createImageBitmap(file),scale=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*scale;c.height=im.height*scale;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));if(id!==epoch)return;
 const row={id:crypto.randomUUID(),date,...await seal(key,await blob.arrayBuffer())};if(id!==epoch)return;
 await store('add',row,row.id);await gallery()
 }catch{alert('Photo could not be added. Check image format and storage.')}finally{input.disabled=false}
}
async function remove(i){const r=chosen[i];if(r&&confirm('Permanently delete this photo?')){await store('delete',r.id);await gallery()}}
async function backup(){
 const blob=new Blob([JSON.stringify({meta:await store('get','meta'),rows})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Osu-vault.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
async function restore(input){
 const id=epoch,f=input.files[0];if(!f)return;
 try{const {meta,rows:incoming}=JSON.parse(await f.text()),pass=prompt('Original vault passphrase');if(!pass)return;
 const old=await derive(pass,meta.salt);await unseal(old,meta);
 for(const row of incoming){
 if(id!==epoch)return;if(!/^\d{4}-\d\d-\d\d$/.test(row.date)||typeof row.id!=='string'||!row.id||row.id==='meta')throw Error();
 if(await store('get',row.id))continue;
 const r={date:row.date,id:row.id,...await seal(key,await unseal(old,row))};if(id!==epoch)return;await store('add',r,r.id)
 }await gallery()}catch{alert('Import interrupted. Check the passphrase, file and storage. Imported photos are retained.');if(key)await gallery()}
}
async function clear(){lock();if(window.indexedDB)await store('clear')}
document.getElementById('forge').addEventListener('close',lock);document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('vault8')){$('forge').close();lock()}});
return {open,unlock,choose,add,remove,backup,restore,clear}
})();
