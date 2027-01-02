(function(){
const call=async(f,a)=>{const {data,error}=await sb.rpc(f,a||{});if(error){toast(error.message);return null}return data===null?true:data};
const oG=v4GameHTML;v4GameHTML=function(g){return `<div data-g="${esc(g.id)}">${oG(g)}</div>`};
const drafts={};
async function notes(el){const id=el.dataset.g,n=await call('game_notes_for',{p_game:id});if(!n||!el.isConnected)return;
 let b=el.querySelector('.gn');if(!b){b=document.createElement('div');b.className='gn';el.append(b)}
 if(b.contains(document.activeElement))return;b.textContent='';
 const line=t=>{const p=document.createElement('p');p.textContent=t;b.append(p)};
 if(n.mine){line('You: '+n.mine);line(n.theirs?'Them: '+n.theirs:'Waiting for their written answer.');return}
 const i=document.createElement('input'),s=document.createElement('button');i.maxLength=300;i.placeholder='Write your answer';i.value=drafts[id]||'';i.oninput=()=>drafts[id]=i.value;
 s.className='btn g sm';s.textContent='Send answer';s.onclick=async()=>{if(i.value.trim()&&await call('set_game_note',{p_game:id,p_body:i.value})){i.blur();delete drafts[id];notes(el)}};b.append(i,s)}
new MutationObserver(()=>document.querySelectorAll('[data-g]:not([data-n])').forEach(el=>{el.dataset.n=1;notes(el)})).observe(document.body,{childList:true,subtree:true});

const text={turn:n=>n+' is waiting: your turn in Blend for Two',waiting:n=>'Game sent. Waiting for '+n,done:n=>'Answers are in with '+n};
const seen=new Set();
async function alerts(){if(document.hidden||!user)return;const {data}=await sb.rpc('game_alerts');
 (data||[]).forEach(a=>{const k=user.id+a.id+a.state;if(seen.has(k))return;seen.add(k);
  try{if(localStorage.getItem('ga'+k))return;localStorage.setItem('ga'+k,1)}catch(e){}
  toast(text[a.state](a.name))});
 document.querySelectorAll('[data-g]').forEach(notes)}
setTimeout(alerts,4000);setInterval(alerts,20000);

const oD=vDiscover;vDiscover=function(){const r=oD.apply(this,arguments);const m=document.querySelector('#main');
 if(m&&!document.getElementById('find')){const c=document.createElement('div');c.id='find';c.className='card';c.innerHTML='<input placeholder="🔍 Find by name or interest" maxlength="40"><div></div>';
  const i=c.querySelector('input'),out=c.lastChild;let t;
  i.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{const q=i.value,res=q.trim().length>1?await call('find_people',{q}):[];if(q!==i.value||!Array.isArray(res))return;out.textContent='';
   res.forEach(p=>{const row=document.createElement('div');row.className='row sp';const n=document.createElement('span');n.textContent=p.name+', '+p.age;const b=document.createElement('button');b.className='btn g sm';b.textContent='Add friend';b.onclick=async()=>{if(await call('friend_action',{target:p.id,act:'add'})){b.textContent='Sent';b.disabled=true}};row.append(n,b);out.append(row)});
   if(q.trim().length>1&&!res.length)out.textContent='No one found.'},300)};
  m.prepend(c)}return r};
})();
