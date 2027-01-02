(function(){
const call=async(f,a)=>{const {data,error}=await sb.rpc(f,a||{});if(error){toast(error.message);return null}return data===null?true:data};
const btn=(t,f)=>{const b=document.createElement('button');b.className='btn g sm';b.textContent=t;b.onclick=f;return b};

const oSheet=drawSheet;drawSheet=function(){oSheet.apply(this,arguments);const p=sheetP;if(!p)return;
 Promise.all([call('my_friends'),call('attraction_state',{target:p.id})]).then(([fr,at])=>{
  const h=document.querySelector('#psheet h2');if(!h||sheetP!==p||document.getElementById('soc'))return;
  const box=document.createElement('div');box.id='soc';box.style.margin='8px 0';
  const f=Array.isArray(fr)&&fr.find(x=>x.id===p.id);
  const label=!f?'➕ Add friend':f.state==='friend'?'✓ Friends':f.state==='sent'?'Request sent':'Accept friend request';
  const b=btn(label,async()=>{if(await call('friend_action',{target:p.id,act:f?'accept':'add'})){b.textContent=f?'✓ Friends':'Request sent';b.disabled=true}});
  b.disabled=!!f&&f.state!=='incoming';box.append(b);
  if(at&&at.open){const d=document.createElement('div');d.innerHTML='<label>🔥 Attraction (only you see this)</label><input type="range" min="1" max="5" style="width:100%"><span class="mu"></span>';
   const r=d.querySelector('input'),s=d.querySelector('span');r.value=at.score||3;s.textContent=at.score?at.score+'/5':'Slide to rate';
   r.onchange=async()=>{if(await call('set_attraction',{target:p.id,score:+r.value}))s.textContent=r.value+'/5'};box.append(d)}
  h.closest('.row').after(box)})};

async function card(){
 const [fr,at]=await Promise.all([call('my_friends'),call('attraction_state')]);
 const m=document.querySelector('#main');if(!m||!document.getElementById('mus-card'))return;
 let c=document.getElementById('fr-card');if(!c){c=document.createElement('div');c.id='fr-card';c.className='card';m.append(c)}
 c.innerHTML='<b>👥 Friends</b>';
 (Array.isArray(fr)?fr:[]).forEach(x=>{const r=document.createElement('div');r.className='row sp';const n=document.createElement('span');n.textContent=x.name+(x.state==='sent'?' (sent)':'');r.append(n);
  const act=async a=>{if(await call('friend_action',{target:x.id,act:a}))card()};
  if(x.state==='incoming')r.append(btn('Accept',()=>act('accept')));
  r.append(btn(x.state==='friend'?'Remove':x.state==='sent'?'Cancel':'Decline',()=>act('remove')));c.append(r)});
 if(!Array.isArray(fr)||!fr.length)c.insertAdjacentHTML('beforeend','<p class="mu">Open a profile in Discover to add a friend.</p>');
 const l=document.createElement('label');l.innerHTML='<input type="checkbox"> Let people privately rate their attraction to me';
 const i=l.querySelector('input');i.checked=!!(at&&at.mine);i.onchange=()=>call('set_attraction_optin',{v:i.checked});c.append(l);
 c.append(btn('🔗 Share Blend',async()=>{const u='https://blend-ke.vercel.app';try{if(navigator.share)await navigator.share({title:'Blend',url:u});else{await navigator.clipboard.writeText(u);toast('Link copied')}}catch(e){}}));
}
const oProf=vProfile;vProfile=function(){oProf.apply(this,arguments);card()};
})();
