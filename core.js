/* ================= Блокленд: английский — game engine ================= */

/* ---------- Letters ---------- */
// letter, name for speech, Russian name, Russian sound hint, example word, emoji
var LETTERS = [
  ['A','ay','эй','звук «э» или «эй»','apple','🍎'],
  ['B','bee','би','звук «б»','ball','⚽'],
  ['C','see','си','звук «к», иногда «с»','cat','🐱'],
  ['D','dee','ди','звук «д»','dog','🐶'],
  ['E','ee','и','звук «е» или «и»','egg','🥚'],
  ['F','eff','эф','звук «ф»','fish','🐟'],
  ['G','gee','джи','звук «г», иногда «дж»','goat','🐐'],
  ['H','aitch','эйч','лёгкий выдох «х»','hat','🎩'],
  ['I','eye','ай','звук «и» или «ай»','insect','🐛'],
  ['J','jay','джей','звук «дж»','juice','🧃'],
  ['K','kay','кей','звук «к»','kite','🪁'],
  ['L','el','эл','звук «л»','lion','🦁'],
  ['M','em','эм','звук «м»','monkey','🐒'],
  ['N','en','эн','звук «н»','nose','👃'],
  ['O','oh','оу','звук «о» или «оу»','octopus','🐙'],
  ['P','pee','пи','звук «п»','pig','🐷'],
  ['Q','cue','кью','звук «кв»','queen','👸'],
  ['R','are','ар','звук «р»','robot','🤖'],
  ['S','ess','эс','звук «с»','sun','☀️'],
  ['T','tee','ти','звук «т»','tiger','🐯'],
  ['U','you','ю','звук «а» или «ю»','umbrella','☂️'],
  ['V','vee','ви','звук «в»','volcano','🌋'],
  ['W','double you','дабл-ю','звук «у», губы трубочкой','whale','🐋'],
  ['X','ex','экс','звук «кс»','fox','🦊'],
  ['Y','why','уай','звук «й»','yo-yo','🪀'],
  ['Z','zee','зи','звук «з»','zebra','🦓']
];
var HE_LN = ["אֵיי","בִּי","סִי","דִּי","אִי","אֶף","גִ'י","אֵייץ'","אַיי","גֵ'יי","קֵיי","אֶל","אֶם","אֶן","אוֹ","פִּי","קְיוּ","אָר","אֶס","טִי","יוּ","וִי","דַּאבֶּל יוּ","אֶקְס","וַואי","זִי"];
var LETTER_UNITS = [
  ['abc1','A–F','Первые буквы',0,6],
  ['abc2','G–L','Ещё шесть букв',6,12],
  ['abc3','M–R','Середина алфавита',12,18],
  ['abc4','S–Z','Последние буквы',18,26],
  ['abc5','Aa Bb Cc','Большие и маленькие',0,26],
  ['abc6','Первый звук','С какой буквы слово?',0,26]
];

