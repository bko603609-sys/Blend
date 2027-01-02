(function(){
const el=(t,x)=>{const e=document.createElement(t);if(x)e.textContent=x;return e};
function form(card,m){
 const box=el('div');box.style.margin='10px 0';box.append(el('b','You and '+m.partner_name+' · '+new Date(m.met_at).toLocaleDateString()));
 const pick=name=>{const l=el('label',name),s=el('select');[['','Choose stars'],[5,'★★★★★'],[4,'★★★★'],[3,'★★★'],[2,'★★'],[1,'★']].forEach(([v,t])=>{const o=el('option',t);o.value=v;s.append(o)});box.append(l,s);return s};
 const c=pick('Chemistry'),v=pick('Vibe'),p=pick('Personality');
 const al=el('label'),again=el('input');again.type='checkbox';again.style.width='auto';al.append(again,' I would meet again');
 const note=el('textarea');note.maxLength=500;note.placeholder='Private note (optional)';
 const b=el('button','Save review');b.className='btn w';b.onclick=async()=>{if(!c.value||!v.value||!p.value)return toast('Choose all three star ratings');b.disabled=true;
  const {error}=await sb.rpc('submit_review',{p_linkup:m.linkup_id,p_chemistry:+c.value,p_vibe:+v.value,p_personality:+p.value,p_again:again.checked,p_note:note.value});
  if(error){b.disabled=false;return toast(error.message)}box.remove();toast('Review saved');if(!card.querySelector('select'))card.remove()};
 box.append(al,note,b);card.append(box)}
const oProf=vProfile;vProfile=function(){oProf.apply(this,arguments);
 sb.rpc('reviewable_meetups').then(({data})=>{const m=document.querySelector('#main');
  if(!data||!data.length||!m||!document.getElementById('mus-card')||document.getElementById('rev-card'))return;
  const card=el('div');card.id='rev-card';card.className='card';card.append(el('b','⭐ Rate your meetup'),el('p','Private. The other person cannot see your stars or note.'));
  data.forEach(x=>form(card,x));m.prepend(card)})};
})();
