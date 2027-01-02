(async function(){
const $=id=>document.getElementById(id),say=t=>$('msg').textContent=t;
const sb=supabase.createClient(BLEND_CONFIG.url,BLEND_CONFIG.key);
const {data:{session}}=await sb.auth.getSession();if(!session)return say('Sign in on Blend first, then come back.');
const map=L.map('map').setView([0,25],2);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:11,attribution:'© OpenStreetMap contributors',referrerPolicy:'origin'}).addTo(map);
const layer=L.layerGroup().addTo(map);let run=0;
async function load(){const n=++run;say('Loading…');
 const {data,error}=await sb.rpc('map_people',{max_km:+$('km').value||null});if(n!==run)return;
 if(error||!data)return say(error?error.message:'Open Blend and sign in again.');
 $('on').checked=data.on;layer.clearLayers();$('list').textContent='';say(data.people.length?'':'No one fits these settings.');
 for(const [k,p] of data.people.entries()){
  let url='';if(p.photo){const r=await sb.storage.from('photos').createSignedUrl(p.photo,3600);url=r.data?r.data.signedUrl:''}
  if(n!==run)return;
  const img=()=>{const i=document.createElement('img');i.className='av';i.alt='';if(url)i.src=url;return i};
  const text=p.name+', '+p.age+(p.km!=null?' · within '+Math.max(p.km,10)+' km':'');
  const add=()=>{const b=document.createElement('button');b.textContent='Add friend';b.onclick=async()=>{const {error}=await sb.rpc('friend_action',{target:p.id,act:'add'});b.textContent=error?error.message:'Sent';b.disabled=true};return b};
  const row=document.createElement('div'),s=document.createElement('span');s.textContent=text;row.append(img(),s,add());$('list').append(row);
  if(p.lat!=null&&p.lng!=null){const pop=document.createElement('div'),t=document.createElement('p');t.textContent=text;pop.append(t,add());
   L.marker([+p.lat+(k%5)*.02,+p.lng+(k%7)*.02],{icon:L.divIcon({html:img(),className:'',iconSize:[44,44]})}).bindPopup(pop).addTo(layer)}
 }}
$('km').onchange=load;
$('on').onchange=async()=>{const {error}=await sb.rpc('set_map',{v:$('on').checked});if(error)say(error.message)};
$('loc').onclick=()=>navigator.geolocation.getCurrentPosition(async g=>{const {error}=await sb.from('profiles').update({lat:+g.coords.latitude.toFixed(2),lng:+g.coords.longitude.toFixed(2)}).eq('id',session.user.id);if(error)say(error.message);else load()},()=>say('Location permission was not given.'));
load();
})();
