/* Playlist link and "song I'm on" status. Loaded by config.js on the app page only. */
(function(){
  const ok=u=>/^https:\/\/open\.spotify\.com\/(playlist|track|album|artist)\/[A-Za-z0-9]+$/.test(u||'');
  const get=async id=>{const {data,error}=await sb.rpc('music_of',{target:id});return error?null:data};
  const view=d=>{if(!d||(!d.song&&!ok(d.url)))return '';
    return (d.song?`<span>🎧 ${esc(d.song)}</span> `:'')+(ok(d.url)?`<a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">Open on Spotify</a>`:'')};
  const box=(id,html)=>`<div id="${id}" class="mu" style="font-size:.82rem;padding:6px 14px">${html}</div>`;

  async function chatBar(){
    if(tab!=='chat'||!chatM)return;
    const mid=chatM.match_id,d=await get(chatM.partner_id);
    if(tab!=='chat'||!chatM||chatM.match_id!==mid)return;
    const old=document.getElementById('mus-chat');if(old)old.remove();
    const head=document.querySelector('#app header'),h=view(d);
    if(head&&h)head.insertAdjacentHTML('afterend',box('mus-chat',h));
  }
  const oChat=chatView;chatView=function(){oChat.apply(this,arguments);chatBar()};
  setInterval(()=>{if(!document.hidden)chatBar()},60000);

  const oSheet=drawSheet;drawSheet=function(){oSheet.apply(this,arguments);const p=sheetP;if(!p)return;
    get(p.id).then(d=>{const s=document.querySelector('#psheet h2'),h=view(d);
      if(s&&h&&sheetP===p&&!document.getElementById('mus-sheet'))s.closest('.row').insertAdjacentHTML('afterend',box('mus-sheet',h))})};

  const oProf=vProfile;vProfile=function(){oProf.apply(this,arguments);
    const m=document.querySelector('#main');if(!m||document.getElementById('mus-card'))return;
    m.insertAdjacentHTML('beforeend','<div class="card" id="mus-card"><b>🎵 My music</b><label>Spotify playlist or song link</label><input id="mus-url" maxlength="200" placeholder="https://open.spotify.com/playlist/..."><label>Song I\'m on (shows for 3 hours)</label><input id="mus-song" maxlength="80" placeholder="Title and artist"><button class="btn w" id="mus-save" disabled>Save</button></div>');
    const url=document.getElementById('mus-url'),song=document.getElementById('mus-song'),btn=document.getElementById('mus-save');
    get(user.id).then(d=>{if(d){url.value=d.url||'';song.value=d.song||''}btn.disabled=false});
    btn.onclick=async()=>{btn.disabled=true;const {error}=await sb.rpc('set_my_music',{p_url:url.value,p_song:song.value});btn.disabled=false;toast(error?error.message:'Music saved')};
  };
})();
