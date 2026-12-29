export const MODES = [
  {id:'starter',salary:3000,fixed:1000,label:['Santai','Relaxed'],desc:['Lebih ruang untuk pilihan.','More room for choices.']},
  {id:'normal',salary:2000,fixed:750,label:['Standard','Standard'],desc:['Cabaran utama 30 hari.','The classic 30-day challenge.']},
  {id:'hard',salary:1500,fixed:850,label:['Ketat','Tight'],desc:['Setiap ringgit penting.','Every ringgit counts.']}
];
// [cash change, health change, happiness change, Malay option, English option]
const e=(emoji,cat,ms,en,md,ed,options)=>({emoji,cat,title:[ms,en],desc:[md,ed],options:options.map(([cash,h,m,ms,en])=>({cash,h,m,label:[ms,en]}))});
export const EVENTS = [
e('🛒',0,'Stok dapur kosong','Empty pantry','Gaji dah masuk. Apa rancangan makan untuk minggu ini?','Payday! What’s your food plan for the next week?',[
[-55,10,1,'Beli bahan, masak di rumah','Groceries and home cooking'],[-100,3,9,'Makanan siap untuk seminggu','Ready-made meals for the week'],[-23,-5,-4,'Beli sekadar cukup','Buy just the basics']]),
e('🚌',1,'Pergi kerja','Getting to work','Perjalanan hari ini sesak. Pilih pengangkutan.','The commute is busy today. Choose your ride.',[
[-8,0,0,'Naik bas dan tren','Bus and train'],[-28,1,7,'Tempah e-hailing','Book a ride'],[0,4,-3,'Tumpang kawan, jalan sedikit','Carpool and walk a little']]),
e('🍛',0,'Makan tengah hari','Lunch break','Rakan sekerja ajak makan di luar.','Your colleagues invite you out for lunch.',[
[-7,4,2,'Bawa bekal','Bring a packed lunch'],[-15,3,6,'Nasi campur bersama kawan','Rice and dishes with friends'],[-4,-4,-3,'Makan ringan sahaja','Just a light snack']]),
e('📱',1,'Data hampir habis','Almost out of data','Pakej internet perlu ditambah.','Your mobile data is running low.',[
[-20,0,0,'Tambah nilai asas','Basic top-up'],[-38,0,5,'Pakej lebih besar','Larger data plan'],[0,0,-5,'Guna Wi-Fi percuma dengan selamat','Use trusted free Wi-Fi']]),
e('🎬',2,'Malam jumaat','Friday plans','Kawan-kawan merancang keluar malam.','Friends are planning a night out.',[
[-12,0,6,'Lepak kedai mamak','Hang out at the mamak'],[-48,-2,13,'Wayang dan makan','Cinema and dinner'],[0,5,-2,'Rehat di rumah','Rest at home']]),
e('🧺',1,'Dobi hujung minggu','Weekend laundry','Baju kerja perlu dibasuh.','Your work clothes need washing.',[
[-12,0,1,'Dobi layan diri','Self-service laundry'],[-25,2,7,'Hantar dobi','Laundry service'],[-4,-1,-2,'Basuh sendiri','Wash at home']]),
e('💻',3,'Kerja sambilan','Side gig','Ada kerja kecil selepas waktu kerja.','A small freelance task is available after work.',[
[60,-6,-3,'Ambil tugasan penuh','Take the full task'],[25,-2,1,'Ambil tugasan pendek','Take the shorter task'],[0,6,6,'Rehat dan pulihkan tenaga','Rest and recharge']]),
e('🥣',0,'Sarapan sebelum kerja','Breakfast before work','Pagi ini anda bangun agak lewat.','You woke up a little late today.',[
[-5,5,0,'Sarapan ringkas berkhasiat','Simple nutritious breakfast'],[-13,3,6,'Sarapan di kafe','Cafe breakfast'],[0,-6,-3,'Tangguh makan','Put breakfast off']]),
e('🛠️',4,'Kenderaan bermasalah','Vehicle trouble','Kenderaan perlu diperiksa. Jangan abaikan tanda amaran.','Your vehicle needs attention. Don’t ignore a warning sign.',[
[-140,2,-3,'Baiki di bengkel','Repair at a workshop'],[-65,0,-3,'Guna pengangkutan alternatif sementara','Use alternate transport for now'],[-100,1,-1,'Dapatkan pemeriksaan dan baiki isu kecil','Get an inspection and minor repair']]),
e('🎁',2,'Hari lahir kawan','Friend’s birthday','Anda mahu meraikan hari istimewanya.','You want to celebrate a friend’s birthday.',[
[-10,0,7,'Buat kad dan hadiah kecil','Make a card and small gift'],[-45,0,12,'Kongsi hadiah dengan kawan','Chip in for a gift'],[0,0,3,'Ucap dan luangkan masa','Wish them and spend time together']]),
e('🌧️',1,'Hujan lebat','Heavy rain','Hujan turun ketika hendak pulang.','A downpour hits as you head home.',[
[-6,2,1,'Tunggu hujan reda, naik bas','Wait for the rain, take the bus'],[-23,2,6,'Naik e-hailing','Get a ride'],[-9,0,2,'Beli payung ringkas','Buy a simple umbrella']]),
e('🍜',0,'Makan malam','Dinner decision','Selepas hari yang panjang, apa pilihan anda?','After a long day, what’s for dinner?',[
[-9,5,1,'Masak hidangan mudah','Cook a simple meal'],[-21,0,8,'Pesan penghantaran','Order delivery'],[-6,1,-2,'Beli makanan bajet','Buy a budget meal']]),
e('🏠',2,'Masa bersama keluarga','Family time','Keluarga ajak berkumpul hujung minggu.','Family invites you to get together this weekend.',[
[-18,2,10,'Bawa makanan untuk dikongsi','Bring food to share'],[-40,2,14,'Belanja makan keluarga','Treat the family'],[0,1,5,'Luangkan masa di rumah','Spend time together at home']]),
e('💡',1,'Bil tambahan','Unexpected bill','Ada caj utiliti tambahan bulan ini.','An additional utility charge arrived this month.',[
[-45,0,-2,'Bayar sepenuhnya','Pay in full'],[-30,0,-3,'Semak dan bayar jumlah disahkan','Check and pay the verified portion'],[-35,0,0,'Minta penjelasan caj dan laraskan pelan','Ask about the charge and adjust plan']]),
e('🏃',3,'Jaga kesihatan','Look after yourself','Badan penat selepas dua minggu sibuk.','Two busy weeks have left you tired.',[
[0,9,5,'Jalan di taman dan tidur awal','Walk in the park and sleep early'],[-22,13,8,'Kelas senaman santai','Gentle exercise class'],[-12,3,5,'Minuman dan masa rehat','A drink and quiet time']]),
e('📦',3,'Jual barang terpakai','Sell unused items','Ada barang lama yang masih elok di rumah.','You have some useful items you no longer need.',[
[40,-2,3,'Senaraikan dan hantar satu barang','List and deliver one item'],[15,0,1,'Jual kepada kenalan','Sell to someone you know'],[0,1,5,'Simpan atau sumbang secara percuma','Keep it or donate it']]),
e('🦷',4,'Temujanji kesihatan','Health appointment','Anda perlu menyediakan bajet untuk pemeriksaan.','You need to budget for a check-up.',[
[-55,12,2,'Pemeriksaan asas','Basic check-up'],[-95,15,3,'Pemeriksaan lebih lengkap','More comprehensive check-up'],[-25,8,1,'Cari pilihan klinik mampu milik','Find an affordable clinic option']]),
e('👟',1,'Kasut dah lusuh','Worn-out shoes','Kasut kerja anda semakin tidak selesa.','Your work shoes are getting uncomfortable.',[
[-35,4,0,'Baiki kasut','Repair the shoes'],[-80,7,8,'Beli kasut asas baharu','Buy new basic shoes'],[0,-3,-3,'Guna kasut ganti di rumah','Use spare shoes at home']]),
e('☕',0,'Petang mengantuk','Afternoon slump','Perlu sedikit tenaga untuk teruskan hari.','You need a little energy to get through the day.',[
[-3,3,1,'Air dan rehat sekejap','Water and a short break'],[-8,1,5,'Kopi kedai biasa','Coffee from a local shop'],[-17,0,9,'Minuman kafe istimewa','Special cafe drink']]),
e('⚽',2,'Malam perlawanan','Match night','Pasukan kegemaran anda bermain malam ini.','Your favourite team is playing tonight.',[
[-12,-1,10,'Tonton di mamak','Watch at the mamak'],[-38,-2,14,'Keluar dengan kawan ramai','Join a big night out'],[0,4,5,'Tonton di rumah','Watch at home']]),
e('📚',3,'Belajar kemahiran','Learn a skill','Ada peluang belajar sesuatu yang berguna.','A useful learning opportunity comes up.',[
[-15,0,7,'Kursus murah','Low-cost course'],[-45,-2,10,'Bengkel praktikal','Practical workshop'],[0,-1,4,'Belajar dengan bahan percuma','Learn from free resources']]),
e('🍉',0,'Stok dapur habis lagi','Pantry refill','Sudah tiba masa tambah bahan makanan.','Time to top up your groceries.',[
[-46,9,1,'Beli barang asas dan sayur','Buy staples and vegetables'],[-75,5,8,'Beli makanan mudah dimasak','Buy convenient groceries'],[-26,-2,-2,'Beli sedikit ikut keperluan','Buy a smaller refill']]),
e('🔋',4,'Telefon buat hal','Phone problem','Telefon masih boleh digunakan, tetapi bateri cepat habis.','Your phone still works, but the battery drains quickly.',[
[-65,0,5,'Tukar bateri jika sesuai','Replace battery if suitable'],[-19,0,1,'Guna kabel pengecas yang ada','Use your existing charger and spare cable'],[0,0,-4,'Kurangkan penggunaan dan rancang baiki','Limit usage and plan a repair']]),
e('🧾',3,'Bayaran balik kecil','Small reimbursement','Anda boleh tuntut belanja kerja yang layak dengan resit.','You can claim eligible work expenses with receipts.',[
[35,0,3,'Sediakan resit dan hantar tuntutan','Submit receipts and a claim'],[15,0,1,'Tuntut resit yang mudah dicari','Claim the easy-to-find receipts'],[0,2,0,'Tiada tuntutan hari ini','Skip the claim today']]),
e('🥘',0,'Jemputan potluck','Potluck invite','Jiran ajak makan bersama.','Neighbours invite you to a potluck.',[
[-12,3,10,'Masak dan bawa makanan','Cook something to share'],[-28,1,12,'Beli makanan untuk dikongsi','Buy food to share'],[-5,1,5,'Bawa minuman ringkas','Bring a simple drink']]),
e('🌿',3,'Cuti sehari','A day off','Anda boleh pilih cara untuk berehat.','You can choose how to recharge.',[
[0,10,7,'Piknik di taman','Picnic in the park'],[-28,8,13,'Keluar berjalan-jalan','Take a day trip'],[30,-5,-3,'Ambil kerja sambilan ringan','Take a small side job']]),
e('🎒',1,'Keperluan harian','Everyday essentials','Barang penjagaan diri perlu ditambah.','Your personal care supplies need topping up.',[
[-18,6,1,'Beli produk asas','Buy basic products'],[-35,7,6,'Beli pilihan premium','Buy premium options'],[-11,3,-1,'Beli pek kecil','Buy a small pack']]),
e('💬',2,'Kawan perlukan bantuan','A friend needs help','Kawan perlukan teman dan sedikit bantuan.','A friend needs company and a little help.',[
[0,0,7,'Luangkan masa dan dengar','Spend time and listen'],[-15,0,9,'Kongsi makan dan bantu','Share a meal and help'],[-30,0,11,'Bantu dengan belanja mampu milik','Offer affordable practical help']]),
e('📅',0,'Esok belum gaji','Payday is almost here','Baki dapur tinggal untuk dua hari.','Your groceries will last only two more days.',[
[-10,4,0,'Masak baki bahan dan tambah sedikit','Cook remaining food and top up'],[-24,3,6,'Makan luar sederhana','Eat out modestly'],[-7,-1,-1,'Makan bajet ringkas','Simple budget meal']]),
e('🎉',2,'Hari terakhir!','Last day!','Anda sampai ke penghujung bulan. Bagaimana mahu meraikannya?','You made it to the end of the month. How will you celebrate?',[
[-15,4,9,'Makan kegemaran secara sederhana','Enjoy a modest favourite meal'],[-50,1,15,'Raikan dengan kawan-kawan','Celebrate with friends'],[0,6,3,'Rehat, semak bajet dan simpan baki','Rest, review budget and keep the balance']])
,
e('🥬',0,'Promosi pasar basah','Wet market deals','Penjual menawarkan harga jika beli bahan untuk beberapa hidangan.','A vendor offers a deal on ingredients for several meals.',[
[-30,6,2,'Beli sayur dan protein ikut pelan','Buy vegetables and protein to plan'],[-55,8,6,'Ambil pakej lebih banyak','Buy the larger bundle'],[-15,-1,0,'Beli hanya untuk hari ini','Buy only for today']]),
e('🥪',0,'Makan di pejabat','Office lunch','Masa rehat singkat dan kantin sibuk.','Lunch break is short and the canteen is busy.',[
[-8,4,1,'Sandwic dan buah','Sandwich and fruit'],[-17,2,6,'Makanan di kafe berdekatan','Nearby cafe meal'],[-4,-3,-1,'Snek ringkas','A quick snack']]),
e('🍗',0,'Pasar malam','Night market','Gerai makanan wangi dan meriah. Berapa mahu belanja?','The night market smells amazing. How much will you spend?',[
[-12,3,6,'Pilih satu hidangan utama','Choose one main meal'],[-30,-1,10,'Cuba beberapa makanan','Try several snacks'],[-6,0,2,'Beli bahan untuk masak','Buy ingredients to cook']]),
e('🍚',0,'Lebihan makanan semalam','Leftovers from yesterday','Ada makanan yang disimpan dengan selamat dan masih elok.','You have safely stored leftovers that are still good to eat.',[
[0,5,1,'Panaskan dan tambah sayur','Reheat and add vegetables'],[-9,4,4,'Tambah lauk baharu','Add a fresh side dish'],[-22,2,7,'Makan di luar','Eat out']]),
e('🥚',0,'Menu bajet','Budget-friendly menu','Pilih hidangan ringkas untuk beberapa hari.','Plan a simple menu for the next few days.',[
[-20,5,0,'Telur, nasi dan sayur','Eggs, rice and vegetables'],[-36,7,5,'Tambah ayam dan buah','Add chicken and fruit'],[-52,3,9,'Beli hidangan siap','Buy ready-made meals']]),
e('🚆',1,'Kad perjalanan','Travel pass','Kad pengangkutan hampir kosong.','Your transit card is almost empty.',[
[-18,0,1,'Tambah nilai mengikut perjalanan','Top up for planned trips'],[-35,0,5,'Tambah untuk beberapa perjalanan','Top up for several trips'],[0,3,-3,'Tumpang kawan dan berjalan','Carpool and walk']]),
e('🧴',1,'Barang rumah habis','Household supplies','Sabun, pencuci dan tisu perlu diganti.','Soap, detergent and tissues are running low.',[
[-24,4,1,'Beli produk asas','Buy essentials'],[-45,5,5,'Ambil pek keluarga','Buy family packs'],[-13,2,-1,'Ganti yang paling diperlukan','Replace what is most needed']]),
e('🧺',1,'Kedai dobi penuh','Laundry queue','Dobi biasa penuh untuk hujung minggu.','Your usual laundry is full this weekend.',[
[-11,-1,0,'Cuba dobi lain','Try another laundrette'],[-22,2,5,'Perkhidmatan ambil dan hantar','Pickup and delivery'],[-3,-2,-2,'Cuci pakaian sendiri','Wash clothes yourself']]),
e('🔌',1,'Caj elektrik','Electricity charge','Penggunaan elektrik lebih tinggi daripada biasa.','Electricity use was higher than usual.',[
[-39,0,-2,'Bayar caj dan semak penggunaan','Pay and review usage'],[-24,1,-1,'Semak jumlah dan guna pelan jimat','Review and use a savings plan'],[-50,0,2,'Bayar dan beli pemasa soket','Pay and buy a socket timer']]),
e('🧹',1,'Bilik perlu dikemas','Room cleanup','Bilik anda perlu disusun dan dibersihkan.','Your room needs sorting and cleaning.',[
[-8,2,2,'Beli alat asas untuk kemas sendiri','Buy basics and clean it yourself'],[-35,3,7,'Kongsi kos bantuan pembersihan','Share the cost of cleaning help'],[0,-1,2,'Guna alat sedia ada','Use existing supplies']]),
e('🎈',2,'Kenduri saudara','Family gathering','Saudara menjemput anda ke majlis kecil.','A relative invites you to a small celebration.',[
[-15,0,9,'Datang dan bawa buah','Attend and bring fruit'],[-45,0,13,'Bawa hadiah dan makanan','Bring a gift and food'],[0,1,4,'Bantu persediaan dan luangkan masa','Help prepare and spend time']]),
e('🎮',2,'Malam permainan','Game night','Kawan-kawan mengajak bermain bersama.','Friends invite you to play games together.',[
[0,3,7,'Main permainan percuma di rumah','Play free games at home'],[-18,-1,10,'Pergi ke kafe permainan','Visit a gaming cafe'],[-8,0,6,'Bawa snek untuk dikongsi','Bring snacks to share']]),
e('🏸',2,'Badminton petang','Evening badminton','Ada slot badminton dengan rakan.','Friends have a badminton court slot.',[
[-12,7,9,'Kongsi sewa gelanggang','Split court rental'],[-25,8,12,'Main dan makan bersama','Play and eat together'],[0,4,2,'Senaman percuma di taman','Free exercise in the park']]),
e('🌊',2,'Jalan-jalan cuti','Holiday outing','Kawan cadangkan berjalan-jalan di hujung minggu.','A friend suggests a weekend outing.',[
[-15,2,7,'Pilih taman atau tempat percuma','Pick a park or a free attraction'],[-52,1,13,'Ikut rancangan lawatan penuh','Join the full outing'],[0,4,2,'Rehat di rumah','Rest at home']]),
e('☕',2,'Reunion kecil','Small reunion','Kawan lama mahu jumpa semula.','An old friend wants to catch up.',[
[-9,0,8,'Jumpa di kedai kopi biasa','Meet at a local coffee shop'],[-31,0,12,'Makan bersama','Share a meal'],[0,0,5,'Panggilan video','Video call']]),
e('📸',3,'Tugasan foto produk','Product photo gig','Perniagaan kecil memerlukan beberapa foto produk.','A small business needs a few product photos.',[
[65,-5,-2,'Buat tugasan lengkap','Do the full task'],[30,-2,2,'Buat tugasan pendek','Do a shorter task'],[0,5,4,'Tolak dan rehat','Decline and rest']]),
e('🧑‍🏫',3,'Tolong ajar kemahiran','Teach a skill','Seorang kenalan meminta sesi tunjuk ajar asas.','An acquaintance asks for a short skills lesson.',[
[40,-2,4,'Buat sesi berbayar','Give a paid session'],[15,-1,5,'Sesi pendek dengan bayaran kecil','Short session for a small fee'],[0,0,6,'Bantu secara sukarela','Help as a volunteer']]),
e('🧵',3,'Baiki barang kecil','Repair a small item','Anda pandai membaiki barangan mudah dan ada permintaan.','You can mend simple items and have a request.',[
[35,-3,2,'Ambil kerja kecil berbayar','Take a small paid job'],[12,-1,4,'Bantu satu kerja ringkas','Help with a quick job'],[0,4,4,'Simpan tenaga untuk kerja esok','Save energy for tomorrow']]),
e('💼',3,'Kerja lebih masa','Overtime opportunity','Ada pilihan untuk mengambil masa kerja tambahan.','You have the option to pick up extra work hours.',[
[75,-8,-4,'Ambil syif tambahan','Take the extra shift'],[30,-3,0,'Ambil separuh syif','Take part of the shift'],[0,7,6,'Pilih masa rehat','Choose rest time']]),
e('🎨',3,'Jual hasil kraf','Sell a craft item','Ada pembeli berminat dengan hasil kerja tangan anda.','Someone is interested in your handmade item.',[
[45,-4,4,'Siapkan satu pesanan','Finish one order'],[20,-1,3,'Jual barang yang siap','Sell an existing item'],[0,3,5,'Teruskan hobi tanpa jualan','Enjoy the hobby without selling']]),
e('🪫',4,'Power bank rosak','Broken power bank','Alat pengecas mudah alih sudah tidak berfungsi.','Your portable charger has stopped working.',[
[-25,0,1,'Ganti dengan model asas','Replace with a basic model'],[-55,0,5,'Beli model lebih tahan','Buy a more durable model'],[0,0,-3,'Guna soket di rumah dan pejabat','Use sockets at home and work']]),
e('👓',4,'Cermin mata longgar','Loose glasses','Cermin mata perlu diservis supaya selesa.','Your glasses need servicing to feel comfortable.',[
[-15,4,1,'Minta pembaikan kecil','Get a minor repair'],[-45,7,5,'Ganti bahagian yang perlu','Replace the necessary parts'],[-5,2,-1,'Dapatkan pelarasan asas','Get a basic adjustment']]),
e('🧊',4,'Peti sejuk tidak sejuk','Fridge trouble','Peti sejuk perlu diperiksa, dan makanan perlu disimpan dengan selamat.','Your fridge needs checking, and food must be stored safely.',[
[-115,0,-2,'Panggil juruteknik','Call a technician'],[-65,1,-4,'Atur pemeriksaan dan simpan makanan secara selamat','Arrange an inspection and safe food storage'],[-145,2,0,'Bayar servis dan ganti bahagian kecil','Pay for service and a minor part']]),
e('🌧️',4,'Payung dah rosak','Broken umbrella','Payung rosak pada musim hujan.','Your umbrella broke during the rainy season.',[
[-16,1,2,'Beli payung asas','Buy a basic umbrella'],[-36,2,5,'Beli payung lebih kukuh','Buy a sturdier umbrella'],[0,0,-2,'Guna baju hujan yang ada','Use your existing raincoat']]),
e('🔑',4,'Kunci hilang','Lost key','Anda perlu mendapatkan kunci ganti dengan selamat.','You need to get a replacement key safely.',[
[-35,0,-1,'Tempah kunci ganti daripada tukang kunci','Get a locksmith replacement'],[-70,0,2,'Ganti kunci dan semak keselamatan','Replace the lock and check security'],[-12,0,0,'Ambil kunci simpanan dan buat salinan','Collect spare key and make a copy']])

];
export const CATS=[['Makanan','Food'],['Keperluan','Essentials'],['Sosial','Social'],['Peluang','Opportunity'],['Kejutan','Surprise']];
const clamp=(v)=>Math.max(0,Math.min(100,v));
export const LEGACY_SCHEDULE=Object.freeze(Array.from({length:30},(_,i)=>i));
// A balanced monthly deck: fixed opening, mid-month and final scenes; each regular slot
// draws a distinct event from its category. Store the explicit itinerary.
export function createSchedule(seed) {
 let random=()=>Math.random();
 if(seed!==undefined){
  let x=seed>>>0;
  random=()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
 }
 const anchors=new Set([0,14,28,29]);
 const deck=Array.from({length:5},(_,cat)=>EVENTS.map((e,i)=>({e,i})).filter(({e,i})=>e.cat===cat&&!anchors.has(i)).map(({i})=>i));
 const mix=(list)=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list};
 deck.forEach(mix);
 return LEGACY_SCHEDULE.map(i=>anchors.has(i)?i:deck[EVENTS[i].cat].pop());
}
export function validSchedule(schedule){
 return Array.isArray(schedule)&&schedule.length===30&&schedule[0]===0&&schedule[29]===29&&new Set(schedule).size===30&&schedule.every((id,i)=>Number.isInteger(id)&&EVENTS[id]&&EVENTS[id].cat===EVENTS[i].cat);
}
export function getEvent(state,day=state.day){return EVENTS[state.schedule[day-1]];}
export const newGame=(modeId='normal',schedule=createSchedule())=>{
 const mode=MODES.find(m=>m.id===modeId);
 if(!mode||!validSchedule(schedule))throw new Error('Unknown mode or invalid schedule');
 return {v:2,mode:modeId,schedule:[...schedule],day:1,cash:mode.salary-mode.fixed,health:75,happy:75,history:[],phase:'choice'};
};
export function choice(state,index){
 if(state.phase!=='choice'||!Number.isInteger(index)||index<0||index>2)throw new Error('Invalid choice');
 const event=getEvent(state),opt=event.options[index];
 const next={...state,cash:state.cash+opt.cash,health:clamp(state.health+opt.h),happy:clamp(state.happy+opt.m),phase:'review',history:[...state.history,{day:state.day,index,cash:opt.cash,h:opt.h,m:opt.m,balance:state.cash+opt.cash}]};
 return next;
}
export function advance(state){
 if(state.phase!=='review')throw new Error('Invalid advance');
 return {...state,phase:state.day===30?'end':'choice',day:state.day===30?30:state.day+1};
}
export function summary(s){
 const mode=MODES.find(m=>m.id===s.mode);
 const savingsRatio=s.cash/mode.salary;
 const score=Math.round(Math.max(0,Math.min(100, savingsRatio*150+40))*0.5+s.health*0.25+s.happy*0.25);
 const rank=s.cash<0?['Cuba Lagi','Try Again']:s.health<40||s.happy<40?['Cari Keseimbangan','Find Balance']:score>=85?['Raja Bajet','Budget Champion']:score>=70?['Bijak Berbelanja','Smart Spender']:['Survivor Gaji','Payday Survivor'];
 return {score,rank,spent:mode.fixed+s.history.reduce((n,i)=>n+Math.max(0,-i.cash),0),earned:s.history.reduce((n,i)=>n+Math.max(0,i.cash),0)};
}
export function restore(raw){
 try{
  let s=JSON.parse(raw);
  if(![1,2].includes(s.v)||!MODES.some(m=>m.id===s.mode)||!Array.isArray(s.history)||s.history.length>30||!['choice','review','end'].includes(s.phase))return null;
  const schedule=s.v===1?LEGACY_SCHEDULE:s.schedule;
  if(!validSchedule(schedule))return null;
  let rebuilt=newGame(s.mode,schedule);
  for(let i=0;i<s.history.length;i++){
    if(s.history[i].day!==i+1) return null;
    rebuilt=choice(rebuilt,s.history[i].index);
    if(i<s.history.length-1||s.phase!=='review')rebuilt=advance(rebuilt);
  }
  return rebuilt.phase===s.phase&&rebuilt.day===s.day?rebuilt:null;
 }catch{return null}
}
