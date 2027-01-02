(function(){
const call=async(f,a)=>{const {data,error}=await sb.rpc(f,a||{});if(error){toast(error.message);return null}return data===null?true:data};
const el=(t,x,f)=>{const e=document.createElement(t);if(x)e.textContent=x;if(f)e.onclick=f;return e};
const btn=(x,f)=>{const b=el('button',x,f);b.className='btn g sm';return b};
async function load(list){const d=await call('my_feed');if(!Array.isArray(d))return;list.textContent='';
 if(!d.length)list.append(el('p','No posts yet. Add friends to see theirs.'));
 d.forEach(p=>{const c=el('div');c.style.margin='10px 0';c.append(el('b',p.name+(p.story?' · 24h':'')),el('p',p.body));
  const act=a=>async()=>{if(await call('post_action',{p_id:p.id,act:a}))load(list)};
  c.append(btn((p.liked?'♥ ':'♡ ')+p.likes,act('like')),btn(p.mine?'Delete':'Report',act(p.mine?'delete':'report')));list.append(c)})}
const oD=vDiscover;vDiscover=function(){const r=oD.apply(this,arguments);const m=document.querySelector('#main');
 if(m&&!document.getElementById('feed')){const d=el('details');d.id='feed';d.className='card';
  const t=el('textarea'),s=el('input'),lab=el('label'),list=el('div');t.maxLength=500;t.placeholder='Share with friends';s.type='checkbox';s.style.width='auto';lab.append(s,' Disappears after 24 hours');
  d.append(el('summary','📰 Friends feed'),t,lab,btn('Post',async()=>{if(t.value.trim()&&await call('create_post',{p_body:t.value,p_story:s.checked})){t.value='';load(list)}}),list);
  d.ontoggle=()=>{if(d.open)load(list)};m.prepend(d)}return r};
})();
