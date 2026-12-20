/* Phonics: how letters sound inside words.
   Each sound: spelling | hint in Russian | hint in Hebrew | example words (word:emoji, comma separated).
   In a spelling, "_" means "a letter goes here", as in a_e (cake). */
var PHONICS = [
  ['ph1', 'A–F', 'Звуки первых букв', `
a|э (как в cat)|אֶ (כמו ב-cat)|ant:🐜,apple:🍎,cat:🐱
b|б|בּ|ball:⚽,bus:🚌,bear:🐻
c|к|ק|cat:🐱,car:🚗,cake:🎂
d|д|ד|dog:🐶,duck:🦆,door:🚪
e|е (как в bed)|אֶ (כמו ב-bed)|egg:🥚,bed:🛏️,ten:🔟
f|ф|פ|fish:🐟,fox:🦊,frog:🐸`],
  ['ph2', 'G–L', 'Звуки G, H, I, J, K, L', `
g|г|ג|goat:🐐,girl:👧,gift:🎁
h|х (лёгкий выдох)|ה|hat:🎩,horse:🐴,house:🏠
i|и (короткое)|אִ (קצר)|pig:🐷,six:6️⃣,fish:🐟
j|дж|ג'|juice:🧃,jeans:👖,jump:🦘
k|к|ק|kite:🪁,king:🤴,kiwi:🥝
l|л|ל|lion:🦁,leg:🦵,lemon:🍋`],
  ['ph3', 'M–R', 'Звуки M, N, O, P, Q, R', `
m|м|מ|moon:🌙,milk:🥛,mouse:🐭
n|н|נ|nose:👃,nest:🪺,nine:9️⃣
o|о (короткое)|אוֹ (קצר)|dog:🐶,box:📦,sock:🧦
p|п|פּ|pig:🐷,pen:🖊️,pizza:🍕
qu|кв|קוו|queen:👸,question:❓,quiet:🤫
r|р|ר|rabbit:🐇,rain:🌧️,ring:💍`],
  ['ph4', 'S–Z', 'Звуки последних букв', `
s|с|ס|sun:☀️,sock:🧦,six:6️⃣
t|т|ט|tiger:🐯,tent:⛺,ten:🔟
u|а (как в bus)|אַ (כמו ב-bus)|bus:🚌,sun:☀️,cup:☕
v|в|ו|van:🚐,violin:🎻,volcano:🌋
w|у (губы трубочкой)|וו|web:🕸️,worm:🪱,window:🪟
x|кс|קס|fox:🦊,box:📦,six:6️⃣
y|й|י|yes:✅,yo-yo:🪀,yellow:🟡
z|з|ז|zebra:🦓,zoo:🦁,zip:🤐`],
  ['ph5', 'sh ch th', 'Две буквы — один звук', `
sh|ш|ש|ship:🚢,shoe:👟,fish:🐟
ch|ч|צ'|chair:🪑,cheese:🧀,chick:🐣
th|с или з, язык между зубами|ת' (הלשון בין השיניים)|three:3️⃣,thumb:👍,tooth:🦷
wh|у|וו|whale:🐋,wheel:🛞,white:⚪
ck|к|ק|duck:🦆,sock:🧦,clock:⏰
ng|нг|נג|king:🤴,ring:💍,sing:🎤`],
  ['ph6', 'a_e i_e o_e', 'Волшебная «e»: гласная звучит как своё имя, а «e» на конце молчит', `
a_e|эй|אֵיי|cake:🎂,snake:🐍,plane:✈️
i_e|ай|אַיי|bike:🚲,kite:🪁,nine:9️⃣
o_e|оу|אוֹ|bone:🦴,rose:🌹,nose:👃
u_e|ю или у|יוּ|cube:🧊,flute:🪈,tube:🧪
ee|и (долгое)|אִי (ארוך)|tree:🌳,bee:🐝,sheep:🐑
ea|и (долгое)|אִי (ארוך)|sea:🌊,tea:🍵,leaf:🍃`],
  ['ph7', 'oo ai oa', 'Гласные парами', `
oo|у (долгое)|אוּ (ארוך)|moon:🌙,zoo:🦁,spoon:🥄
ai|эй|אֵיי|rain:🌧️,snail:🐌,train:🚂
ay|эй|אֵיי|play:🎮,day:🌞,tray:🍽️
oa|оу|אוֹ|boat:⛵,goat:🐐,coat:🧥
ow|оу (или ау)|אוֹ|snow:❄️,bow:🎀,cow:🐮
ou|ау|אַאוּ|house:🏠,mouse:🐭,cloud:☁️`],
  ['ph8', 'ar or er', 'Гласная с буквой r', `
ar|а (долгое)|אָר|car:🚗,star:⭐,shark:🦈
or|о (долгое)|אוֹר|fork:🍴,horse:🐴,corn:🌽
ir|ё|אֶר|bird:🐦,girl:👧,shirt:👕
ur|ё|אֶר|nurse:👩‍⚕️,turtle:🐢,purple:🟣
igh|ай|אַיי|night:🌙,light:💡,tights:🧦
oy|ой|אוֹי|boy:👦,toy:🧸,oyster:🦪`]
];
