(function(){
const G=`After Dark Spark|What instantly makes you curious about someone?|Describe your ideal slow kiss.|Dare: send your boldest flirty line.
No Filter Confessions|Confess a crush habit of yours.|What do you secretly find attractive?|What did you think when we matched?
Desire or Dare|Desire: what do you want more of on a date?|Dare: describe me in three tempting words.|Desire or dare? Pick one and do it in words.
The Temptation Test|What draws you in first: voice, eyes or wit?|What would make you cancel other plans?|How tempted are you to meet, 1–10, and why?
Kiss, Tell or Pass|A kiss in the rain: kiss, tell or pass?|Tell your most memorable flirty moment.|Slow dancing somewhere private: yes or pass?
Turn Up the Heat|Give a playful compliment.|What kind of touch do you enjoy, when invited?|What would you whisper at the end of a great night?
Fantasy Unlocked|Describe a romantic escape you imagine.|Where would a perfect night for two happen?|What mood would you set?
Bedroom Chemistry|What helps you feel comfortable being intimate?|What is a firm boundary for you?|How do you like to be asked for consent?
Truth After Midnight|What do you think about late at night?|When do you feel most desirable?|What are you shy to ask for?
The Tease Challenge|Tease me about something kindly.|Give me half a secret.|Write a message that makes me wait for more.
Choose Your Temptation|Candlelit dinner or midnight drive?|Massage or slow dance?|Bold text or whispered compliment?
Never Have I Ever: After Dark|Never have I ever flirted with a stranger.|Never have I ever kissed on a first date.|Never have I ever sent a message I wanted to unsend.
Would You Rather: Unfiltered|Be teased or do the teasing?|Lights low or morning light?|Make the first move or be pursued?
Red Flag or Green Flag: Intimacy|Asks before kissing.|Sulks when told no.|Wants to talk about protection early.
Finish That Thought|I feel most attracted when…|The way to win me over is…|Tonight I would love…
The Attraction Scale|Rate our chat chemistry 1–10 and explain.|What would raise it by one point?|What about me scores highest?
Who Makes the First Move?|Who texts first after a date, and why?|Who leans in first?|Show your opening move.
Secret Desires|Share one desire you are comfortable sharing.|What have you wanted to try on a date?|What makes you feel wanted?
The Slow-Burn Challenge|Say one thing you noticed about me.|Say what you would like to know up close.|Describe the moment just before a first kiss.
Private Playlist Confessions|A song for flirting?|A song for slow dancing?|A song that says what you won't?
Couples' Compatibility Test|How often should we text?|Night in or night out?|What does loyalty mean to you?
The Boundary Challenge|Photos of each other: yes, maybe or no?|Public affection: yes, maybe or no?|Flirty voice notes: yes, maybe or no?
Compliment Me Like You Mean It|Compliment my personality.|Compliment my style.|Compliment how I make you feel.
Date Night: After Dark|Rooftop, beach or lounge?|What do we wear?|How does the night end, if we both want it to?
The Chemistry Roulette|What is your love language after dark?|What turns an evening magical?|What turns you off fast?
Two Secrets and a Desire|Your first secret.|Your second secret.|Now one desire.
The Mutual Fantasy Draft|Pick the place.|Add the mood.|Add how it begins.
How Well Do You Know My Desires?|Guess my ideal date.|Guess what compliment I love.|Guess my biggest turn-off.
The Unfiltered 20 Questions|What are you looking for, honestly?|What did dating teach you?|What should I ask you that nobody does?
Final Temptation|Do you want to meet? Yes, maybe or not yet.|What would you need first?|Your closing line.`.split('\n').map(x=>x.split('|'));
const call=async(f,a)=>{const {data,error}=await sb.rpc(f,a||{});if(error){toast(error.message);return null}return data===null?true:data};
const el=(t,x,f)=>{const e=document.createElement(t);if(x)e.textContent=x;if(f)e.onclick=f;return e};
const btn=(x,f,c)=>{const b=el('button',x,f);b.className='btn '+(c||'g sm');return b};
const card=()=>{const d=el('div');d.className='card';return d};
let box,timer,run=0,draft='';
function screen(title){run++;clearInterval(timer);if(!box){box=el('div');box.style.cssText='position:fixed;inset:0;z-index:90;overflow:auto;padding:16px 16px 80px;background:var(--bg,#0e0a14)';document.body.append(box)}
 box.textContent='';box.append(btn('✕ Close',close),el('h2',title));return box}
function close(){run++;clearInterval(timer);box&&box.remove();box=null}
async function home(only){const s=screen('🔥 Play · 18+'),n=run,d=await call('play_home');if(!d||n!==run)return;
 s.append(el('p','Either player can skip or end at any time. Share only what you want to.'),btn('Refresh',()=>home(only)));
 d.sessions.filter(x=>!only||x.match===only).forEach(x=>{const c=card();c.append(el('b',G[x.game][0]),el('p',(x.mine?'To ':'From ')+x.name));
  if(x.status==='pending'&&!x.mine){c.append(el('p','You are invited to play. Want to turn up the heat?'),
   btn('Accept',async()=>{if(await call('play_act',{sid:x.id,act:'accept'}))play(x.id)},'w'),btn('Decline',async()=>{if(await call('play_act',{sid:x.id,act:'decline'}))home(only)}))}
  else if(x.status==='pending')c.append(el('p','Waiting for a reply'),btn('Cancel',async()=>{if(await call('play_act',{sid:x.id,act:'end'}))home(only)}));
  else c.append(btn('Continue',()=>play(x.id),'w'));s.append(c)});
 const who=el('select');d.matches.filter(m=>!only||m.id===only).forEach(m=>{const o=el('option',m.name);o.value=m.id;who.append(o)});
 if(!who.options.length){s.append(el('p','Match with someone to send a play request.'));return}
 s.append(el('h3','Play with me'),who);
 G.forEach((g,i)=>{const c=card();c.append(el('b',g[0]),btn('Send request',async()=>{if(await call('play_invite',{mid:who.value,g:i})){toast('Request sent');home(only)}}));s.append(c)})}
async function play(id){const s=screen('Play'),n=run,body=el('div');s.append(btn('‹ All games',()=>home()),body);let last='';draft='';
 const draw=async()=>{const d=await call('play_state',{sid:id});if(!d||n!==run)return;const key=JSON.stringify(d);if(key===last)return;last=key;body.textContent='';
  if(d.status!=='active'){body.append(el('p',d.status==='ended'?'Game over. Thanks for playing.':'This request is '+d.status+'.'));return}
  const g=G[d.game];body.append(el('h3',g[0]),el('p','Card '+(d.round+1)+' of 3'),el('b',g[d.round+1]));
  const act=(a,t)=>async()=>{if(await call('play_act',{sid:id,act:a,p_round:d.round,p_body:t?t():null})){draft='';last='';draw()}};
  if(!d.answered){const i=el('textarea');i.maxLength=300;i.value=draft;i.oninput=()=>draft=i.value;i.placeholder='Your answer';
   body.append(i,btn('Send answer',()=>i.value.trim()?act('answer',()=>i.value)():toast('Write an answer or skip'),'w'),btn('Skip',act('answer')))}
  else if(!d.both)body.append(el('p','Waiting for them. Answers show together.'));
  else body.append(el('p','You: '+(d.my||'Skipped')),el('p','Them: '+(d.their||'Skipped')),btn(d.round<2?'Next card':'Finish',act('next'),'w'));
  body.append(btn('End game',act('end')))};
 await draw();if(n===run)timer=setInterval(()=>{if(!document.hidden)draw()},4000)}
const fab=btn('🔥 Play',()=>home(),'w');fab.style.cssText='position:fixed;left:12px;bottom:90px;z-index:50;width:auto';document.body.append(fab);
const oChat=chatView;chatView=function(){oChat.apply(this,arguments);const h=document.querySelector('#app header');
 if(h&&chatM&&!document.getElementById('play-dm')){const id=chatM.match_id,b=btn('🔥 Play with me',()=>home(id));b.id='play-dm';h.after(b)}};
})();