/* ---------- Worlds ---------- */
var WORLDS = [
  {id:'abc',  name:'Буквы и звуки',    en:'Letters and sounds', c:'#ffb703', d:'#c98a00', sky:'#ffe7a3', topics:LETTER_UNITS.map(function(u){return u[0];}).concat(PHONICS.map(function(u){return u[0];})), cr:['Абби','Альфабот','Лексикон'], kind:'book'},
  {id:'w1',  name:'Зелёная долина',   en:'Green Valley',   c:'#5bbf3a', d:'#3d8f22', sky:'#8fd3ff', topics:['hello','numbers1','colors','farm','pets','body1','family','toys','food1','fruit','p_meet','p_this'], cr:['Бадлет','Блумер','Гарденокс'], kind:'leaf'},
  {id:'w2',  name:'Океан пузырей',    en:'Bubble Ocean',   c:'#1f9ad6', d:'#146d99', sky:'#a8e6ff', topics:['numbers2','sea','weather','clothes','home','rooms','verbs1','adj1','school1','p_like','p_have'], cr:['Буббо','Сплэши','Тайдалор'], kind:'fin'},
  {id:'w3',  name:'Джунгли лиан',     en:'Vine Jungle',    c:'#2e8b3d', d:'#1d5e28', sky:'#b7f0a8', topics:['wild','birds','veg','sweets','sport','hobby','feelings','verbs2','opposites','days','p_can','p_feel'], cr:['Винни','Свинго','Джанглорд'], kind:'tail'},
  {id:'w4',  name:'Песчаные дюны',    en:'Sand Dunes',     c:'#e3a948', d:'#b37a22', sky:'#ffe2b0', topics:['months','time','town','transport','jobs','shapes','nature','plants','verbs3','where','p_where','p_time'], cr:['Дасти','Дюнбэк','Миражокс'], kind:'ears'},
  {id:'w5',  name:'Снежные пики',     en:'Snow Peaks',     c:'#7cc6e8', d:'#4a93b8', sky:'#e8f7ff', topics:['gamer','fantasy','dinos','space','winter','music','tech','p_play','p_game'], cr:['Флёрр','Фростейл','Глациар'], kind:'fluff'},
  {id:'w6',  name:'Огненный вулкан',  en:'Fire Volcano',   c:'#d9482b', d:'#9c2c16', sky:'#ffc2a8', topics:['body2','meals','shopping','materials','bathroom','kitchen','bedroom','p_food','p_day'], cr:['Эмбер','Блейзор','Магмокс'], kind:'flame'},
  {id:'w7',  name:'Небесный город',   en:'Sky City',       c:'#8f7cf0', d:'#5f4cc4', sky:'#e1dcff', topics:['countries','subjects','classroom','media','camp','beach','people','p_class','p_polite'], cr:['Паффо','Зефи','Штормвинг'], kind:'wings'},
  {id:'w8',  name:'Кристальные пещеры',en:'Crystal Caves', c:'#6a4fd8', d:'#4630a0', sky:'#cfc4ff', topics:['pronouns','questions','small','adverbs','adj2','adj3','verbs4','verbs5','verbs6'], cr:['Глинт','Призмо','Джемкипер'], kind:'spikes'},
  {id:'w9',  name:'Пиратское море',   en:'Pirate Sea',     c:'#118a8a', d:'#0b5e5e', sky:'#b4f1ec', topics:['science','ocean2','babyanimals','animalparts','food3','clothes2','party','ordinal','bodyactions','pirates'], cr:['Шелли','Якорёк','Кракеноид'], kind:'shell'},
  {id:'w10', name:'Планета роботов',  en:'Robot Planet',   c:'#6c7a89', d:'#46525e', sky:'#d7e0ea', topics:['city2','sport2','verbs7','adj4','school2','garden','robots','weather2'], cr:['Спарки','Когси','Циркуитрон'], kind:'antenna'},
  {id:'w11', name:'Звёздный замок',   en:'Star Castle',    c:'#2b2370', d:'#18124a', sky:'#4d43a8', topics:['moregames','feelings2','wild2','maths','house2','verbs8','online','family2'], cr:['Твинкл','Кометти','Новакинг'], kind:'star'}
];

/* ---------- Hero skins (original pixel heroes) ---------- */
var HERO = [
  '..hhhhhh..',
  '.hhhhhhhh.',
  '.hssssssh.',
  '.sepsseps.',
  '.ssssssss.',
  '.sssmmsss.',
  '..bbbbbb..',
  '.bbbaabbb.',
  'sbbbaabbbs',
  'sbbaabbbbs',
  '..bbbbbb..',
  '..ll..ll..',
  '..ll..ll..',
  '.fff..fff.'
];
var SKINS = [
  {id:'zip',   name:'Зиппи-молния', cost:0,   p:{h:'#e23b2e',s:'#ffd2a6',e:'#ffffff',p:'#222',m:'#c0392b',b:'#ff7a00',a:'#ffe14d',l:'#3a3a3a',f:'#ffffff'}},
  {id:'star',  name:'Звёздочка',    cost:0,   p:{h:'#8e3bd1',s:'#ffe0c2',e:'#ffffff',p:'#222',m:'#e0457b',b:'#ff6fae',a:'#ffe14d',l:'#5b3a8c',f:'#ffffff'}},
  {id:'block', name:'Блокер',       cost:60,  p:{h:'#5b3a1e',s:'#e7b48a',e:'#ffffff',p:'#3b2a7a',m:'#a0522d',b:'#2fa8a8',a:'#1f7a7a',l:'#3b4cc0',f:'#555555'}},
  {id:'robo',  name:'Робо-бегун',   cost:100, p:{h:'#7c8a94',s:'#b8c4cc',e:'#00ffff',p:'#0077cc',m:'#555555',b:'#6c7a85',a:'#ffcc00',l:'#444f58',f:'#222222'}},
  {id:'ninja', name:'Ниндзя',       cost:150, p:{h:'#1c1c1c',s:'#f1c9a0',e:'#ffffff',p:'#111',m:'#1c1c1c',b:'#1c1c1c',a:'#d7263d',l:'#262626',f:'#111111'}},
  {id:'astro', name:'Космонавт',    cost:200, p:{h:'#ffffff',s:'#ffd2a6',e:'#ffffff',p:'#222',m:'#c0392b',b:'#eef0f4',a:'#ff6b00',l:'#cfd4dc',f:'#7d8590'}},
  {id:'dino',  name:'Дино-худи',    cost:250, p:{h:'#39b54a',s:'#ffd2a6',e:'#ffffff',p:'#222',m:'#c0392b',b:'#39b54a',a:'#ffd23f',l:'#2a7a35',f:'#ffffff'}},
  {id:'knight',name:'Рыцарь',       cost:300, p:{h:'#9aa5b1',s:'#ffd2a6',e:'#ffffff',p:'#222',m:'#c0392b',b:'#9aa5b1',a:'#d4af37',l:'#5d6874',f:'#3d4650'}},
  {id:'lava',  name:'Лавовый',      cost:400, p:{h:'#2b2b2b',s:'#ffb38a',e:'#ffef5c',p:'#d9482b',m:'#7a1e0e',b:'#d9482b',a:'#ffb703',l:'#2b2b2b',f:'#ffb703'}},
  {id:'gold',  name:'Золотой чемпион',cost:600,p:{h:'#d4af37',s:'#ffd2a6',e:'#ffffff',p:'#222',m:'#c0392b',b:'#f2c94c',a:'#ffffff',l:'#a07d12',f:'#ffffff'}}
];
function heroSVG(skinId){
  var sk = SKINS.filter(function(s){return s.id===skinId;})[0] || SKINS[0], r='';
  HERO.forEach(function(row,y){ for(var x=0;x<row.length;x++){ var c=row[x]; if(c==='.') continue; r+='<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02" fill="'+sk.p[c]+'"/>'; } });
  return '<svg viewBox="0 0 10 14" shape-rendering="crispEdges" aria-hidden="true">'+r+'</svg>';
}

