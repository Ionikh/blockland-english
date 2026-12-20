{
/* ================= Блокленд: английский — game engine =================
   Data: w1..w7.js (words), phonics.js, tr.js (reading hints), i18n.js (interface text), core.js (letters, worlds, heroes, monsters). */

/* ---------- Storage, language and profiles ---------- */
var KEY='blockland_en_v1', DB={profiles:[], cur:null, ui:'ru'};
try{ var raw=localStorage.getItem(KEY); if(raw) DB=JSON.parse(raw)||DB; }catch(e){}
if(!DB.profiles) DB.profiles=[];
if(['ru','he'].indexOf(DB.ui)<0) DB.ui='ru';
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(DB)); }catch(e){} }
function LG(){ return DB.ui; }
function LI(){ return {ru:0,he:1,en:2}[DB.ui]; }
function T(k){ var v=STR[k]; if(!v) return k; var s=v[LI()]; for(var i=1;i<arguments.length;i++) s=String(s).split('{'+(i-1)+'}').join(arguments[i]); return s; }
var FLAGS={ru:{icon:'🇷🇺',label:'Русский'}, he:{icon:'🇮🇱',label:'עברית'}};
var ORDER=['ru','he'];
function applyDir(){ var r=document.documentElement; r.lang=DB.ui; r.dir= DB.ui==='he'?'rtl':'ltr'; document.title = DB.ui==='en'?'Blockland: English':(DB.ui==='he'?'בלוקלנד: אנגלית':'Блокленд: английский'); }
function P(){ return DB.profiles.filter(function(p){return p.id===DB.cur;})[0] || null; }
function newProfile(o){
  return {id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), name:o.name||'Player', skin:o.skin||'zip', mode:o.mode||'new', slow:!!o.slow,
    coins:20, xp:0, stars:{}, w:{}, owned:[o.skin||'zip'], best:0, streak:0, lastDay:'', created:Date.now()};
}
function worldName(i){ var w=WORLDS[i]; return LG()==='he'?WORLD_HE[i]:(LG()==='en'?w.en:w.name); }
function crName(i,k){ return LG()==='he'?CR_HE[i][k]:(LG()==='en'?CR_EN[i][k]:WORLDS[i].cr[k]); }
function skinName(id){ return (SKIN_NAMES[id]||['?','?','?'])[LI()]; }

/* ---------- Data access ---------- */
var ITEMS = {};
function topicItems(tid){
  if (tid.indexOf('abc')===0){
    var u = LETTER_UNITS.filter(function(x){return x[0]===tid;})[0];
    return LETTERS.slice(u[3],u[4]).map(function(L){ return {key:'L_'+L[0], letter:true, L:L, pic:L[5], en:L[0], ru:L[2], he:L[0]}; });
  }
  if (/^ph\d/.test(tid)){
    var pu = PHONICS.filter(function(x){return x[0]===tid;})[0];
    if (pu._items) return pu._items;
    pu._items = pu[3].trim().split('\n').map(function(line){ var a=line.split('|');
      var ex=a[3].split(',').map(function(e){ var k=e.indexOf(':'); return {w:e.slice(0,k).trim(), pic:e.slice(k+1).trim()}; });
      return {ph:true, key:'PH_'+a[0].trim(), sp:a[0].trim(), en:a[0].trim(), ru:a[1].trim(), he:a[2].trim(), ex:ex, pic:ex[0].pic, unit:tid}; });
    return pu._items;
  }
  var t = WORDS[tid]; if(!t) return [];
  if (t._items) return t._items;
  t._items = t[3].trim().split('\n').map(function(line){
    var a=line.split('|'); var it={pic:a[0].trim(), en:a[1].trim(), ru:a[2].trim(), he:a[3].trim(), tid:tid};
    it.key = it.en+'|'+it.ru; it.phrase = tid.indexOf('p_')===0; ITEMS[it.key]=it; return it;
  });
  return t._items;
}
function topicTitle(tid){
  if (tid.indexOf('abc')===0){ var u=LETTER_UNITS.filter(function(x){return x[0]===tid;})[0]; return tid==='abc6' ? UNIT_SUB.abc6[2].replace(/\?$/,'') : u[1]; }
  if (/^ph\d/.test(tid)) return PHONICS.filter(function(x){return x[0]===tid;})[0][1];
  return WORDS[tid][0];
}
function topicSub(tid){
  if (UNIT_SUB[tid]) return LG()==='en' && tid==='abc6' ? '' : UNIT_SUB[tid][LI()];
  if (LG()==='he') return TOPIC_HE[tid]||'';
  if (LG()==='ru') return WORDS[tid][1];
  return '';
}
function topicNote(tid){ if(LG()!=='ru') return ''; if(WORDS[tid]) return WORDS[tid][2]; return ''; }
WORLDS.forEach(function(w){ w.topics.forEach(topicItems); });
function worldOf(tid){ for(var i=0;i<WORLDS.length;i++) if(WORLDS[i].topics.indexOf(tid)>=0) return i; return 1; }
var ALL_WORDS = Object.keys(ITEMS).map(function(k){return ITEMS[k];});

