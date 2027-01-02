(function(){
const oSheet=drawSheet;drawSheet=function(){oSheet.apply(this,arguments);const p=sheetP;if(!p)return;
 sb.rpc('gallery_of',{target:p.id}).then(async({data})=>{if(!data||!data.length)return;
  const urls=await Promise.all(data.map(x=>sb.storage.from('photos').createSignedUrl(x,3600)));
  const h=document.querySelector('#psheet h2');if(!h||sheetP!==p||document.getElementById('gal'))return;
  const g=document.createElement('div');g.id='gal';g.style.cssText='display:flex;gap:8px;overflow-x:auto;margin:8px 0';
  urls.forEach(r=>{if(!r.data)return;const i=document.createElement('img');i.src=r.data.signedUrl;i.alt='Photo';i.style.cssText='height:220px;border-radius:12px';g.append(i)});
  h.closest('.row').after(g)})};
const oProf=vProfile;vProfile=function(){oProf.apply(this,arguments);const m=document.querySelector('#main');if(!m||document.getElementById('gal-card'))return;
 const c=document.createElement('div');c.id='gal-card';c.className='card';const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.style.width='auto';i.disabled=true;
 l.append(i,' Show my other approved photos on my profile (up to 6, including earlier ones)');c.append(l);m.append(c);
 sb.rpc('set_gallery').then(({data,error})=>{if(!error){i.checked=!!data;i.disabled=false}});
 i.onchange=async()=>{const {error}=await sb.rpc('set_gallery',{v:i.checked});if(error){toast(error.message);i.checked=!i.checked}};
};
})();