/* ---------- Creatures (original, drawn from shapes) ---------- */
function creatureSVG(w, stage, locked){
  var c = locked ? '#b8bfcc' : w.c, d = locked ? '#9aa1ae' : w.d, s = [0.72,0.86,1][stage]||0.72;
  var cx=50, cy=60, rx=30*s, ry=26*s, f='';
  var k = w.kind;
  if(!locked){
    if(k==='leaf') f+='<path d="M50 '+(cy-ry-2)+' q-14 -18 -2 -26 q14 8 2 26z" fill="#7be05a" stroke="'+d+'" stroke-width="2"/>'+(stage>0?'<path d="M50 '+(cy-ry)+' q16 -14 24 -6 q-8 12 -24 6z" fill="#a8f08a" stroke="'+d+'" stroke-width="2"/>':'');
    if(k==='fin') f+='<path d="M'+(cx-6)+' '+(cy-ry+2)+' l6 -18 l10 18z" fill="'+d+'"/>'+(stage>0?'<path d="M'+(cx+rx-4)+' '+cy+' l16 -10 l-2 18z" fill="'+d+'"/>':'');
    if(k==='tail') f+='<path d="M'+(cx+rx-6)+' '+(cy+8)+' q24 0 18 -24 q-4 -6 -8 0" fill="none" stroke="'+d+'" stroke-width="5" stroke-linecap="round"/>'+(stage>1?'<circle cx="'+(cx+rx+14)+'" cy="'+(cy-20)+'" r="5" fill="#ffd23f"/>':'');
    if(k==='ears') f+='<path d="M'+(cx-rx+6)+' '+(cy-ry+8)+' l-6 -'+(22+stage*6)+' l18 14z M'+(cx+rx-6)+' '+(cy-ry+8)+' l6 -'+(22+stage*6)+' l-18 14z" fill="'+d+'"/>';
    if(k==='fluff') f+='<circle cx="'+(cx-14)+'" cy="'+(cy-ry+4)+'" r="9" fill="#ffffff"/><circle cx="'+cx+'" cy="'+(cy-ry)+'" r="10" fill="#ffffff"/><circle cx="'+(cx+14)+'" cy="'+(cy-ry+4)+'" r="9" fill="#ffffff"/>';
    if(k==='flame') f+='<path d="M50 '+(cy-ry+4)+' q-16 -14 -4 -'+(26+stage*6)+' q2 12 10 4 q10 14 -6 '+(22+stage*6)+'z" fill="#ffb703" stroke="#e85d04" stroke-width="2"/>';
    if(k==='wings') f+='<path d="M'+(cx-rx+4)+' '+cy+' q-26 -20 -18 8 q8 8 18 0z M'+(cx+rx-4)+' '+cy+' q26 -20 18 8 q-8 8 -18 0z" fill="#ffffff" stroke="'+d+'" stroke-width="2"/>';
    if(k==='spikes') f+='<path d="M'+(cx-16)+' '+(cy-ry+6)+' l6 -18 l6 16z M'+(cx-4)+' '+(cy-ry+2)+' l6 -'+(20+stage*6)+' l6 20z M'+(cx+8)+' '+(cy-ry+6)+' l6 -16 l5 16z" fill="#bfe9ff" stroke="'+d+'" stroke-width="2"/>';
    if(k==='shell') f+='<path d="M'+(cx-rx+2)+' '+(cy+4)+' q'+rx+' -'+(ry*2.4)+' '+(rx*2-4)+' 0z" fill="#ffb4a2" stroke="'+d+'" stroke-width="2"/>';
    if(k==='antenna') f+='<line x1="'+(cx-10)+'" y1="'+(cy-ry+2)+'" x2="'+(cx-16)+'" y2="'+(cy-ry-16)+'" stroke="'+d+'" stroke-width="3"/><circle cx="'+(cx-16)+'" cy="'+(cy-ry-18)+'" r="4" fill="#ffd23f"/><line x1="'+(cx+10)+'" y1="'+(cy-ry+2)+'" x2="'+(cx+16)+'" y2="'+(cy-ry-16)+'" stroke="'+d+'" stroke-width="3"/><circle cx="'+(cx+16)+'" cy="'+(cy-ry-18)+'" r="4" fill="#ff6b6b"/>';
    if(k==='star') f+='<path d="M50 '+(cy-ry-26)+' l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1z" fill="#ffd23f" stroke="#c99a00" stroke-width="1.5"/>';
    if(k==='book') f+='<rect x="'+(cx-14)+'" y="'+(cy-ry-14)+'" width="28" height="18" rx="2" fill="#ffffff" stroke="'+d+'" stroke-width="2"/><line x1="50" y1="'+(cy-ry-14)+'" x2="50" y2="'+(cy-ry+4)+'" stroke="'+d+'" stroke-width="2"/>';
  }
  var body = '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+d+'" stroke-width="3"/>'+
    '<ellipse cx="'+cx+'" cy="'+(cy+ry*0.35)+'" rx="'+(rx*0.55)+'" ry="'+(ry*0.45)+'" fill="#ffffff" opacity="'+(locked?0:.35)+'"/>';
  var face = locked ? '<text x="50" y="'+(cy+10)+'" text-anchor="middle" font-size="30" font-weight="800" fill="#ffffff">?</text>' :
    '<circle cx="'+(cx-10*s)+'" cy="'+(cy-6*s)+'" r="'+(6*s)+'" fill="#fff"/><circle cx="'+(cx+10*s)+'" cy="'+(cy-6*s)+'" r="'+(6*s)+'" fill="#fff"/>'+
    '<circle cx="'+(cx-9*s)+'" cy="'+(cy-5*s)+'" r="'+(3*s)+'" fill="#1d2333"/><circle cx="'+(cx+11*s)+'" cy="'+(cy-5*s)+'" r="'+(3*s)+'" fill="#1d2333"/>'+
    '<path d="M'+(cx-6*s)+' '+(cy+6*s)+' q'+(6*s)+' '+(6*s)+' '+(12*s)+' 0" fill="none" stroke="#1d2333" stroke-width="2.5" stroke-linecap="round"/>'+
    '<ellipse cx="'+(cx-rx*0.45)+'" cy="'+(cy+5*s)+'" rx="4" ry="2.5" fill="#ff8fab" opacity=".7"/><ellipse cx="'+(cx+rx*0.45)+'" cy="'+(cy+5*s)+'" rx="4" ry="2.5" fill="#ff8fab" opacity=".7"/>';
  var feet = '<ellipse cx="'+(cx-12*s)+'" cy="'+(cy+ry-2)+'" rx="8" ry="5" fill="'+d+'"/><ellipse cx="'+(cx+12*s)+'" cy="'+(cy+ry-2)+'" rx="8" ry="5" fill="'+d+'"/>';
  var crown = (!locked && stage===2) ? '<circle cx="50" cy="60" r="44" fill="none" stroke="#ffd23f" stroke-width="2" stroke-dasharray="3 6" opacity=".8"/>' : '';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+crown+feet+f+body+face+'</svg>';
}

