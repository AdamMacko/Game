{
const KEY="kar-hra-1",app=document.getElementById("app");
const T=["Dostaň niekoho do smiechu, kým sa číta čierna karta.","Prinúť niekoho povedať slovo „fuj“.","Presvedč aspoň dvoch, že najhoršia karta je tvoja, hoci nie je.","Štrngni si s troma ľuďmi bez toho, aby si povedal prečo.","Nech ti niekto povie, že si odporný.","Dostaň niekoho k tomu, aby hovoril o svojom ex.","Vstaň a daj prípitok na nebohého. Niekto sa musí pridať.","Nech ti niekto podá niečo zo stola dvakrát za kolo.","Nenápadne vypi glg z cudzieho pohára.","Nech aspoň dvaja zopakujú po tebe to isté slovo.","Prinúť niekoho vstať zo stoličky.","Povedz kompliment najopitejšiemu a nech ti poďakuje.","Nech sa ti niekto pozerá do očí päť sekúnd.","Presvedč niekoho, že si nepočul, a nech ti zopakuje kartu dvakrát."];
const CURSES=["Hovoríš len šeptom.","Pred každým glgom poďakuješ nebohému.","Karty čítaš hlasom farára.","Každú vetu končíš slovom „amen“.","Piješ len ľavou rukou.","Nesmieš povedať nikoho meno. Kto ťa načape, rozdá ti glg.","Hovoríš o sebe v tretej osobe.","Keď sa niekto zasmeje, musíš sa prežehnať.","Po každom kole objímeš suseda sprava.","Každému vykáš. Aj psovi.","Vždy, keď niekto vstane, vstaneš aj ty.","Nesmieš sa smiať. Za každý smiech glg.","Do záchodu chodíš len s oznámením pre celý stôl.","Na otázky odpovedáš len otázkou."];
const EV=[
{f:"shift",n:"Dedičské konanie",t:"Každý si posunul celú ruku kariet o hráča ďalej."},
{f:"new",n:"Jarné upratovanie",t:"Všetci živí dostali úplne nové karty."},
{f:"double",n:"Masový hrob",t:"Najhoršia karta stojí v tomto kole dva životy."},
{f:"free",n:"Boží odpust",t:"V tomto kole najhoršia karta život nestojí."},
{f:"heal",n:"Zmŕtvychvstanie",t:"Víťaz kola si zapáli jednu sviečku navyše."},
{f:"",n:"Minúta ticha",t:"Kým koluje mobil, nikto nehovorí. Kto sa ozve, pije."},
{f:"",n:"Kázeň",t:"Všetky karty tohto kola číta jeden človek hlasom farára."},
{f:"",n:"Slepý smútok",t:"Keď sa čítajú karty, všetci okrem čítajúceho majú zavreté oči. Kto pozrie, pije."}];
const BOTS=["Miro","Zuza","Jožko","Evka","Feri"];
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const rnd=a=>a[Math.random()*a.length|0];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let S={ph:"home"},names=load(KEY+"-mena")||["","",""];
let own={b:"",w:"",...load(KEY+"-vlastne")},opt={l:3,bet:true,will:true,speech:true,ev:true,...load(KEY+"-volby")};
let seen={b:[],w:[],...load(KEY+"-videne")},tick=0;

const lines=t=>[...new Set(t.split("\n").map(x=>x.trim().slice(0,160)).filter(Boolean))];
const allW=()=>[...new Set([...lines(own.w),...CARDS_W])];
const allB=()=>[...new Set([...lines(own.b).map(x=>/_{2,}/.test(x)?x.replace(/_{2,}/,"______"):x+" ______."),...CARDS_B])];
// Berie sa z konca, takže nevidené karty idú prvé
const deckOf=(all,k)=>{const s=new Set(seen[k]);return [...mix(all.filter(x=>s.has(x))),...mix(all.filter(x=>!s.has(x)))]};
const mark=(k,x,all)=>{if(!seen[k].includes(x))seen[k].push(x);if(seen[k].length>=all().length)seen[k]=[]};
const alive=()=>S.p.map((_,i)=>i).filter(i=>S.p[i].l>0);
const N=i=>esc(S.p[i].n);
const draw=()=>{if(!S.deck.length){S.deck=mix(S.disc);S.disc=[]}const c=S.deck.pop();mark("w",c,allW);return c};
const O=()=>S.o||opt;
const hurt=i=>{const p=S.p[i];if(p.l<1||alive().length<2)return;if(!--p.l){p.h=0;p.k="";S.log.push(N(i)+" je nebohý. Všetci si štrngnú na jeho pamiatku.");if(S.mode!="solo")S.dq.push(i)}};

function start(mode,list){
  S={mode,r:0,o:mode=="solo"?{...opt,will:false,speech:false}:{...opt},deck:deckOf(allW(),"w"),disc:[],bl:deckOf(allB(),"b"),dq:[],p:list.map((n,i)=>({n,bot:mode=="solo"&&i>0,l:opt.l,h:0,k:"",c:[]}))};
  S.p.forEach(p=>{for(let k=0;k<7;k++)p.c.push(draw())});
  round();
}
function round(){
  const a=alive();
  if(a.length<2){S.champ=a[0];S.win="";S.ph="over";return}
  S.r++;S.fin=a.length==2;S.log=[];S.plays=[];S.dq=[];S.best=S.worst=S.acc=null;S.trd=false;S.draft="";S.swap=S.bet=false;S.vt={};S.p.forEach(p=>p.sw=0);
  if(!S.bl.length)S.bl=mix(allB());
  S.black=S.bl.pop();mark("b",S.black,allB);
  S.tr=S.mode!="solo"&&!S.fin?{i:rnd(a),t:rnd(T)}:null;
  S.ev=null;
  if(O().ev&&!S.fin&&S.r%3==0){
    S.ev=rnd(EV.filter(e=>e.f||S.mode!="solo"));
    if(S.ev.f=="shift"){const h=a.map(i=>S.p[i].c);a.forEach((i,k)=>S.p[i].c=h[(k+h.length-1)%h.length])}
    if(S.ev.f=="new")a.forEach(i=>newHand(S.p[i]));
  }
  S.q=mix(a.filter(i=>!S.p[i].bot));
  if(S.ev)S.ph="event";else turn();
}
function newHand(p){const o=p.c;p.c=o.map(draw);S.disc.push(...o)}
function turn(){
  if(S.q.length){S.ph=S.mode=="pass"?"pass":"pick";return}
  alive().filter(i=>S.p[i].bot).forEach(i=>put(i,Math.random()*7|0,O().bet&&!S.fin&&Math.random()<.12));
  S.plays=mix(S.plays);S.vt={};S.ph="table";
}
function put(i,k,bet){const c=S.p[i].c[k];S.plays.push({w:i,t:c,bet:!!bet});S.p[i].c[k]=draw();S.disc.push(c)}
function tally(pick,ban){
  const v=S.plays.map(()=>0);v[pick]+=1.1;
  S.p.forEach((p,i)=>{if(p.bot){const o=S.plays.map((_,k)=>k).filter(k=>k!==ban&&S.plays[k].w!==i);if(o.length)v[rnd(o)]++}});
  return v.indexOf(Math.max(...v));
}
function vote(k){
  if(S.best===null){
    S.best=S.mode=="solo"?tally(k,-1):k;
    if(S.fin){S.champ=S.plays[S.best].w;S.win=S.plays[S.best].t;S.ph="over"}
    return;
  }
  S.worst=S.mode=="solo"?tally(k,S.best):k;S.ph="accuse";
}
function settle(acc,sus){
  const b=S.plays[S.best],x=S.plays[S.worst],w=b.w,c=x.w,f=S.ev?.f;
  S.log.push(N(w)+" vyhráva kolo a rozdáva 3 glgy.");
  if(b.bet){S.p[w].l++;S.log.push(N(w)+" si stavil život a vyhral ďalšiu sviečku.")}
  if(f=="heal"){S.p[w].l++;S.log.push("Zmŕtvychvstanie: "+N(w)+" má život navyše.")}
  if(f=="free")S.log.push("Najhoršia karta patrí hráčovi "+N(c)+", ale má odpustené.");
  else{S.log.push("Najhoršia karta patrí hráčovi "+N(c)+". Dole "+(f=="double"?"dva životy.":"jeden život."));hurt(c);if(f=="double")hurt(c)}
  if(x.bet){S.log.push(N(c)+" si na tú hrôzu ešte aj stavil. Dole ďalší život.");hurt(c)}
  S.plays.forEach(y=>{if(y.bet&&y!==b&&y!==x)S.log.push(N(y.w)+" si stavil a skončil v strede. Pije 2 glgy.")});
  if(acc!==null){
    const p=S.p[acc];
    if(sus===c){
      S.log.push(N(acc)+" udáva správne. "+N(c)+" stráca ďalší život.");hurt(c);
      if(p.l<1&&++p.h>1){p.l=1;p.h=0;S.log.push(N(acc)+" má druhý správny tip a vstáva z mŕtvych.")}
    }else if(p.l>0){S.log.push(N(acc)+" udáva: "+N(sus)+". Vedľa, život stráca udavač.");hurt(acc)}
    else S.log.push(N(acc)+" z hrobu tipuje vedľa.");
  }
  S.ph="result";
}
function botAcc(){
  const c=S.plays[S.worst].w,o=S.p.map((_,i)=>i).filter(i=>S.p[i].bot&&i!==c);
  if(!o.length||Math.random()>.4)return settle(null,null);
  const a=rnd(o);settle(a,rnd(S.plays.map(x=>x.w).filter(i=>i!==a)));
}
// Po kole: každý nový nebožtík má reč, potom závet
function after(){
  while(S.dq.length){
    const i=S.dq[0],p=S.p[i];
    if(p.l<1&&O().speech&&!p.sp){p.sp=true;S.ph="speech";return}
    if(p.l<1&&O().will&&alive().length>1&&!p.wd){p.wd=true;S.kl=mix(CURSES).slice(0,3);S.kc=null;S.ph="will";return}
    S.dq.shift();
  }
  round();
}

const candle=on=>`<svg width="13" height="26" viewBox="0 0 13 26" aria-hidden="true">${on?'<path d="M6.5 0Q12 6 6.5 10Q1 6 6.5 0" fill="#ffcf4a"/>':''}<rect x="3" y="11" width="7" height="15" rx="1" fill="${on?'#fffdf8':'#8b3b57'}"/></svg>`;
const who=()=>`<ul class="who">${S.p.map((p,i)=>`<li><span class="${p.l?'':'dead'}">${N(i)}${S.on&&!S.on.includes(i)?' <span class="small">(mimo)</span>':''}</span><span role="img" aria-label="Životy: ${p.l}">${p.l>5?candle(1)+" "+p.l:Array.from({length:Math.max(O().l||3,p.l)},(_,k)=>candle(k<p.l)).join("")}</span></li>`).join("")}</ul>${S.p.some(p=>p.k&&p.l)?`<div class="note"><b>Kliatby</b>${S.p.map((p,i)=>p.k&&p.l?`<div><b>${N(i)}:</b> <span class="curse">${p.k}</span></div>`:"").join("")}</div>`:""}`;
// V hre cez mobily vidí ovládanie len hostiteľ (alebo ten, komu to patrí)
const ctl=(h,ok=S.me===0,m="Pokračuje hostiteľ.")=>S.mode!="net"||ok?h:`<p class="note small">${m}</p>`;
const black=()=>`<div class="parte">${esc(S.black)}</div>`;
const filled=t=>{const a=S.black.split("______");return `<div class="parte">${esc(a[0])}<span style="color:var(--fire)">${esc(t)}</span>${esc(a[1])}</div>`};
const evn=()=>S.ev?`<div class="note"><b>${S.ev.n}.</b> ${S.ev.t}</div>`:"";
const btn=(a,v,t,c="",x="")=>`<button data-a="${a}" data-v="${v}" class="${c}" ${x}>${t}</button>`;
const chk=(k,t)=>`<label class="opt"><input type="checkbox" id="o-${k}" data-o="${k}" ${opt[k]?"checked":""}><span>${t}</span></label>`;
const art=`<svg class="art" viewBox="0 0 400 250" role="img" aria-label="Z truhly trčí ruka s pohárikom">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8e1b43"/><stop offset="1" stop-color="#64102f"/></linearGradient></defs>
<rect width="400" height="250" fill="url(#g)"/><circle cx="205" cy="88" r="84" fill="#b32d55"/>
<path d="M0 216H400V250H0Z" fill="#3f0820"/>
<g><rect x="40" y="110" width="20" height="106" fill="#fffdf8"/><rect x="53" y="110" width="7" height="106" fill="#dcc3c2"/><path d="M50 66Q70 92 50 108Q30 92 50 66" fill="#ffcf4a"/><path d="M50 84Q58 97 50 106Q42 97 50 84" fill="#fffdf8"/></g>
<g><rect x="342" y="134" width="20" height="82" fill="#fffdf8"/><rect x="355" y="134" width="7" height="82" fill="#dcc3c2"/><path d="M352 92Q372 117 352 132Q332 117 352 92" fill="#ffcf4a"/><path d="M352 109Q360 121 352 130Q344 121 352 109" fill="#fffdf8"/></g>
<path d="M84 150L118 130H300L322 150Z" fill="#170a0f"/>
<path d="M182 150L188 88H220L228 150Z" fill="#170a0f"/><rect x="185" y="82" width="38" height="13" rx="3" fill="#fffdf8"/>
<path d="M188 83V54Q188 42 200 42H216Q226 42 224 56L220 83Z" fill="#c9d3b4"/><path d="M210 83L215 42Q226 42 224 56L220 83Z" fill="#a2b08d"/>
<path d="M184 16H226L220 62H190Z" fill="#fffdf8" opacity=".45"/><path d="M187 32H224L220 60H190Z" fill="#ffcf4a"/>
<path d="M183 48Q205 42 228 48V56Q205 51 183 57ZM184 60Q205 54 227 60V68Q205 63 185 69Z" fill="#c9d3b4"/>
<path d="M76 150H330L306 226H100Z" fill="#a4582f"/><path d="M76 150H330L325 166H81Z" fill="#c97b45"/><path d="M96 212H310L306 226H100Z" fill="#743717"/>
<path d="M197 172H209V184H221V194H209V216H197V194H185V184H197Z" fill="#ffcf4a"/>
</svg>`;

const V={
home(){const g=load(KEY);return `${art}<h1>Kar</h1><p>Najhoršia karta vyhráva. Druhá najhoršia ťa zabije.</p>
${g?.p&&g.ph!="over"?btn("resume","","Pokračovať v rozohratej hre","go"):""}
${btn("host","","Hrať cez mobily, každý na svojom","go")}
${btn("setup","","Hrať v partii, jeden mobil koluje")}
${btn("solo","","Skúsiť sám proti piatim botom")}
${btn("joinc","","Pripojiť sa kódom")}
${btn("cards","","Pridať vlastné karty")}
<p class="small" style="margin-top:14px">V balíku je ${allB().length} čiernych a ${allW().length} bielych kariet. Hra si pamätá, čo už padlo, a dáva najprv nové.</p>
<div class="note"><p><b>Ako sa hrá</b></p><ol class="log"><li>Každý tajne doplní čiernu kartu. Keď si veríš, staviš na ňu život.</li><li>Hlasuje sa o najlepšej a najhoršej. Víťaz rozdá 3 glgy, posledný stráca sviečku.</li><li>Tipni, kto hodil tú najhoršiu. Trafíš, zhasne mu ďalšia. Netrafíš, zhasne tebe.</li><li>V partii má jeden hráč tajnú úlohu. Keď ju splní, ukradne život víťazovi.</li><li>Každé tretie kolo príde udalosť, ktorá zmení pravidlá.</li><li>Kto zomrie, má 20 sekúnd na pohrebnú reč. Keď nerozosmeje stôl, odkáže niekomu kliatbu.</li><li>Nebohí hlasujú a udávajú ďalej. Dva správne tipy a sú späť.</li><li>Poslední dvaja dopĺňajú z hlavy.</li></ol></div>
<p class="small">Len pre dospelých. Glgy sú dobrovoľné, platí aj kofola.</p>`},
cards(){return `<h2>Vlastné karty</h2><p>Jedna karta na riadok. Pridajú sa do novej hry a prídu medzi prvými, kým sú nové.</p>
<label for="ow"><b>Biele, odpovede</b></label><textarea id="ow" data-c="w" placeholder="Jožkova bývalá na záchode">${esc(own.w)}</textarea>
<label for="ob"><b>Čierne, medzeru označ ako ___</b></label><textarea id="ob" data-c="b" placeholder="Na poslednej chate nás zachránil(a) ___.">${esc(own.b)}</textarea>
${btn("home","","Uložené, späť","go")}<p class="small" style="margin-top:14px">Videl si už ${seen.w.length} z ${allW().length} bielych kariet.</p>${btn("forget","","Zamiešať všetko odznova")}`},
setup(){return `<h2>Kto prišiel na kar?</h2><p>3 až 10 ľudí.</p>${names.map((n,i)=>`<input id="m${i}" data-n="${i}" maxlength="14" autocomplete="off" aria-label="Hráč ${i+1}" placeholder="Hráč ${i+1}" value="${esc(n)}">`).join("")}
<div class="grid">${btn("add","","Pridať hráča","",names.length>9?"disabled":"")}${btn("rem","","Ubrať","",names.length<4?"disabled":"")}</div>
<div class="note"><b>Počet životov</b><div class="seg">${[2,3,4,5].map(n=>btn("lives",n,n,opt.l==n?"on":"",`aria-pressed="${opt.l==n}"`)).join("")}</div>${chk("bet","Stávky na vlastnú kartu")}${chk("speech","Pohrebná reč")}${chk("will","Závet a kliatby")}${chk("ev","Udalosť každé tretie kolo")}</div>
${btn("party","","Zapáliť sviečky","go")}${btn("home","","Späť")}`},
event(){return `<p class="small">Kolo ${S.r}</p><h2>${S.ev.n}</h2><p>${S.ev.t}</p>${ctl(btn("evgo","","Hrať ďalej","go"))}${who()}`},
pass(){const i=S.q[0];return `<p class="small">Kolo ${S.r}${S.fin?", finále":""}, ešte ${S.q.length}</p><h2>Mobil dostane ${N(i)}</h2>${black()}${btn("mine","",`Som ${N(i)}, ukáž karty`,"go")}${evn()}${who()}`},
pick(){const i=S.q[0],p=S.p[i];
  if(S.fin)return `<h2>Finále: doplň z hlavy</h2>${black()}<input id="fin" maxlength="80" autocomplete="off" aria-label="Tvoja odpoveď" placeholder="Čo najhoršie vieš" value="${esc(S.draft||"")}">${btn("final","","Odoslať","go")}`;
  return `<p class="small">Kolo ${S.r}, hrá ${N(i)}</p>${black()}${S.tr&&S.tr.i===i?`<div class="note"><b>Si zradca. Tajná úloha:</b> ${S.tr.t}</div>`:""}
  ${O().bet?`<label class="opt"><input type="checkbox" id="bet" ${S.bet?"checked":""}><span>Staviť život: výhra +1, najhoršia karta −2</span></label>`:""}
  ${p.c.map((c,k)=>btn("play",k,esc(c),"card")).join("")}${S.swap?"":btn("swap","","Vymeniť všetky karty za 2 glgy")}${S.mode=="solo"?evn()+who():""}`},
table(){const solo=S.mode=="solo",b=S.best;
  return `<h2>${b===null?"Ťukni na najlepšiu":"A teraz na najhoršiu"}</h2>${black()}<p>${solo?(b===null?"Boti hlasujú s tebou.":"Žltá vyhrala. Komu zhasne sviečka?"):"Čítajte nahlas a hlasujte rukami. Hlasujú aj nebohí."}</p>
  ${S.plays.map((x,k)=>{const mine=solo&&x.w===0;return btn("vote",k,esc(x.t)+(mine?" (tvoja)":""),"card"+(k===b?" best":""),mine||k===b?"disabled":"")}).join("")}${b!==null?btn("unvote","","Späť, zmeniť najlepšiu"):""}`},
accuse(){const x=S.plays[S.worst],solo=S.mode=="solo";const top=`<h2>Kto hodil toto?</h2>${filled(x.t)}`;
  if(solo&&x.w===0)return `<h2>Najhoršia je tvoja</h2>${filled(x.t)}<p>Tvár sa, že nič. Možno ťa niekto udá.</p>${btn("skip","","Mlčať ako hrob","go")}`;
  const a=solo?0:S.acc;
  if(a===null)return `${top}<p>Kto chce udávať? Prvý, kto sa ozve.</p><div class="grid">${S.p.map((_,i)=>btn("acc",i,N(i))).join("")}</div>${btn("skip","","Nikto neudáva","go")}`;
  return `${top}<p>${solo?"Koho udáš?":N(a)+" udáva. Koho?"} ${S.p[a].l?"Vedľa znamená život dole.":"Z hrobu tipuješ zadarmo."}</p><div class="grid">${S.plays.map(y=>y.w).sort((m,n)=>m-n).filter(i=>i!==a).map(i=>btn("sus",i,N(i))).join("")}</div>${btn("skip","","Neudávam","go")}`},
result(){const b=S.plays[S.best],t=S.tr;
  return `<h2>Vyhráva ${N(b.w)}</h2>${filled(b.t)}<ul class="log">${S.log.map(l=>`<li>${l}</li>`).join("")}</ul>
  ${t&&!S.trd?`<div class="note"><b>Zradcom je ${N(t.i)}.</b> Úloha: ${t.t} Splnené?${ctl(`<div class="grid">${btn("trY","","Áno, kradne život")}${btn("trN","","Nie, pije 2 glgy")}</div>`)}</div>`:ctl(btn("next","",S.dq?.some(i=>S.p[i].l<1)?"Pochovať nebohých":"Pokračovať","go"))}${who()}
  <details><summary>Kto čo hodil</summary><ul class="log">${S.plays.map(x=>`<li><b>${N(x.w)}:</b> ${esc(x.t)}</li>`).join("")}</ul></details>`},
speech(){const i=S.dq[0];return `<h2>Pohrebná reč: ${N(i)}</h2><p>Máš 20 sekúnd na to, aby si rozosmial väčšinu stola. Podarí sa, vraciaš sa s jednou sviečkou. Druhú šancu už nedostaneš.</p><div class="time" id="time">20</div>${btn("clock","","Spustiť čas","go")}${ctl(`<div class="grid">${btn("spY","","Smiali sa, žije")}${btn("spN","","Ticho, je po ňom")}</div>`,undefined,"O tom, či žije, rozhodne hostiteľ.")}`},
will(){const i=S.dq[0],ok=S.me===0||S.me===i;
  if(S.mode=="net"&&!ok)return `<h2>Závet: ${N(i)}</h2>${ctl("",0,"Nebohý vyberá kliatbu a komu ju odkáže.")}${who()}`;
  if(S.kc===null)return `<h2>Závet: ${N(i)}</h2><p>Vyber kliatbu, ktorú po sebe zanecháš. Platí do konca hry.</p>${S.kl.map((k,n)=>btn("kc",n,k,"card")).join("")}${btn("next","","Odpustiť všetkým")}`;
  return `<h2>Komu ju odkážeš?</h2><div class="parte">${S.kl[S.kc]}</div><div class="grid">${alive().map(j=>btn("kt",j,N(j))).join("")}</div>`},
over(){return `${art}<h2>Kar prežil: ${N(S.champ)}</h2>${S.win?filled(S.win):""}<p>Ostatní nech odpočívajú v pokoji. A vypijú.</p>${ctl(btn("again","","Ešte raz tí istí","go"))}${btn(S.mode=="net"?"leave":"home","","Na začiatok")}`}
};
// ===== Hra cez mobily =====
// Hostiteľov mobil drží celý stav S a je zároveň hráč 0. Ostatní sa k nemu pripoja cez PeerJS (WebRTC),
// posielajú mu akcie a dostávajú späť stav, z ktorého je vyškrtnuté, čo nemajú vidieť.
const PEERJS="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js",QRJS="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
const NET={host:false,cl:false,bye:false,peer:null,conn:new Map(),c:null,st:"",room:"",tok:"",qu:"",qs:""};
let myName=load(KEY+"-ja")||"",myBet=false,draft="",wake=null;
const libs={};
const need=src=>libs[src]??=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete libs[src];s.remove();no()};document.head.append(s)});
const PID=r=>"kar-hra-sk-"+r;
// STUN stačí na rovnakej Wi‑Fi. Z mobilných dát treba TURN server, prístupy dáva funkcia api/turn.js na Verceli.
const STUN=[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun.cloudflare.com:3478"}];
let ice=null;
const iceGet=()=>ice||(ice=Promise.resolve().then(()=>fetch("api/turn")).then(r=>r.ok?r.json():null).catch(()=>null)
  .then(j=>{const l=Array.isArray(j)?j:j?.iceServers;if(!Array.isArray(l)||!l.length){ice=null;return STUN}NET.turn=true;return [...STUN,...l]}));
const net=()=>Promise.all([iceGet(),need(PEERJS)]).then(([iceServers])=>({config:{iceServers}}));
const code=()=>Array.from({length:5},()=>rnd([..."ABCDEFGHJKMNPQRSTUVWXYZ23456789"])).join("");
const link=()=>location.origin+location.pathname+"#r="+S.room;
const qr=u=>{if(NET.qu!==u){const q=qrcode(0,"M");q.addData(u);q.make();NET.qs=q.createSvgTag({cellSize:6,margin:3,scalable:true});NET.qu=u}return NET.qs};
const stay=()=>{if(navigator.wakeLock&&!wake&&document.visibilityState=="visible")navigator.wakeLock.request("screen").then(w=>{wake=w;w.onrelease=()=>wake=null},()=>{})};
document.addEventListener("visibilitychange",()=>{if(S.mode=="net")stay()});
const status=m=>{NET.st=m;show(false)};

function hostOpen(){
  NET.host=true;NET.cl=false;NET.bye=false;NET.st="Otváram miestnosť…";stay();
  if(!window.qrcode)need(QRJS).then(()=>show(false),()=>{});
  net().then(o=>{
    if(NET.bye||!NET.host)return;
    NET.conn.clear();NET.peer?.destroy();
    const p=NET.peer=new Peer(PID(S.room),o),mine=()=>NET.peer===p&&!p.destroyed;
    p.on("open",()=>{if(mine())status("")});
    p.on("connection",c=>{c.on("data",d=>{if(mine())hostMsg(c,d)});c.on("close",()=>drop(c));c.on("error",()=>drop(c))});
    p.on("disconnected",()=>setTimeout(()=>{if(mine()&&p.disconnected)p.reconnect()},2000));
    p.on("error",e=>{if(!mine())return;
      if(e.type=="unavailable-id"&&S.ph=="lobby"&&S.pl.length<2){S.room=code();return hostOpen()}
      if(["unavailable-id","network","server-error","socket-error","socket-closed"].includes(e.type)){status("Spojenie kolíše, skúšam znova…");setTimeout(()=>{if(mine())hostOpen()},3000)}});
  },()=>status("Nepodarilo sa načítať spojenie. Si na internete?"));
}
function on(){return [0,...[...NET.conn].filter(([,c])=>c.open).map(([t])=>S.tok.indexOf(t)).filter(i=>i>0)]}
function hostMsg(c,d){
  if(!d||typeof d!="object")return;
  c.seen=Date.now();
  if(d.t=="p")return c.open&&c.send({t:"p"});
  if(d.t=="join"){
    const tok=String(d.tok||"").slice(0,40),n=String(d.n||"").trim().slice(0,14),no=m=>{c.send({t:"no",m});setTimeout(()=>c.close(),800)};
    if(!tok||tok=="host")return;
    let i=S.tok.indexOf(tok);
    if(i<0){
      if(S.ph!="lobby")return no("Hra už beží. Pridáš sa do ďalšej.");
      if(S.tok.length>9)return no("Na kare je už 10 ľudí.");
      S.tok.push(tok);S.pl.push(n||"Hráč "+S.tok.length);
    }else if(S.ph=="lobby"&&n)S.pl[i]=n;
    const o=NET.conn.get(tok);c.tok=tok;NET.conn.set(tok,c);if(o&&o!==c)o.close();
    return show(false);
  }
  if(d.t=="a"&&c.tok&&NET.conn.get(c.tok)===c){const i=S.tok.indexOf(c.tok);if(i>0)act(i,String(d.a),+d.v,{bet:!!d.bet,t:String(d.txt||"")})}
}
function drop(c){
  if(!c.tok||NET.conn.get(c.tok)!==c)return;
  NET.conn.delete(c.tok);
  if(S.ph=="lobby"){const i=S.tok.indexOf(c.tok);if(i>0){S.tok.splice(i,1);S.pl.splice(i,1)}}
  check();show(false);
}
// Čo smie vidieť hráč i
function view(i){
  const s={...S,tok:0,deck:0,disc:0,bl:0,vt:0,me:i,on:on()};
  if(!S.p)return s;
  s.p=S.p.map((p,j)=>j===i?p:{...p,c:[]});
  if(S.tr&&S.tr.i!==i&&S.ph!="result")s.tr=null;
  if(["pick","table","accuse"].includes(S.ph)){
    s.plays=S.ph=="pick"?[]:S.plays.map(x=>({t:x.t,mine:x.w===i}));
    s.who=S.plays.map(x=>x.w).sort((a,b)=>a-b);
    s.my=S.vt?.[i];s.voted=Object.keys(S.vt||{}).map(Number);
    if(S.ph=="accuse")s.mineW=S.plays[S.worst].w===i;
  }
  return s;
}
function cast(){NET.conn.forEach((c,tok)=>{const i=S.tok.indexOf(tok);if(i>0&&c.open)try{c.send({t:"s",S:view(i)})}catch(e){}})}
// Hlasovanie: keď zahlasujú všetci pripojení, vyhráva najviac hlasov, pri remíze náhoda
const canVote=i=>S.plays.some((x,k)=>x.w!==i&&k!==S.best);
function check(){if(S.ph=="table"&&Object.keys(S.vt).length&&on().every(i=>i in S.vt||!canVote(i)))resolve()}
function resolve(){const n=S.plays.map(()=>0);Object.values(S.vt).forEach(k=>n[k]++);const m=Math.max(...n);S.vt={};vote(rnd(n.map((_,k)=>k).filter(k=>n[k]==m)))}
// Akcie, ktoré v hre cez mobily vykonáva hostiteľ. i je hráč, ktorý ťukol; 0 je hostiteľ.
const NA={
  play(i,v,x){if(S.ph!="pick"||S.fin||!S.q.includes(i)||!(v>=0&&v<7))return false;S.q=S.q.filter(j=>j!==i);put(i,v,O().bet&&x.bet);turn()},
  swap(i){const p=S.p[i];if(S.ph!="pick"||S.fin||!S.q.includes(i)||p.sw)return false;newHand(p);p.sw=1},
  final(i,v,x){const t=x.t.trim().slice(0,80);if(S.ph!="pick"||!S.fin||!S.q.includes(i)||!t)return false;S.q=S.q.filter(j=>j!==i);S.plays.push({w:i,t});turn()},
  force(i){if(i||S.ph!="pick")return false;S.q.forEach(j=>S.fin?S.plays.push({w:j,t:rnd(S.p[j].c)}):put(j,Math.random()*7|0,false));S.q=[];turn()},
  vote(i,v){if(S.ph!="table"||!S.plays[v]||S.plays[v].w===i||v===S.best)return false;S.vt[i]=v;check()},
  close(i){if(i||S.ph!="table"||!Object.keys(S.vt).length)return false;resolve()},
  sus(i,v){if(S.ph!="accuse"||S.plays[S.worst].w===i||v===i||!S.plays.some(x=>x.w===v))return false;settle(i,v)},
  skip(i){if(i||S.ph!="accuse")return false;settle(null,null)},
  evgo(i){if(i||S.ph!="event")return false;turn()},
  trY(i){if(i||S.ph!="result"||!S.tr||S.trd)return false;A.trY()},
  trN(i){if(i||S.ph!="result"||!S.tr||S.trd)return false;A.trN()},
  next(i){if(S.ph=="result"&&!i&&(!S.tr||S.trd)||S.ph=="will"&&(!i||i===S.dq[0]))after();else return false},
  spY(i){if(i||S.ph!="speech")return false;A.spY()},
  spN(i){if(i||S.ph!="speech")return false;after()},
  kc(i,v){if(S.ph!="will"||i&&i!==S.dq[0]||!S.kl[v])return false;S.kc=v},
  kt(i,v){if(S.ph!="will"||S.kc===null||i&&i!==S.dq[0]||!alive().includes(v))return false;A.kt(v)},
  again(i){if(i||S.ph!="over")return false;const {room,tok}=S;start("net",S.p.map(p=>p.n));S.room=room;S.tok=tok},
  netgo(i){if(i||S.ph!="lobby"||S.pl.length<3)return false;const {room,tok,pl}=S;start("net",pl.map((n,k)=>n.trim()||"Hráč "+(k+1)));S.room=room;S.tok=tok}
};
function act(i,a,v,x){const ph=S.ph;if(!NA[a]||NA[a](i,v,x)===false)return;if(!i&&(a=="play"||a=="final")){myBet=false;draft=""}show(!i||S.ph!==ph)}

function clientOpen(){
  NET.cl=true;NET.host=false;NET.bye=false;NET.room=S.room;stay();
  NET.tok=load(KEY+"-tok-"+NET.room)||Math.random().toString(36).slice(2)+Date.now().toString(36);save(KEY+"-tok-"+NET.room,NET.tok);
  status("Pripájam sa…");
  net().then(o=>{
    if(NET.bye||!NET.cl)return;
    if(NET.peer&&!NET.peer.destroyed)return NET.peer.open?dial():0;
    const p=NET.peer=new Peer(o),mine=()=>NET.peer===p&&!p.destroyed;
    p.on("open",()=>{if(mine())dial()});
    p.on("disconnected",()=>setTimeout(()=>{if(mine()&&p.disconnected)p.reconnect()},2000));
    p.on("error",e=>{if(!mine())return;
      if(e.type=="peer-unavailable"){NET.c=null;lost("Hostiteľa sa nedarí nájsť. Skúšam znova…")}
      else if(["network","server-error","socket-error","socket-closed"].includes(e.type))lost("Spojenie kolíše, skúšam znova…")});
  },()=>status("Nepodarilo sa načítať spojenie. Si na internete?"));
}
function dial(){
  if(NET.bye||!NET.cl)return;
  NET.c?.close();
  const c=NET.c=NET.peer.connect(PID(NET.room),{reliable:true,serialization:"json"});
  c.on("open",()=>{NET.seen=Date.now();c.send({t:"join",n:myName.trim(),tok:NET.tok})});
  c.on("data",d=>{if(NET.c!==c||!d)return;NET.seen=Date.now();
    if(d.t=="s"){const ch=d.S.ph!==S.ph;S=d.S;NET.st="";show(ch)}
    if(d.t=="no"){netClose();NET.st=d.m;S={ph:"join",mode:"net",room:NET.room};show()}});
  c.on("close",()=>{if(NET.c===c){NET.c=null;lost("Spojenie sa stratilo, pripájam znova…")}});
  setTimeout(()=>{if(NET.c===c&&!c.open){NET.c=null;c.close();lost(NET.turn?"Hostiteľ neodpovedá, skúšam znova…":"Hostiteľ neodpovedá. Ak je niekto na mobilných dátach, hre chýba TURN server.")}},15000);
}
function lost(m){
  if(NET.bye||!NET.cl)return;
  status(m);
  clearTimeout(NET.re);NET.re=setTimeout(()=>{if(NET.bye||!NET.cl||NET.c)return;const p=NET.peer;if(!p||p.destroyed)clientOpen();else if(p.disconnected)p.reconnect();else dial()},3000);
}
// Kontrola spojenia: pri zmene siete (Wi‑Fi na dáta) WebRTC často mlčky zamrzne a nikto sa to nedozvie.
// Klient každé 3 s pošle ping a hostiteľ odpovie. Kto 9 až 12 s mlčí, je odpojený a klient sa pripojí nanovo.
setInterval(()=>{const t=Date.now();
  if(NET.cl&&NET.c?.open){if(t-NET.seen>9000){const c=NET.c;NET.c=null;c.close();lost("Spojenie sa prerušilo, pripájam znova…")}else try{NET.c.send({t:"p"})}catch(e){}}
  if(NET.host)NET.conn.forEach(c=>{if(t-(c.seen||t)>12000){drop(c);c.close()}});
},3000);
addEventListener("online",()=>{
  if(NET.cl){const c=NET.c;NET.c=null;c?.close();lost("Sieť sa zmenila, pripájam znova…")}
  else if(NET.host&&NET.peer?.disconnected)NET.peer.reconnect()});
function netClose(){NET.bye=true;NET.host=NET.cl=false;clearTimeout(NET.re);NET.conn.clear();NET.c=null;NET.peer?.destroy();NET.peer=null;NET.st="";wake?.release();wake=null}
function send(a,v){
  if(a=="final"&&!draft.trim()){document.getElementById("nfin")?.focus();return}
  if(!NET.c?.open)return status("Nie si pripojený, skúšam znova…");
  NET.c.send({t:"a",a,v,bet:myBet,txt:draft});
  if(a=="play"||a=="final"){myBet=false;draft=""}
}

// Obrazovky pre hru cez mobily. S tu je vždy pohľad jedného hráča (S.me).
const NV={
lobby(){const u=link(),list=`<ol class="log">${S.pl.map((n,i)=>`<li>${esc(n||"Hráč "+(i+1))}${i?"":" (hostiteľ)"}</li>`).join("")}</ol>`;
  if(S.me)return `<h2>Si na kare</h2><p>Čakáme, kým hostiteľ zapáli sviečky.</p><p><b>Prišli (${S.pl.length})</b></p>${list}${btn("leave","","Odísť")}`;
  return `<h2>Kar cez mobily</h2><p>Nech si ostatní naskenujú kód alebo otvoria odkaz. Každý hrá na svojom mobile.</p>
  <div class="qr">${window.qrcode?qr(u):`<p class="small">Načítavam QR kód…</p>`}</div>
  <p class="small" style="text-align:center;overflow-wrap:anywhere">Kód miestnosti <b style="color:var(--paper);font-size:22px;letter-spacing:2px">${esc(S.room)}</b><br>${esc(u)}</p>
  ${location.protocol=="file:"?`<div class="note">Hra je otvorená zo súboru v počítači, takže cez QR sa nikto nepripojí. Nahraj ju na hosting a otvor odtiaľ.</div>`:""}
  <label for="hn"><b>Tvoje meno</b></label><input id="hn" maxlength="14" autocomplete="off" value="${esc(S.pl[0])}" placeholder="Hostiteľ">
  <p style="margin-top:18px"><b>Prišli (${S.pl.length} z 10)</b></p>${list}
  <div class="note"><b>Počet životov</b><div class="seg">${[2,3,4,5].map(n=>btn("lives",n,n,opt.l==n?"on":"",`aria-pressed="${opt.l==n}"`)).join("")}</div>${chk("bet","Stávky na vlastnú kartu")}${chk("speech","Pohrebná reč")}${chk("will","Závet a kliatby")}${chk("ev","Udalosť každé tretie kolo")}</div>
  ${btn("netgo","",S.pl.length<3?"Treba aspoň troch":"Zapáliť sviečky","go",S.pl.length<3?"disabled":"")}${btn("leave","","Zrušiť")}`},
join(){return `<h2>Pripojiť sa na kar</h2>${S.room&&NET.room==S.room&&NET.cl||location.hash?`<p>Miestnosť <b>${esc(S.room)}</b></p>`:`<label for="jr"><b>Kód miestnosti</b></label><input id="jr" maxlength="5" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase" value="${esc(S.room||"")}" placeholder="Napr. K4RXH">`}
  <label for="jn" style="display:block;margin-top:12px"><b>Tvoje meno</b></label><input id="jn" maxlength="14" autocomplete="off" value="${esc(myName)}" placeholder="Ako ťa volajú">
  ${btn("join","","Pripojiť sa","go",NET.cl?"disabled":"")}${btn("leave","","Späť")}`},
pick(){const i=S.me,p=S.p[i];
  if(!S.q.includes(i))return `<p class="small">Kolo ${S.r}${S.fin?", finále":""}</p><h2>${p.l?"Karta je dole":"Si nebohý, pozeráš"}</h2>${black()}<p>Čaká sa na: ${S.q.map(N).join(", ")}</p>${i===0?btn("force","",S.fin?"Doplniť za nich náhodnú kartu":"Zahrať za nich náhodne"):""}${evn()}${who()}`;
  if(S.fin)return `<h2>Finále: doplň z hlavy</h2>${black()}<input id="nfin" maxlength="80" autocomplete="off" aria-label="Tvoja odpoveď" placeholder="Čo najhoršie vieš" value="${esc(draft)}">${btn("final","","Odoslať","go")}`;
  return `<p class="small">Kolo ${S.r}</p>${black()}${S.tr&&S.tr.i===i?`<div class="note"><b>Si zradca. Tajná úloha:</b> ${S.tr.t}</div>`:""}
  ${O().bet?`<label class="opt"><input type="checkbox" id="nbet" ${myBet?"checked":""}><span>Staviť život: výhra +1, najhoršia karta −2</span></label>`:""}
  ${p.c.map((c,k)=>btn("play",k,esc(c),"card")).join("")}${p.sw?"":btn("swap","","Vymeniť všetky karty za 2 glgy")}${evn()}${who()}`},
table(){const b=S.best;
  return `<h2>${b==null?"Hlasuj za najlepšiu":"A teraz za najhoršiu"}</h2>${black()}<p>${S.my!=null?"Hlas máš dnu, kým hlasujú ostatní, môžeš ho zmeniť.":"Čítajte nahlas a ťukni na svoju voľbu."} <span class="small">Hlasovalo ${S.voted.length} z ${S.on.length}.</span></p>
  ${S.plays.map((x,k)=>btn("vote",k,esc(x.t)+(x.mine?" (tvoja)":""),"card"+(k===b?" best":"")+(k===S.my?" pick":""),x.mine||k===b?"disabled":`aria-pressed="${k===S.my}"`)).join("")}
  ${S.me===0&&S.voted.length?btn("close","","Uzavrieť hlasovanie, nečakať na ostatných"):""}`},
accuse(){const x=S.plays[S.worst],skip=S.me===0?btn("skip","","Nikto neudáva, ďalej","go"):`<p class="small">Keď nikto neudáva, pokračuje hostiteľ.</p>`;
  if(S.mineW)return `<h2>Najhoršia je tvoja</h2>${filled(x.t)}<p>Tvár sa, že nič. Možno ťa niekto udá.</p>${skip}`;
  return `<h2>Kto hodil toto?</h2>${filled(x.t)}<p>Kto prvý ťukne na meno, ten udáva. ${S.p[S.me].l?"Vedľa znamená život dole.":"Z hrobu tipuješ zadarmo."}</p><div class="grid">${S.who.filter(j=>j!==S.me).map(j=>btn("sus",j,N(j))).join("")}</div>${skip}`}
};

function show(top=true){
  const net=S.mode=="net",real=S;
  if(S.ph!="speech"||top)clearInterval(tick);
  if(net&&NET.host)S=view(0);
  let h;try{h=(net&&NV[S.ph]||V[S.ph])()}finally{S=real}
  if(net&&NET.st)h=`<p class="note">${esc(NET.st)}</p>`+h;
  const f=document.activeElement,fid=f?.tagName=="INPUT"&&f.type!="checkbox"&&f.id,at=f?.selectionStart;
  app.innerHTML=h;
  if(fid){const g=document.getElementById(fid);if(g){g.focus();try{g.setSelectionRange(at,at)}catch(e){}}}
  if(S.p&&!NET.cl){save(KEY,S);save(KEY+"-videne",seen)}
  if(net&&NET.host)cast();
  if(top)scrollTo(0,0);
}
// Staršie uložené hry mali biele karty ako čísla
function fix(g){const m=a=>(a||[]).map(x=>typeof x=="number"?CARDS_W[x]:x);if(g?.p){g.deck=m(g.deck);g.disc=m(g.disc);g.p.forEach(p=>p.c=m(p.c));g.dq??=[];g.vt??={}}return g}
const A={
home(){S={ph:"home"}},resume(){S=fix(load(KEY));if(S.ph=="pick"&&S.mode=="pass")S.ph="pass";if(S.mode=="net")hostOpen()},
solo(){start("solo",["Ty",...BOTS])},setup(){S={ph:"setup"}},cards(){S={ph:"cards"}},
host(){S={ph:"lobby",mode:"net",room:code(),tok:["host"],pl:[myName]};hostOpen()},
joinc(){S={ph:"join",mode:"net",room:""}},
join(){
  myName=myName.trim();S.room=(S.room||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(S.room.length!=5){NET.st="Kód miestnosti má päť znakov.";return}
  if(!myName){NET.st="Napíš svoje meno.";return}
  save(KEY+"-ja",myName);clientOpen();return false},
leave(){netClose();S={ph:"home"};if(location.hash)history.replaceState(null,"",location.pathname+location.search)},
forget(){seen={b:[],w:[]};save(KEY+"-videne",seen)},
add(){names.push("")},rem(){names.pop()},lives(v){opt.l=v;save(KEY+"-volby",opt)},
party(){save(KEY+"-mena",names);start("pass",names.map((n,i)=>n.trim()||"Hráč "+(i+1)))},
evgo:turn,mine(){S.ph="pick"},play(v){put(S.q.shift(),v,S.bet);S.swap=S.bet=false;turn()},
swap(){newHand(S.p[S.q[0]]);S.swap=true},
final(){const t=(S.draft||"").trim();if(!t){document.getElementById("fin").focus();return false}S.plays.push({w:S.q.shift(),t});S.draft="";turn()},
vote,unvote(){S.best=null},acc(v){S.acc=v},sus(v){settle(S.mode=="solo"?0:S.acc,v)},
skip(){S.mode=="solo"?botAcc():settle(null,null)},
trY(){const i=S.tr.i,w=S.plays[S.best].w;S.p[i].l++;S.log.push(N(i)+" splnil úlohu a kradne život.");if(w!==i)hurt(w);S.trd=true},
trN(){S.log.push(N(S.tr.i)+" zradil mizerne a pije 2 glgy.");S.trd=true},
clock(){clearInterval(tick);let n=20;const up=()=>{const e=document.getElementById("time");if(e)e.textContent=n>0?n:"Amen"};up();tick=setInterval(()=>{n--;up();if(n<1)clearInterval(tick)},1000);return false},
spY(){S.p[S.dq.shift()].l=1;after()},spN:after,
kc(v){S.kc=v},kt(v){S.p[v].k=S.kl[S.kc];S.dq.shift();after()},
next:after,again(){start(S.mode,S.p.map(p=>p.n))}
};
app.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const a=b.dataset.a,v=+b.dataset.v;
  if(S.mode=="net"&&NA[a])return NET.cl?send(a,v):act(0,a,v,{bet:myBet,t:draft});
  if(A[a](v)!==false)show()});
app.addEventListener("input",e=>{const t=e.target,d=t.dataset;
  if(d.n)names[d.n]=t.value;
  if(d.c){own[d.c]=t.value;save(KEY+"-vlastne",own)}
  if(d.o){opt[d.o]=t.checked;save(KEY+"-volby",opt)}
  if(t.id=="bet")S.bet=t.checked;
  if(t.id=="fin"){S.draft=t.value;save(KEY,S)}
  if(t.id=="nbet")myBet=t.checked;
  if(t.id=="nfin")draft=t.value;
  if(t.id=="jn")myName=t.value;
  if(t.id=="jr")S.room=t.value.toUpperCase();
  if(t.id=="hn"&&S.ph=="lobby"){S.pl[0]=myName=t.value;save(KEY+"-ja",myName);cast()}});
app.addEventListener("keydown",e=>{if(e.key!="Enter")return;const id=e.target.id;
  if(id=="fin"&&A.final()!==false)show();
  if(id=="nfin")NET.cl?send("final"):act(0,"final",0,{t:draft});
  if(id=="jn"||id=="jr"){A.join();show()}});
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({S:S.mode=="net"?{ph:"home"}:S,names}));
const boot=d=>{if(d?.S){S=fix(d.S);names=d.names||names}
  const r=(location.hash.match(/r=([A-Z0-9]{5})/i)||[])[1];
  if(r){S={ph:"join",mode:"net",room:r.toUpperCase()};if(myName.trim()&&load(KEY+"-tok-"+S.room))A.join()}
  show()};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
