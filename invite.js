(function(){
function qrLib(){return window.qrcode?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';s.onload=ok;s.onerror=no;document.head.append(s)})}
const claim=setInterval(async()=>{let c;try{c=localStorage.getItem('blend_ref')}catch(e){}if(!c)return clearInterval(claim);if(!user)return;
 const {data}=await sb.rpc('my_invite');if(!data)return;
 const {error}=await sb.rpc('claim_invite',{p_code:c});if(!error){localStorage.removeItem('blend_ref');clearInterval(claim)}},10000);
const oProf=vProfile;vProfile=function(){oProf.apply(this,arguments);const m=document.querySelector('#main');if(!m||document.getElementById('inv-card'))return;
 const card=document.createElement('div');card.id='inv-card';card.className='card';card.innerHTML='<b>💌 Invite friends</b><p class="mu">Loading…</p>';m.append(card);
 sb.rpc('my_invite').then(({data})=>{const info=card.querySelector('p');if(!data){info.textContent='Could not load your invite link.';return}
  const url='https://blend-ke.vercel.app/live.html?ref='+data.code;info.textContent='Joined with your link: '+data.joined;
  const btn=(t,f)=>{const b=document.createElement('button');b.className='btn g sm';b.textContent=t;b.onclick=f;card.append(b)};
  btn('Share my link',async()=>{try{if(navigator.share)await navigator.share({title:'Join me on Blend',url});else{await navigator.clipboard.writeText(url);toast('Link copied')}}catch(e){}});
  btn('Show QR code',async function(){this.disabled=true;try{await qrLib();const q=qrcode(0,'M');q.addData(url);q.make();const i=document.createElement('img');i.src=q.createDataURL(6,12);i.alt='QR code for your invite link';i.style.cssText='display:block;margin:10px auto;max-width:100%';card.append(i)}catch(e){this.disabled=false;toast('Could not make the QR code')}});
 })};
})();