function tr(it){ return LG()==='he' ? it.he : (LG()==='ru' ? it.ru : ''); }
function trHTML(it){ if(LG()==='en') return ''; return LG()==='he' ? '<span dir="rtl">'+esc(it.he)+'</span>' : esc(it.ru); }
function E(s){ return '<bdi dir="ltr">'+esc(s)+'</bdi>'; }
function tx(en){
  if(LG()==='en') return '';
  var he=LG()==='he', parts=String(en).replace(/\.\.\./g,' … ').match(/[A-Za-z']+|[^A-Za-z']+/g)||[], out=[], got=0;
  parts.forEach(function(w){ if(/^[A-Za-z']+$/.test(w)){ var k=w.toLowerCase().replace(/^'+|'+$/g,''), t=TRANS[k]; if(t){ out.push(t[he?1:0]); got++; } } else { var c=w.replace(/[^…,?!]/g,''); if(c) out.push(c); } });
  return got ? out.join(' ').replace(/ ([,?!])/g,'$1').replace(/\s+/g,' ').trim() : '';
}
function txHTML(en, cls){ var t=tx(en); if(!t) return ''; return '<span class="tx '+(cls||'')+'" dir="'+(LG()==='he'?'rtl':'ltr')+'">'+esc(t)+'</span>'; }
function letterName(L){ if(LG()==='en') return ''; if(LG()==='he') return '<span class="tx" dir="rtl">'+HE_LN[LETTERS.indexOf(L)]+'</span>'; return '<span class="tx">'+esc(L[2])+'</span>'; }
function letterHint(L){ var i=LETTERS.indexOf(L); if(LG()==='he') return '<span dir="rtl">'+esc(LETTER_HINT_HE[i])+'</span>'; if(LG()==='en') return E(T('asIn',L[4])); return esc(L[3]); }
function soundHint(it){ if(LG()==='he') return '<span dir="rtl">'+esc(it.he)+'</span>'; if(LG()==='en') return E(T('asIn', it.ex[0].w)); return esc(it.ru); }
function hearBtn(text){ return '<button class="hear" data-hearen="'+esc(text)+'" aria-label="'+esc(T('listen'))+'">🔊</button>'; }
function hlWord(w, sp){
  var lw=w.toLowerCase(), i, j, r;
  if(sp.indexOf('_')>0){ i=lw.indexOf(sp[0]); j=lw.lastIndexOf('e'); r = (i>=0&&j>i) ? esc(w.slice(0,i))+'<mark>'+esc(w[i])+'</mark>'+esc(w.slice(i+1,j))+'<mark>'+esc(w[j])+'</mark>'+esc(w.slice(j+1)) : esc(w); }
  else { i=lw.indexOf(sp); r = i<0 ? esc(w) : esc(w.slice(0,i))+'<mark>'+esc(w.slice(i,i+sp.length))+'</mark>'+esc(w.slice(i+sp.length)); }
  return '<bdi dir="ltr">'+r+'</bdi>';
}
function spShow(sp){ return sp.replace('_','·'); }

function level(p){ return Math.floor(Math.sqrt((p.xp||0)/40))+1; }
function today(){ var d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function yesterday(){ var d=new Date(Date.now()-864e5); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function topicStars(tid){ var p=P(); return (p&&p.stars[tid])||0; }
function worldDone(wi){ return WORLDS[wi].topics.filter(function(t){return topicStars(t)>0;}).length; }
function worldOpen(wi){ var p=P(); if(!p) return false; if(p.mode==='open' || wi<=1) return true; var prev=WORLDS[wi-1]; return worldDone(wi-1) >= Math.ceil(prev.topics.length*0.6); }
function topicOpen(wi,ti){ var p=P(); if(p.mode==='open' || wi===0) return true; if(!worldOpen(wi)) return false; if(ti===0) return true; return topicStars(WORLDS[wi].topics[ti-1])>0 || topicStars(WORLDS[wi].topics[ti])>0; }
function creatureStage(wi){ var w=WORLDS[wi], n=worldDone(wi), all=w.topics.length; if(n>=all) return 2; if(n>=Math.ceil(all*0.6)) return 1; if(n>=1) return 0; return -1; }
function strength(it){ var s=P().w[it.key]; return s? s.s : -1; }
function mark(it, ok){ var p=P(); var s=p.w[it.key]||{s:0,t:0,n:0}; s.n++; s.s = ok? Math.min(5,s.s+1) : Math.max(0,s.s-2); s.t=Date.now(); p.w[it.key]=s; }
function knownCount(){ var p=P(), n=0; for(var k in p.w) if(p.w[k].s>=3 && ITEMS[k]) n++; return n; }
function seenCount(){ var p=P(), n=0; for(var k in p.w) if(ITEMS[k]) n++; return n; }

/* ---------- Helpers ---------- */
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t;} return a; }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function picHTML(pic, cls){ if(!pic||pic==='-') return ''; if(pic.indexOf('c:')===0) return '<span class="sw '+(cls||'')+'" style="background:'+esc(pic.slice(2))+'"></span>'; return '<span class="emo">'+esc(pic)+'</span>'; }
function hasPic(it){ return it.pic && it.pic!=='-'; }
var app=document.getElementById('app');
var toastT; function toast(m){ var t=document.getElementById('toast'); t.textContent=m; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(function(){t.classList.remove('on');},2600); }
function starsHTML(n){ var s=''; for(var i=0;i<3;i++) s+= i<n ? '★' : '<span class="off">★</span>'; return '<span class="stars" aria-label="'+esc(T('starsA',n))+'">'+s+'</span>'; }
function backIcon(){ return LG()==='he' ? '➡️' : '⬅️'; }
function flagBtn(){ var f=FLAGS[LG()]; return '<button class="ib flag" data-flag="1" aria-label="'+esc(T('switchLang'))+': '+f.label+'" title="'+f.label+'"><span class="emo">'+f.icon+'</span></button>'; }

/* ---------- Speech ---------- */
var VOICE=null, TTS=null, DICT=null;
function pickVoice(){ try{ var vs=speechSynthesis.getVoices()||[]; var en=vs.filter(function(v){return /^en[-_]/i.test(v.lang)||v.lang==='en';});
  VOICE = en.filter(function(v){return /en[-_]US/i.test(v.lang)&&/Samantha|Google|Natural|Aria|Jenny/i.test(v.name);})[0] || en.filter(function(v){return /en[-_](US|GB)/i.test(v.lang);})[0] || en[0] || null; }catch(e){} }
if (window.speechSynthesis){ pickVoice(); try{ speechSynthesis.onvoiceschanged=pickVoice; }catch(e){} }
function say(text){
  var p=P(), rate = p&&p.slow ? 0.65 : 0.85;
  try{
    if (window.speechSynthesis && (VOICE || !TTS)){
      speechSynthesis.cancel();
      var u=new SpeechSynthesisUtterance(text); u.lang = VOICE? VOICE.lang : 'en-US'; if(VOICE) u.voice=VOICE; u.rate=rate; u.pitch=1.05;
      speechSynthesis.speak(u); return;
    }
    if (TTS){ TTS.speak(text,{language:'en',rate:Math.max(0.7,rate)}).catch(function(){}); }
  }catch(e){}
}
function sayItem(it){ if(it.ph){ say(it.ex.map(function(e){return e.w;}).join('. ')+'.'); return; } say(it.letter ? (it.L[1]+'. '+it.L[0]+' is for '+it.L[4]+'.') : it.en.replace(/\.\.\./g,'')); }
var LISTEN=null;
if (window.claude && window.claude.use){
  try{ window.claude.use('tts').then(function(t){ TTS=t; }).catch(function(){}); }catch(e){}
  try{ window.claude.use('dictation').then(function(d){ DICT=d; if(d){ d.onPartial(function(x){ if(LISTEN) LISTEN.partial(x.text); }); d.onFinal(function(x){ if(LISTEN) LISTEN.final(x.text); }); d.onState(function(x){ if(LISTEN && x.state==='idle') LISTEN.idle(); }); } }).catch(function(){}); }catch(e){}
}
function norm(s){ return String(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim(); }
function similar(a,b){ a=norm(a); b=norm(b); if(!a||!b) return 0; if(a.indexOf(b)>=0) return 1;
  var m=a.length,n=b.length,d=[]; for(var i=0;i<=m;i++){d[i]=[i];} for(var j=0;j<=n;j++) d[0][j]=j;
  for(i=1;i<=m;i++) for(j=1;j<=n;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return 1 - d[m][n]/Math.max(m,n); }
function listenFor(target, btn, out, cb){
  if(!DICT){ cb('off'); return; }
  var heard='', done=false;
  function finish(){ if(done) return; done=true; LISTEN=null; btn.classList.remove('on'); cb(similar(heard,target)>=0.6?'ok':'no', heard); }
  LISTEN={partial:function(t){ out.textContent=T('hearing',t); heard=t; }, final:function(t){ heard=t; out.textContent=T('hearing',t); if(similar(t,target)>=0.6){ DICT.stop().catch(function(){}); finish(); } }, idle:finish};
  btn.classList.add('on'); out.textContent=T('speak');
  try{ speechSynthesis && speechSynthesis.cancel(); }catch(e){}
  DICT.start().catch(function(e){ LISTEN=null; btn.classList.remove('on'); out.textContent=''; if(e&&e.code==='not_granted'){ DICT=null; } cb('off'); });
  setTimeout(function(){ if(!done){ DICT.stop().catch(function(){}); finish(); } }, 7000);
}

/* ---------- Router ---------- */
var VIEW={name:'profiles'}, LESSON=null;
function go(name, arg){ VIEW={name:name, arg:arg}; render(); window.scrollTo(0,0); }
function render(){
  applyDir();
  try{ speechSynthesis && speechSynthesis.cancel(); }catch(e){}
  if(!P() && VIEW.name!=='profile-edit') VIEW={name:'profiles'};
  var f={profiles:vProfiles,'profile-edit':vProfileEdit,home:vHome,world:vWorld,learn:vLearn,quiz:vQuiz,result:vResult,dash:vDash,collection:vCollection,shop:vShop,dict:vDict}[VIEW.name]||vHome;
  f(VIEW.arg);
}
function topBar(back, backArg){
  var p=P();
  return '<div class="bar">'+(back?'<button class="ib" data-go="'+back+'"'+(backArg!==undefined?' data-arg="'+backArg+'"':'')+' aria-label="'+esc(T('back'))+'">'+backIcon()+'</button>':'')+
    '<button class="who" data-go="profiles" aria-label="'+esc(T('changePl'))+'"><span class="hero" style="width:30px;height:42px;display:block">'+heroSVG(p.skin)+'</span><b>'+esc(p.name)+'</b></button>'+
    '<div class="pills"><span class="pill" title="'+esc(T('lvl'))+'">⭐ '+level(p)+'</span><span class="pill">🪙 '+p.coins+'</span>'+flagBtn()+'</div></div>';
}

/* ---------- Profiles ---------- */
function vProfiles(){
  var h='<div class="bar"><span style="flex:1"></span>'+flagBtn()+'</div>';
  h+='<div class="band" style="--wc:#5bbf3a"><div class="band-in"><div class="heroBig bob">'+heroSVG('zip')+'</div><div class="txt"><h1 class="mono">'+T('brand')+'</h1><p>'+T('tagline')+'</p></div></div><div class="blocks"></div></div>';
  h+='<h2>'+T('whoPlays')+'</h2><div class="prof">';
  DB.profiles.forEach(function(p){
    h+='<button class="pc" data-pick="'+p.id+'"><div class="hero">'+heroSVG(p.skin)+'</div><b>'+esc(p.name)+'</b><span class="mut">'+T('lvl')+' '+level(p)+' · 🪙 '+p.coins+'</span></button>';
  });
  h+='<button class="pc" data-go="profile-edit"><div class="hero emo" style="display:grid;place-items:center;font-size:54px">➕</div><b>'+T('newPlayer')+'</b><span class="mut">'+T('createProf')+'</span></button></div>';
  if(DB.profiles.length) h+='<p class="mut" style="margin-top:16px">'+T('profNote')+'</p>';
  app.innerHTML='<main>'+h+'</main>';
}
var EDIT=null;
function vProfileEdit(id){
  var p = id ? DB.profiles.filter(function(x){return x.id===id;})[0] : null;
  if(!EDIT || EDIT.id!==(id||'new')) EDIT={id:id||'new', name:p?p.name:'', skin:p?p.skin:'zip', mode:p?p.mode:'new', slow:p?p.slow:false};
  var owned = p ? p.owned : ['zip','star'];
  var h='<div class="bar"><button class="ib" data-go="'+(P()?'home':'profiles')+'" aria-label="'+esc(T('back'))+'">'+backIcon()+'</button><b style="font-size:20px;flex:1">'+(p?T('settings'):T('newPlayer'))+'</b>'+flagBtn()+'</div><div class="form">';
  h+='<label>'+T('name')+'<input type="text" id="pname" maxlength="16" value="'+esc(EDIT.name)+'" placeholder="'+esc(T('namePh'))+'" autocomplete="off"></label>';
  h+='<div style="font-weight:600">'+T('hero')+'</div><div class="skins">';
  SKINS.forEach(function(s){ if(owned.indexOf(s.id)<0 && s.cost>0) return; h+='<button data-skin="'+s.id+'" class="'+(EDIT.skin===s.id?'on':'')+'" aria-label="'+esc(skinName(s.id))+'"><div class="hero">'+heroSVG(s.id)+'</div></button>'; });
  h+='</div><p class="mut" style="margin:0">'+T('heroNote')+'</p>';
  h+='<div style="font-weight:600;margin-top:14px">'+T('howStart')+'</div><div class="seg"><button data-mode="new" class="'+(EDIT.mode==='new'?'on':'')+'">'+T('fromStart')+'<br><small class="mut">'+T('fromStartS')+'</small></button><button data-mode="open" class="'+(EDIT.mode==='open'?'on':'')+'">'+T('knowEn')+'<br><small class="mut">'+T('knowEnS')+'</small></button></div>';
  h+='<div style="font-weight:600;margin-top:14px">'+T('voice')+'</div><div class="seg"><button data-slow="0" class="'+(!EDIT.slow?'on':'')+'">'+T('normal')+'</button><button data-slow="1" class="'+(EDIT.slow?'on':'')+'">'+T('slow')+'</button></div>';
  h+='<p class="mut">'+T('langNote')+'</p>';
  h+='<div class="row" style="margin-top:18px"><button class="big g" id="psave">'+(p?T('save'):T('startGame'))+'</button>'+(p?'<button class="ghost danger" id="pdel">'+T('del')+'</button>':'')+'</div></div>';
  app.innerHTML='<main>'+h+'</main>';
  document.getElementById('pname').addEventListener('input',function(e){EDIT.name=e.target.value;});
}

/* ---------- Home ---------- */
function act(id,e,t,s){ return '<button class="act" data-act="'+id+'"><span class="emo">'+e+'</span><span><b>'+T(t)+'</b><small>'+T(s)+'</small></span></button>'; }
function currentWorld(){ for(var i=1;i<WORLDS.length;i++){ if(worldOpen(i) && worldDone(i)<WORLDS[i].topics.length) return i; } return 1; }
function nextTopic(){
  for(var i=1;i<WORLDS.length;i++){ if(!worldOpen(i)) continue; var w=WORLDS[i]; for(var t=0;t<w.topics.length;t++){ if(topicStars(w.topics[t])===0 && topicOpen(i,t)) return w.topics[t]; } }
  return null;
}
function vHome(){
  var p=P(), wi=currentWorld(), w=WORLDS[wi];
  var dk=w.id==='w11'?' style="color:#fff"':'';
  var h=topBar();
  h+='<div class="band" style="--wc:'+w.c+';--sky:'+w.sky+'"><div class="band-in"><div class="heroBig bob">'+heroSVG(p.skin)+'</div><div class="txt"><h1'+dk+'>'+T('hi',esc(p.name))+'</h1><p'+dk+'>'+T('knowWords','<b>'+knownCount()+'</b>',ALL_WORDS.length,esc(worldName(wi)))+'</p><div class="row" style="margin-top:12px"><button class="big" data-cont="1">'+T('play')+'</button></div></div></div><div class="blocks"></div></div>';
  h+='<div class="acts">'+act('dash','⚡','aDash','aDashS')+act('review','🔁','aReview','aReviewS')+act('collection','👾','aColl','aCollS')+act('shop','🛒','aShop','aShopS')+act('dict','📖','aDict','aDictS')+act('settings','⚙️','aSet','aSetS')+'</div>';
  var lw=WORLDS[0], lst=creatureStage(0);
  h+='<h2>'+T('lettersH')+'</h2><button class="wcard lcard" data-world="0"><span class="wtop" style="background:'+lw.sky+'"><span class="cr">'+creatureSVG(lw,Math.max(0,lst),lst<0)+'</span></span><span class="wbody"><b>'+T('lettersT')+'</b><span class="mut" style="display:block">'+T('lettersS')+'</span><span class="meter"><i style="width:'+Math.round(worldDone(0)/lw.topics.length*100)+'%"></i></span></span></button>';
  h+='<h2>'+T('worldsH')+'</h2><div class="worlds">';
  WORLDS.forEach(function(w,i){
    if(i===0) return;
    var open=worldOpen(i), done=worldDone(i), st=creatureStage(i);
    h+='<button class="wcard'+(open?'':' locked')+'" data-world="'+i+'"><div class="wtop" style="background:linear-gradient('+w.sky+' 0 60%,'+w.c+' 60%)"><span class="mut" style="color:#1d2333;font-weight:800">'+(open?'':'🔒')+'</span><span class="cr">'+creatureSVG(w,Math.max(0,st),st<0)+'</span></div><div class="wbody"><b>'+esc(worldName(i))+'</b><div class="mut">'+(LG()==='en'?'':E(w.en)+' · ')+T('of',done,w.topics.length)+'</div><div class="meter"><i style="width:'+Math.round(done/w.topics.length*100)+'%"></i></div></div></button>';
  });
  h+='</div>';
  if(!DICT) h+='<p class="mut" style="margin-top:18px">'+T('micNote')+'</p>';
  app.innerHTML='<main>'+h+'</main>';
}

/* ---------- World ---------- */
function vWorld(wi){
  wi = +wi || 0; var w=WORLDS[wi], st=creatureStage(wi), dk=wi===11?' style="color:#fff"':'';
  var h=topBar('home');
  var crTxt = st<0 ? T('egg') : T('yourMon','<b>'+esc(crName(wi,st))+'</b>')+' '+(st<2?T('grows'):T('grown'));
  h+='<div class="band" style="--wc:'+w.c+';--sky:'+w.sky+'"><div class="band-in"><div class="heroBig">'+creatureSVG(w,Math.max(0,st),st<0)+'</div><div class="txt"><h1'+dk+'>'+esc(worldName(wi))+'</h1><p'+dk+'>'+(LG()==='en'?'':E(w.en)+'. ')+crTxt+'</p></div></div><div class="blocks"></div></div>';
  if(!worldOpen(wi)) h+='<div class="note">'+T('wLocked',esc(worldName(wi-1)))+'</div>';
  h+='<ol class="path" style="--wc:'+w.c+'">';
  var curSet=false;
  w.topics.forEach(function(tid,ti){
    var items=topicItems(tid), s=topicStars(tid), open=topicOpen(wi,ti);
    var cur = open && s===0 && !curSet && wi>0; if(cur) curSet=true;
    if(tid==='abc1') h+='<li class="hd"><h2 style="margin:6px 0 0">'+T('hNames')+'</h2><p class="mut" style="margin:2px 0 0">'+T('hNamesS')+'</p></li>';
    if(tid==='ph1') h+='<li class="hd"><h2 style="margin:16px 0 0">'+T('hSounds')+'</h2><p class="mut" style="margin:2px 0 0">'+T('hSoundsS')+'</p></li>';
    var i0=items[0], ic = (i0.letter||i0.ph) ? '<b class="mono" style="font-size:20px;color:#fff">'+esc(spShow(i0.en))+'</b>' : (hasPic(i0) && i0.pic.indexOf('c:')!==0 ? '<span class="emo">'+esc(i0.pic)+'</span>' : '🎨');
    var cnt = tid.indexOf('p_')===0 ? T('nPhrases',items.length) : (tid.indexOf('abc')===0 ? T('nLetters',items.length) : (/^ph\d/.test(tid) ? T('nSounds',items.length) : T('nWords',items.length)));
    var sub=topicSub(tid);
    h+='<li class="node'+(cur?' cur':'')+(open?'':' locked')+'"><button data-topic="'+tid+'"><span class="blk">'+(open?ic:'🔒')+'</span><span class="nt"><b>'+E(topicTitle(tid))+'</b><small>'+(sub?esc(sub)+' · ':'')+cnt+'</small></span>'+starsHTML(s)+'</button></li>';
  });
  h+='</ol>';
  app.innerHTML='<main>'+h+'</main>';
}

/* ---------- Lesson: learn cards ---------- */
function startTopic(tid){
  var items=topicItems(tid);
  LESSON={tid:tid, items:items, i:0};
  var seen = items.every(function(it){ return strength(it)>=0; });
  if(seen) startQuiz(tid, items); else go('learn');
}
function vLearn(){
  var L=LESSON, it=L.items[L.i], note=topicNote(L.tid), sub=topicSub(L.tid);
  var h='<div class="lbar"><button class="ib" data-go="world" data-arg="'+worldOf(L.tid)+'" aria-label="'+esc(T('exit'))+'">✖</button><div class="prog"><i style="width:'+Math.round(L.i/L.items.length*100)+'%"></i></div><span class="mut">'+(L.i+1)+'/'+L.items.length+'</span>'+flagBtn()+'</div>';
  if(L.i===0) h+='<div class="note">📘 <b>'+E(topicTitle(L.tid))+'</b>'+(sub?' — '+esc(sub):'')+'. '+(note?esc(note)+' ':'')+T('learnNote')+'</div>';
  h+='<div class="card">';
  if(it.ph){
    h+='<div class="en mono" style="font-size:80px">'+E(spShow(it.sp))+'</div><div class="tr" style="color:inherit">'+T('sound')+' <b>'+soundHint(it)+'</b></div><div class="exs">'+it.ex.map(function(e){ return '<button class="exw" data-hearen="'+esc(e.w)+'">'+picHTML(e.pic)+'<span class="exen">'+hlWord(e.w,it.sp)+'</span>'+txHTML(e.w)+'</button>'; }).join('')+'</div><p class="mut" style="margin:8px 0 0">'+T('tapWord')+'</p>';
  } else if(it.letter){
    h+='<div class="en mono" style="font-size:96px">'+E(it.L[0]+' '+it.L[0].toLowerCase())+'</div><div class="tr">'+(LG()==='en'?'':T('letterN', LG()==='he'?HE_LN[LETTERS.indexOf(it.L)]:esc(it.L[2]))+' · ')+letterHint(it.L)+'</div><div class="pic" style="font-size:64px;min-height:80px">'+esc(it.L[5])+'</div><div class="en ph">'+E(it.L[4])+'</div>'+txHTML(it.L[4]);
  } else {
    h+='<div class="pic">'+picHTML(it.pic)+'</div><div class="en'+(it.phrase?' ph':'')+'">'+E(it.en)+'</div>'+txHTML(it.en,'big')+'<div class="tr">'+trHTML(it)+'</div>';
    if(!it.phrase && /^[A-Za-z]/.test(it.en)) h+='<div class="mut" style="margin-top:6px">'+T('firstL')+' <b class="mono">'+esc(it.en[0].toUpperCase())+'</b></div>';
  }
  h+='<div class="row" style="justify-content:center;margin-top:14px"><button class="say big2" data-say="1" aria-label="'+esc(T('listen'))+'">🔊</button><button class="say big2 mic" data-mic="1" aria-label="'+esc(T('qSay'))+'">🎤</button></div><div class="mut" id="heard" style="min-height:22px;margin-top:6px"></div></div>';
  h+='<div class="row" style="justify-content:space-between"><button class="big w" data-prev="1"'+(L.i===0?' disabled':'')+'>'+T('back')+'</button><button class="big g" data-next="1">'+(L.i===L.items.length-1?T('toQuiz'):T('next')+' '+(LG()==='he'?'⬅':'➡'))+'</button></div>';
  app.innerHTML='<main>'+h+'</main>';
  setTimeout(function(){ sayItem(it); }, 250);
}

/* ---------- Quiz ---------- */
function startQuiz(tid, items, opts){
  opts=opts||{};
  var p=P(), qs=[], pool=shuffle(items), n=Math.min(opts.n||10, Math.max(6, items.length));
  while(qs.length<n){ pool.forEach(function(it){ if(qs.length<n) qs.push(it); }); pool=shuffle(items); }
  var hard = p.mode==='open', micDone=false;
  var list = qs.map(function(it,i){
    var types;
    if(it.ph) types=['ph_pic','ph_pic','ph_hear','ph_spell'];
    else if(it.letter){
      if(tid==='abc5') types=['upper_lower','lower_upper'];
      else if(tid==='abc6') types=['first_letter_pic'];
      else types=['hear_letter','letter_word','upper_lower','first_letter_pic'];
    } else if(it.phrase) types=['listen_tr','tr_phrase','build'];
    else {
      types=['word_tr','tr_word','first'];
      if(hasPic(it) && items.filter(hasPic).length>=4) types.push('listen_pic','listen_pic');
      if(/^[a-z]{2,8}$/.test(it.en)) types.push('spell');
      if(hard && /^[a-z]{2,10}$/.test(it.en)) types.push('spell','listen_word');
    }
    var t=pick(types);
    if(!micDone && i===Math.floor(n/2) && !it.letter && !it.ph){ t='say'; micDone=true; }
    return {it:it, t:t};
  });
  LESSON={tid:tid, items:items, qs:list, i:0, mistakes:0, correct:0, review:!!opts.review};
  go('quiz');
}
// English mode shows no translations, so tasks that need one use pictures or sound instead.
function effType(q){
  var t=q.t, it=q.it; if(LG()!=='en') return t;
  if(t==='word_tr') return hasPic(it)&&it.pic.indexOf('c:')!==0 ? 'listen_pic' : 'listen_word';
  if(t==='tr_word') return hasPic(it) ? 'pic_word' : 'listen_word';
  if(t==='listen_tr' || t==='tr_phrase') return 'listen_phrase';
  return t;
}
function distractors(it, n, key){
  var base = it.letter ? LETTERS.map(function(L){return {letter:true,L:L,en:L[0],ru:L[2],he:L[0],pic:L[5],key:'L_'+L[0]};}) :
    shuffle(topicItems(it.tid)).concat(shuffle(ALL_WORDS.filter(function(x){return x.phrase===it.phrase;})).slice(0,40));
  var out=[], seen={}; seen[valOf(it,key)]=1;
  for(var i=0;i<base.length && out.length<n;i++){ var v=valOf(base[i],key); if(!v||seen[v]) continue; if(key==='pic' && !hasPic(base[i])) continue; seen[v]=1; out.push(base[i]); }
  return out;
}
function valOf(it,key){ if(key==='tr') return tr(it); if(key==='pic') return it.pic; return it[key]; }
function optEn(ans, label, sub, hear, style){ return '<div class="optw"><button class="opt" data-ans="'+esc(ans)+'"'+(style?' style="'+style+'"':'')+'>'+label+(sub||'')+'</button>'+(hear?hearBtn(hear):'')+'</div>'; }
function optList(arr, key){ return '<div class="opts">'+arr.map(function(x){ var v=valOf(x,key);
    if(key==='en') return optEn(v, E(v), txHTML(v), v);
    var lab = key==='pic'? picHTML(x.pic) : trHTML(x); return '<button class="opt" data-ans="'+esc(v)+'">'+lab+'</button>'; }).join('')+'</div>'; }
function letterOpts(arr){ return '<div class="opts">'+arr.map(function(ch){ var L=LETTERS.filter(function(z){return z[0]===ch;})[0]; return '<button class="opt letter" data-ans="'+ch+'">'+ch+(L?letterName(L):'')+'</button>'; }).join('')+'</div>'; }
function sayBtn(big, extra){ return '<button class="say'+(big?' big2':'')+'" data-say="1"'+(extra||'')+' aria-label="'+esc(T('listen'))+'">🔊</button>'; }
function vQuiz(){
  var L=LESSON; if(!L||!L.qs){ go('home'); return; }
  if(L.i>=L.qs.length){ finishLesson(); return; }
  var q=L.qs[L.i], it=q.it;
  var back = L.review ? '<button class="ib" data-go="home" aria-label="'+esc(T('exit'))+'">✖</button>' : '<button class="ib" data-go="world" data-arg="'+worldOf(L.tid)+'" aria-label="'+esc(T('exit'))+'">✖</button>';
  var h='<div class="lbar">'+back+'<div class="prog"><i style="width:'+Math.round(L.i/L.qs.length*100)+'%"></i></div><span class="pill">🪙 '+P().coins+'</span>'+flagBtn()+'</div>';
  h+='<div id="qz">'+questionHTML(q)+'</div><div class="fb" id="fb"></div>';
  app.innerHTML='<main>'+h+'</main>';
  q.locked=false;
  var t=q.et;
  if(t==='ph_hear'||t==='ph_spell') setTimeout(function(){ say(q.word); },300);
  else if(['listen_pic','listen_tr','listen_phrase','hear_letter','listen_word','say','word_tr','spell','first'].indexOf(t)>=0) setTimeout(function(){ t==='hear_letter'? say(it.L[1]) : sayItem(it); },300);
}
function questionHTML(q){
  var it=q.it, h='', opts, t=effType(q); q.et=t;
  if(it.ph) return phQuestion(q);
  if(t==='listen_pic'){
    opts=shuffle([it].concat(distractors(it,3,'pic')));
    q.ans=it.pic; h='<div class="ask">'+T('qListenPic')+'</div><div class="card">'+sayBtn(true)+'</div>'+optList(opts,'pic');
  } else if(t==='word_tr'){
    opts=shuffle([it].concat(distractors(it,3,'tr')));
    q.ans=tr(it); h='<div class="ask">'+T('qWordTr')+'</div><div class="card"><div class="en">'+E(it.en)+'</div>'+txHTML(it.en,'big')+'<div>'+sayBtn()+'</div></div>'+optList(opts,'tr');
  } else if(t==='tr_word' || t==='listen_word' || t==='pic_word'){
    opts=shuffle([it].concat(distractors(it,3,'en')));
    q.ans=it.en;
    if(t==='listen_word') h='<div class="ask">'+T('qListenW')+'</div><div class="card">'+sayBtn(true)+'</div>';
    else if(t==='pic_word') h='<div class="ask">'+T('qPicWord')+'</div><div class="card"><div class="pic">'+picHTML(it.pic)+'</div></div>';
    else h='<div class="ask">'+T('qTrWord')+'</div><div class="card"><div class="pic" style="font-size:72px;min-height:80px">'+picHTML(it.pic)+'</div><div class="tr" style="font-size:24px;color:inherit">'+trHTML(it)+'</div></div>';
    h+=optList(opts,'en');
  } else if(t==='first'){
    var fl=it.en[0].toUpperCase(); var ls=shuffle(LETTERS.map(function(x){return x[0];}).filter(function(x){return x!==fl;})).slice(0,3);
    q.ans=fl; h='<div class="ask">'+T('qFirst')+'</div><div class="card"><div class="pic" style="font-size:72px;min-height:80px">'+picHTML(it.pic)+'</div><div class="tr">'+trHTML(it)+'</div>'+sayBtn()+'</div>'+letterOpts(shuffle([fl].concat(ls)));
  } else if(t==='spell'){
    var w=it.en.toLowerCase(); q.ans=w; q.pos=0;
    h='<div class="ask">'+T('qSpell')+'</div><div class="card"><div class="pic" style="font-size:64px;min-height:72px">'+picHTML(it.pic)+'</div><div class="tr">'+trHTML(it)+'</div>'+txHTML(it.en,'big')+sayBtn()+'</div><div class="slots" dir="ltr">'+w.split('').map(function(){return '<span class="slot"></span>';}).join('')+'</div><div class="tiles" dir="ltr">'+shuffle(w.split('')).map(function(ch,k){return '<button class="tile" data-tile="'+k+'" data-ch="'+ch+'">'+ch+'</button>';}).join('')+'</div>';
  } else if(t==='listen_tr'){
    opts=shuffle([it].concat(distractors(it,3,'tr')));
    q.ans=tr(it); h='<div class="ask">'+T('qListenTr')+'</div><div class="card">'+sayBtn(true)+'<div class="mut" style="margin-top:8px">'+picHTML(it.pic)+'</div></div>'+optList(opts,'tr');
  } else if(t==='tr_phrase' || t==='listen_phrase'){
    opts=shuffle([it].concat(distractors(it,3,'en')));
    q.ans=it.en;
    h = t==='listen_phrase' ? '<div class="ask">'+T('qListenPh')+'</div><div class="card">'+sayBtn(true)+'<div class="pic" style="font-size:48px;min-height:52px">'+picHTML(it.pic)+'</div></div>'
      : '<div class="ask">'+T('qTrPhrase')+'</div><div class="card"><div class="pic" style="font-size:56px;min-height:60px">'+picHTML(it.pic)+'</div><div class="tr" style="font-size:22px;color:inherit">'+trHTML(it)+'</div></div>';
    h+='<div class="opts" style="grid-template-columns:1fr">'+opts.map(function(x){return optEn(x.en, E(x.en), txHTML(x.en), x.en, 'font-size:19px;min-height:64px');}).join('')+'</div>';
  } else if(t==='build'){
    var ws=it.en.replace(/\.\.\./g,'…').split(' '); q.ans=it.en; q.words=ws; q.pos=0;
    var tl=shuffle(ws.map(function(x,i){return {w:x,i:i};}));
    h='<div class="ask">'+T('qBuild')+'</div><div class="card">'+(LG()==='en'?'<div class="pic" style="font-size:48px;min-height:52px">'+picHTML(it.pic)+'</div>':'<div class="tr" style="font-size:22px;color:inherit">'+trHTML(it)+'</div>')+sayBtn()+'</div><div class="slots" dir="ltr">'+ws.map(function(){return '<span class="slot" style="min-width:60px"></span>';}).join('')+'</div><div class="tiles" dir="ltr">'+tl.map(function(t2,k){return '<button class="tile wd" data-wtile="'+k+'" data-w="'+esc(t2.w)+'">'+esc(t2.w)+txHTML(t2.w)+'</button>';}).join('')+'</div>';
  } else if(t==='say'){
    h='<div class="ask">'+T('qSay')+'</div><div class="card"><div class="pic" style="font-size:64px;min-height:72px">'+picHTML(it.pic)+'</div><div class="en'+(it.phrase?' ph':'')+'">'+E(it.en)+'</div>'+txHTML(it.en,'big')+'<div class="tr">'+trHTML(it)+'</div><div class="row" style="justify-content:center;margin-top:12px">'+sayBtn(true)+(DICT?'<button class="say big2 mic" data-qmic="1" aria-label="'+esc(T('qSay'))+'">🎤</button>':'')+'</div><div class="mut" id="heard" style="min-height:22px;margin-top:8px">'+(DICT?T('sayMic'):T('sayRepeat'))+'</div></div><div class="row" style="justify-content:center"><button class="big g" data-said="1">'+T('said')+'</button></div>';
  } else if(t==='hear_letter'){
    opts=shuffle([it].concat(distractors(it,3,'en')));
    q.ans=it.en; h='<div class="ask">'+T('qHearL')+'</div><div class="card">'+sayBtn(true,' data-letter="1"')+'</div><div class="opts">'+opts.map(function(x){return '<button class="opt letter" data-ans="'+x.en+'">'+x.en+'</button>';}).join('')+'</div>';
  } else if(t==='letter_word'){
    opts=shuffle([it].concat(distractors(it,3,'en')));
    q.ans=it.en; h='<div class="ask">'+T('qLetterW','<b class="mono">'+it.en+'</b>')+'</div><div class="card"><div class="en mono" style="font-size:80px">'+it.en+'</div>'+sayBtn(false,' data-letter="1"')+'</div><div class="opts">'+opts.map(function(x){ return optEn(x.en, '<span class="emo">'+x.L[5]+'</span>'+E(x.L[4]), txHTML(x.L[4]), x.L[4]); }).join('')+'</div>';
  } else if(t==='upper_lower' || t==='lower_upper'){
    opts=shuffle([it].concat(distractors(it,3,'en')));
    var up=t==='upper_lower';
    q.ans=it.en; h='<div class="ask">'+(up?T('qLower'):T('qUpper'))+'</div><div class="card"><div class="en mono" style="font-size:96px">'+(up?it.en:it.en.toLowerCase())+'</div></div><div class="opts">'+opts.map(function(x){return '<button class="opt letter" data-ans="'+x.en+'">'+(up?x.en.toLowerCase():x.en)+'</button>';}).join('')+'</div>';
  } else if(t==='first_letter_pic'){
    opts=shuffle([it].concat(distractors(it,3,'en')));
    q.ans=it.en; h='<div class="ask">'+T('qFirstPic',E(it.L[4]))+'</div><div class="card"><div class="pic">'+esc(it.L[5])+'</div>'+txHTML(it.L[4],'big')+sayBtn(false,' data-word="1"')+'</div>'+letterOpts(opts.map(function(x){return x.en;}));
  }
  return h;
}
function phQuestion(q){
  var it=q.it, h='', others=topicItems(it.unit).filter(function(x){return x.sp!==it.sp;});
  function has(w,sp){ if(sp.indexOf('_')>0) return new RegExp(sp[0]+'[a-z]'+sp[2]+'$').test(w); return w.indexOf(sp)>=0; }
  var ex = pick(it.ex); q.word=ex.w;
  if(q.t==='ph_pic'){
    var pool=[]; shuffle(others).forEach(function(o){ o.ex.forEach(function(e){ if(!has(e.w,it.sp) && e.pic!==ex.pic && pool.every(function(p){return p.pic!==e.pic;})) pool.push(e); }); });
    var opts=shuffle([ex].concat(shuffle(pool).slice(0,3))); q.ans=ex.w;
    h='<div class="ask">'+T('qPhPic','<b class="mono">'+E(spShow(it.sp))+'</b>')+'</div><div class="card"><div class="en mono" style="font-size:64px">'+E(spShow(it.sp))+'</div><div class="tr" style="color:inherit">'+T('sound')+' <b>'+soundHint(it)+'</b></div><p class="mut" style="margin:4px 0 0">'+T('qPhPicH')+'</p></div><div class="opts">'+opts.map(function(e){ return optEn(e.w, picHTML(e.pic), '', e.w); }).join('')+'</div>';
  } else if(q.t==='ph_hear'){
    var so=shuffle([it].concat(shuffle(others).filter(function(o){return !has(ex.w,o.sp);}).slice(0,3))); q.ans=it.sp;
    h='<div class="ask">'+T('qPhHear')+'</div><div class="card"><div class="pic" style="font-size:72px;min-height:80px">'+picHTML(ex.pic)+'</div><button class="say big2" data-sayw="'+esc(ex.w)+'" aria-label="'+esc(T('listen'))+'">🔊</button></div><div class="opts">'+so.map(function(o){ return '<button class="opt" data-ans="'+esc(o.sp)+'"><span class="mono" style="font-size:30px">'+E(spShow(o.sp))+'</span>'+(LG()==='en'?'':'<span class="tx">'+soundHint(o)+'</span>')+'</button>'; }).join('')+'</div>';
  } else {
    var sh=it.ex.filter(function(e){return /^[a-z]{2,6}$/.test(e.w);}); ex=pick(sh.length?sh:it.ex); q.word=ex.w;
    var w=ex.w.replace(/[^a-z]/g,''); q.ans=w; q.pos=0;
    h='<div class="ask">'+T('qSpell')+'</div><div class="card"><div class="pic" style="font-size:64px;min-height:72px">'+picHTML(ex.pic)+'</div>'+txHTML(ex.w,'big')+'<div class="mut">'+T('qPhHint','<b class="mono">'+E(spShow(it.sp))+'</b>')+'</div><button class="say" data-sayw="'+esc(ex.w)+'" aria-label="'+esc(T('listen'))+'">🔊</button></div><div class="slots" dir="ltr">'+w.split('').map(function(){return '<span class="slot"></span>';}).join('')+'</div><div class="tiles" dir="ltr">'+shuffle(w.split('')).map(function(ch,k){return '<button class="tile" data-tile="'+k+'" data-ch="'+ch+'">'+ch+'</button>';}).join('')+'</div>';
  }
  q.et=q.t;
  return h;
}
function answer(ok, btn){
  var L=LESSON, q=L.qs[L.i]; if(q.locked) return; q.locked=true;
  var it=q.it;
  if(q.t!=='say') mark(it, ok);
  if(ok) L.correct++; else { L.mistakes++; if(!q.retried) L.qs.push({it:it,t:q.t,retried:true}); }
  if(btn) btn.classList.add(ok?'right':'wrong');
  if(!ok) document.querySelectorAll('.opt').forEach(function(b){ if(b.getAttribute('data-ans')===String(q.ans)) b.classList.add('right'); });
  if(L.dash){ dashStep(ok); return; }
  var fb=document.getElementById('fb');
  fb.className='fb on '+(ok?'good':'bad');
  var ans = it.ph ? E(spShow(it.sp))+' — '+E(q.word)+' '+txHTML(q.word)
    : it.letter ? E(it.en+' — '+it.L[4])+' '+txHTML(it.L[4])
    : picHTML(it.pic,'sm')+' '+E(it.en)+(tr(it)?' — '+trHTML(it):'')+' '+txHTML(it.en);
  fb.innerHTML='<b>'+(ok?pick(STR.praise[LI()]):T('almost'))+'</b><div class="ans">'+ans+'</div><button class="big '+(ok?'g':'')+'" data-cont2="1">'+T('nextBtn')+'</button>';
  beep(ok);
  if(it.ph) setTimeout(function(){ say(q.word); }, ok?150:400);
  else if(!it.letter) setTimeout(function(){ sayItem(it); }, ok?150:400);
  var b=fb.querySelector('button'); if(b) b.focus();
}
var AC=null;
function beep(ok){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); var o=AC.createOscillator(), g=AC.createGain(); o.type='square'; o.frequency.value= ok? 660:180; g.gain.value=0.04; o.connect(g); g.connect(AC.destination); o.start(); if(ok) o.frequency.setValueAtTime(880, AC.currentTime+0.08); o.stop(AC.currentTime+(ok?0.18:0.25)); }catch(e){} }
function finishLesson(){
  var L=LESSON, p=P();
  var stars = L.mistakes===0?3 : (L.mistakes<=2?2:1);
  var first = L.tid && !p.stars[L.tid];
  var coins = 5*stars + (first?10:0) + (L.review?5:0);
  var stBefore = L.tid ? creatureStage(worldOf(L.tid)) : -2;
  if(L.tid && !L.review) p.stars[L.tid]=Math.max(p.stars[L.tid]||0, stars);
  p.coins+=coins; p.xp+=10+L.correct*2;
  var d=today(); if(p.lastDay!==d){ p.streak = (p.lastDay===yesterday()) ? (p.streak||0)+1 : 1; p.lastDay=d; }
  save();
  var stAfter = L.tid ? creatureStage(worldOf(L.tid)) : -2;
  L.result={stars:stars, coins:coins, hatch: L.tid && stAfter>stBefore ? stAfter : -1};
  go('result');
}
function vResult(){
  var L=LESSON, r=L.result, p=P(), wi=L.tid?worldOf(L.tid):1, w=WORLDS[wi];
  var h='<div class="bar"><span style="flex:1"></span>'+flagBtn()+'</div><div class="res"><div class="heroBig bob" style="margin:auto">'+heroSVG(p.skin)+'</div><div class="bigstars">'+[0,1,2].map(function(i){return '<span class="'+(i<r.stars?'on':'')+'">★</span>';}).join('')+'</div><h2>'+(r.stars===3?T('perfect'):r.stars===2?T('great'):T('good'))+'</h2><p>'+T('score',L.correct,L.mistakes)+'</p><div class="gain"><span class="pill">🪙 +'+r.coins+'</span><span class="pill">'+T('lvlN',level(p))+'</span>'+(p.streak>1?'<span class="pill">'+T('streak',p.streak)+'</span>':'')+'</div>';
  if(r.hatch>=0) h+='<div class="card"><div class="cr" style="width:150px;height:150px;margin:auto">'+creatureSVG(w,r.hatch,false)+'</div><b style="font-size:22px">'+(r.hatch===0?T('hatched',esc(crName(wi,0))):T('grew',esc(crName(wi,r.hatch))))+'</b></div>';
  var nt = wi===0 ? null : nextTopic();
  h+='<div class="row" style="justify-content:center;margin-top:10px">'+(nt&&!L.review?'<button class="big g" data-topic="'+nt+'">'+T('nextLevel')+'</button>':'')+'<button class="big w" data-again="1">'+T('again')+'</button>'+(L.tid&&!L.review?'<button class="big w" data-learn="'+L.tid+'">'+T('cards')+'</button>':'')+'<button class="big w" data-go="'+(L.review?'home':'world')+'" data-arg="'+wi+'">'+T('toMap')+'</button></div></div>';
  app.innerHTML='<main>'+h+'</main>';
}

/* ---------- Review ---------- */
function startReview(){
  var p=P(), seen=ALL_WORDS.filter(function(it){return p.w[it.key];});
  if(seen.length<6){ toast(T('reviewNeed')); return; }
  seen.sort(function(a,b){ var A=p.w[a.key],B=p.w[b.key]; return (A.s-B.s) || (A.t-B.t); });
  startQuiz(null, seen.slice(0,12), {review:true, n:10});
}

/* ---------- Dash ---------- */
var DASH=null;
function vDash(){
  if(DASH){ dashNext(true); return; }
  var p=P();
  var h=topBar('home')+'<h2>⚡ '+T('aDash')+'</h2><p>'+T('dashDesc')+'</p><p class="mut">'+T('record')+' <b>'+(p.best||0)+'</b></p><div class="track" dir="ltr"><div class="ground"></div><div class="hero" style="left:20px">'+heroSVG(p.skin)+'</div></div><button class="big g" data-dashgo="1">'+T('start')+'</button>';
  app.innerHTML='<main>'+h+'</main>';
}
function dashStart(){
  var p=P(), seen=ALL_WORDS.filter(function(it){return p.w[it.key] && !it.phrase;});
  var pool = seen.length>=8 ? seen : topicItems('hello').concat(topicItems('colors'),topicItems('farm'),topicItems('numbers1'));
  DASH={pool:pool, score:0, combo:0, t:60, x:20};
  LESSON={dash:true, qs:[], i:0, mistakes:0, correct:0};
  VIEW={name:'dash'};
  dashNext();
  DASH.timer=setInterval(function(){ if(!DASH) return; DASH.t--; var el=document.getElementById('dt'); if(el) el.textContent=DASH.t; if(DASH.t<=0){ clearInterval(DASH.timer); dashEnd(); } },1000);
}
function dashNext(same){
  var p=P();
  if(!same || !LESSON.qs[0]){ var it=pick(DASH.pool); LESSON.qs=[{it:it, t: hasPic(it)&&Math.random()<0.5 ? 'listen_pic' : (Math.random()<0.5?'word_tr':'tr_word')}]; LESSON.i=0; }
  var q=LESSON.qs[0]; q.locked=false;
  var h='<div class="lbar"><button class="ib" data-dashquit="1" aria-label="'+esc(T('exit'))+'">✖</button><span class="timer">⏱ <span id="dt">'+DASH.t+'</span></span><span style="flex:1"></span><span class="pill">💎 '+DASH.score+'</span>'+(DASH.combo>=3?'<span class="pill">🔥 x2</span>':'')+flagBtn()+'</div>';
  h+='<div class="track'+(DASH.combo>=3?' fast':'')+'" style="height:130px" dir="ltr"><div class="ground"></div><div class="gem">💎</div><div class="hero run" style="left:'+Math.min(DASH.x,260)+'px;width:50px;height:70px">'+heroSVG(p.skin)+'</div></div>';
  h+='<div id="qz">'+questionHTML(q)+'</div>';
  app.innerHTML='<main>'+h+'</main>';
  if(q.et!=='tr_word' && q.et!=='pic_word') sayItem(q.it);
}
function dashStep(ok){
  if(ok){ DASH.combo++; DASH.score += DASH.combo>=3?2:1; DASH.x+=18; beep(true); } else { DASH.combo=0; beep(false); }
  setTimeout(function(){ if(DASH && DASH.t>0) dashNext(); }, ok?350:900);
}
function dashEnd(){
  var p=P(), s=DASH.score, rec = s>(p.best||0); if(rec) p.best=s; var coins=Math.floor(s/2); p.coins+=coins; p.xp+=s; save(); DASH=null;
  var h='<div class="res"><div class="heroBig bob" style="margin:auto">'+heroSVG(p.skin)+'</div><h2>'+T('finish')+'</h2><p style="font-size:22px">💎 '+s+(rec?T('newRecord'):'')+'</p><div class="gain"><span class="pill">🪙 +'+coins+'</span></div><div class="row" style="justify-content:center"><button class="big g" data-dashgo="1">'+T('dashAgain')+'</button><button class="big w" data-go="home">'+T('home')+'</button></div></div>';
  app.innerHTML='<main>'+h+'</main>';
}

/* ---------- Collection, shop, dictionary ---------- */
function vCollection(){
  var h=topBar('home')+'<h2>👾 '+T('aColl')+'</h2><p>'+T('collDesc')+'</p><div class="grid">';
  WORLDS.forEach(function(w,i){ var st=creatureStage(i);
    [0,1,2].forEach(function(k){ var have = st>=k; h+='<div class="mon"><div class="cr">'+creatureSVG(w,k,!have)+'</div><b>'+(have?esc(crName(i,k)):'???')+'</b><span class="mut">'+esc(worldName(i))+'</span></div>'; });
  });
  app.innerHTML='<main>'+h+'</div></main>';
}
function vShop(){
  var p=P();
  var h=topBar('home')+'<h2>🛒 '+T('aShop')+'</h2><p>'+T('shopDesc')+'</p><div class="grid">';
  SKINS.forEach(function(s){ var own=p.owned.indexOf(s.id)>=0 || s.cost===0;
    h+='<button class="skin'+(p.skin===s.id?' sel':'')+'" data-buy="'+s.id+'"><div class="hero">'+heroSVG(s.id)+'</div><b>'+esc(skinName(s.id))+'</b><span class="mut">'+(p.skin===s.id?T('chosen'):own?T('choose'):'🪙 '+s.cost)+'</span></button>'; });
  app.innerHTML='<main>'+h+'</div></main>';
}
var DQ='';
function vDict(){
  var h=topBar('home')+'<h2>📖 '+T('aDict')+'</h2><label class="mut" for="dq">'+T('dictLabel')+'</label><input type="search" id="dq" value="'+esc(DQ)+'" placeholder="cat, кошка, חתול" autocomplete="off"><p class="mut">'+T('dictInfo',ALL_WORDS.length,knownCount(),seenCount())+'</p><ul class="dl" id="dlist"></ul>';
  app.innerHTML='<main>'+h+'</main>';
  var inp=document.getElementById('dq'); inp.addEventListener('input',function(){ DQ=inp.value; drawDict(); });
  drawDict();
}
function drawDict(){
  var p=P(), q=DQ.trim().toLowerCase(), list=ALL_WORDS;
  if(q) list=list.filter(function(it){ return it.en.toLowerCase().indexOf(q)>=0 || it.ru.toLowerCase().indexOf(q)>=0 || it.he.indexOf(DQ.trim())>=0; });
  var shown=list.slice(0,150);
  document.getElementById('dlist').innerHTML = shown.map(function(it){ var s=p.w[it.key]?p.w[it.key].s:-1;
    return '<li><span class="emo">'+(hasPic(it)?picHTML(it.pic,'sm'):'')+'</span><span class="dw"><b>'+E(it.en)+'</b>'+txHTML(it.en)+'<span>'+trHTML(it)+'</span>'+(s>=0?'<span class="lv">'+'●'.repeat(Math.max(1,s))+'</span>':'')+'</span><button class="say" data-sayk="'+esc(it.key)+'" aria-label="'+esc(T('listen'))+'">🔊</button></li>'; }).join('') + (list.length>150?'<li class="mut">'+T('dictMore',list.length-150)+'</li>':'');
}

/* ---------- Events ---------- */
app.addEventListener('click', function(e){
  var b=e.target.closest('button'); if(!b) return;
  var d=b.dataset;
  if(d.flag){ DB.ui = ORDER[(ORDER.indexOf(DB.ui)+1)%ORDER.length]; save(); if(VIEW.name==='dash' && DASH){ applyDir(); dashNext(true); } else render(); toast(FLAGS[DB.ui].label); return; }
  if(d.go){ if(DASH){ clearInterval(DASH.timer); DASH=null; } var a=d.arg; go(d.go, a!==undefined&&a!==''? (isNaN(a)?a:+a) : undefined); return; }
  if(d.pick){ DB.cur=d.pick; save(); go('home'); return; }
  if(d.skin && VIEW.name==='profile-edit'){ EDIT.skin=d.skin; vProfileEdit(VIEW.arg); return; }
  if(d.mode){ EDIT.mode=d.mode; vProfileEdit(VIEW.arg); return; }
  if(d.slow){ EDIT.slow=d.slow==='1'; vProfileEdit(VIEW.arg); return; }
  if(b.id==='psave'){
    var name=(EDIT.name||'').trim(); if(!name){ toast(T('enterName')); document.getElementById('pname').focus(); return; }
    var p = VIEW.arg ? DB.profiles.filter(function(x){return x.id===VIEW.arg;})[0] : null;
    if(p){ p.name=name; p.skin=EDIT.skin; p.mode=EDIT.mode; p.slow=EDIT.slow; if(p.owned.indexOf(EDIT.skin)<0) p.owned.push(EDIT.skin); }
    else { p=newProfile(EDIT); p.name=name; if(p.owned.indexOf('zip')<0) p.owned.push('zip'); DB.profiles.push(p); }
    DB.cur=p.id; EDIT=null; save(); go('home'); return;
  }
  if(b.id==='pdel'){
    if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent=T('delSure'); return; }
    DB.profiles=DB.profiles.filter(function(x){return x.id!==VIEW.arg;}); DB.cur=null; EDIT=null; save(); go('profiles'); return;
  }
  if(d.cont){ var nt=nextTopic(); if(nt) startTopic(nt); else { toast(T('allDone')); startReview(); } return; }
  if(d.act){
    if(d.act==='dash') go('dash'); else if(d.act==='review') startReview(); else if(d.act==='collection') go('collection'); else if(d.act==='shop') go('shop'); else if(d.act==='dict') go('dict'); else if(d.act==='settings') go('profile-edit', DB.cur);
    return;
  }
  if(d.world!==undefined){ go('world', +d.world); return; }
  if(d.topic){
    var t=d.topic, wi2=worldOf(t), ti=WORLDS[wi2].topics.indexOf(t);
    if(!topicOpen(wi2,ti)){ toast(T('locked')); return; }
    startTopic(t); return;
  }
  if(d.hearen){ say(d.hearen); return; }
  if(d.sayw){ say(d.sayw); return; }
  if(d.say){ var L=LESSON; var it = VIEW.name==='learn' ? L.items[L.i] : L.qs[L.i].it;
    if(d.letter) say(it.L[1]); else if(d.word) say(it.L[4]); else if(it.ph && VIEW.name!=='learn') say(L.qs[L.i].word); else sayItem(it); return; }
  if(d.sayk){ var it2=ITEMS[d.sayk]; if(it2) sayItem(it2); return; }
  if(d.mic){ var Lm=LESSON, itm=Lm.items[Lm.i], out=document.getElementById('heard');
    if(!DICT){ out.textContent=T('noMicDesk'); sayItem(itm); return; }
    listenFor(itm.letter?itm.L[4]:(itm.ph?itm.ex[0].w:itm.en), b, out, function(r,heard){ if(r==='ok'){ out.textContent=T('saidOk'); beep(true); } else if(r==='no'){ out.textContent=T('tryAgain')+(heard?' ('+T('iHeard',heard)+')':''); } else out.textContent=T('noMic'); });
    return; }
  if(d.prev){ LESSON.i=Math.max(0,LESSON.i-1); vLearn(); return; }
  if(d.next){ if(LESSON.i<LESSON.items.length-1){ LESSON.i++; vLearn(); } else { LESSON.items.forEach(function(it){ if(!P().w[it.key]) P().w[it.key]={s:0,t:Date.now(),n:0}; }); save(); startQuiz(LESSON.tid, LESSON.items); } return; }
  if(d.ans!==undefined && LESSON && LESSON.qs){ var q=LESSON.qs[LESSON.i]; answer(String(d.ans)===String(q.ans), b); return; }
  if(d.tile!==undefined){ var q2=LESSON.qs[LESSON.i]; if(q2.locked) return;
    if(d.ch===q2.ans[q2.pos]){ b.classList.add('used'); var sl=document.querySelectorAll('.slot')[q2.pos]; sl.textContent=d.ch; sl.classList.add('f'); q2.pos++; if(q2.pos>=q2.ans.length) answer(!q2.err, null); }
    else { q2.err=true; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); beep(false); }
    return; }
  if(d.wtile!==undefined){ var q3=LESSON.qs[LESSON.i]; if(q3.locked) return;
    if(d.w===q3.words[q3.pos]){ b.classList.add('used'); var sl2=document.querySelectorAll('.slot')[q3.pos]; sl2.textContent=d.w; sl2.classList.add('f'); q3.pos++; if(q3.pos>=q3.words.length) answer(!q3.err, null); }
    else { q3.err=true; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); beep(false); }
    return; }
  if(d.qmic){ var q4=LESSON.qs[LESSON.i], o4=document.getElementById('heard');
    listenFor(q4.it.en, b, o4, function(r,heard){ if(r==='ok'){ o4.textContent=T('understood'); P().coins+=3; save(); answer(true,null); } else if(r==='no'){ o4.textContent=T('tryAgain')+(heard?' · '+T('iHeard',heard):''); } else o4.textContent=T('noMic'); });
    return; }
  if(d.said){ answer(true,null); return; }
  if(d.cont2){ LESSON.i++; vQuiz(); return; }
  if(d.again){ var L2=LESSON; if(L2.review) startReview(); else if(L2.tid) startQuiz(L2.tid, topicItems(L2.tid)); return; }
  if(d.learn){ LESSON={tid:d.learn, items:topicItems(d.learn), i:0}; go('learn'); return; }
  if(d.dashgo){ dashStart(); return; }
  if(d.dashquit){ if(DASH){ clearInterval(DASH.timer); DASH=null; } go('home'); return; }
  if(d.buy){ var p2=P(), s=SKINS.filter(function(x){return x.id===d.buy;})[0], own=p2.owned.indexOf(s.id)>=0||s.cost===0;
    if(own){ p2.skin=s.id; if(p2.owned.indexOf(s.id)<0) p2.owned.push(s.id); save(); vShop(); toast(T('nowHero',skinName(s.id))); return; }
    if(p2.coins<s.cost){ toast(T('needCoins',s.cost-p2.coins)); return; }
    if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.querySelector('.mut').textContent=T('buySure',s.cost); return; }
    p2.coins-=s.cost; p2.owned.push(s.id); p2.skin=s.id; save(); vShop(); toast(T('newHero',skinName(s.id))); return; }
});
document.addEventListener('keydown', function(e){
  if(VIEW.name==='quiz' && LESSON && LESSON.qs){ var q=LESSON.qs[LESSON.i];
    if(q && q.locked && (e.key==='Enter'||e.key===' ')){ var c=document.querySelector('[data-cont2]'); if(c){ e.preventDefault(); c.click(); } }
    if(q && !q.locked && /^[1-4]$/.test(e.key)){ var bs=document.querySelectorAll('.opt'); if(bs[+e.key-1]) bs[+e.key-1].click(); }
  }
});

/* ---------- Boot ---------- */
if(DB.cur && P()) VIEW={name:'home'};
render();
}
