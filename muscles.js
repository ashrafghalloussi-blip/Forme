/* Forme · Récupération des muscles (onglet Entraînement) + ressenti du matin (calibrage de la Forme du jour) */
(function(){var css=document.createElement('style');css.textContent=
'.mrc{margin:4px 0 16px}.mrc .lab{margin-bottom:4px}.mrs{font-size:13.5px;line-height:1.5;margin:6px 0 12px;color:var(--t)}.mrs b{font-weight:600}'+
'.mrl{display:flex;flex-direction:column;gap:11px}.mrr{display:grid;grid-template-columns:96px 1fr 52px;align-items:center;gap:10px}'+
'.mrr .n{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mrr .p{font-size:14px;font-weight:700;text-align:right;white-space:nowrap}'+
'.mrr .mrb{height:8px;border-radius:8px;background:rgba(var(--fgr),.08);overflow:hidden}.mrr .mrb i{display:block;height:100%;border-radius:8px;transition:width .8s var(--ease)}'+
'.mrr .s{grid-column:1/4;margin-top:-6px;font-size:11.5px;color:var(--m)}'+
'.fbento{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 14px}.fbento>.g{margin:0!important;border-radius:24px}'+
'.fbn{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:14px 14px 13px;text-align:left;min-height:150px}.fbn .ic{width:40px;height:40px;border-radius:13px;background:var(--t);color:var(--bg);font-size:24px;font-weight:300;display:grid;place-items:center}.fbn b{font-size:16px;line-height:1.15;margin-top:10px}.fbn .note{margin:3px 0 0;font-size:12px;line-height:1.3}'+
'.fbt{display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:10px 10px 12px;min-height:150px}.fbm{display:flex;gap:2px;background:rgba(var(--fgr),.06);border-radius:99px;padding:2px}.fbm button{border:0;background:none;color:var(--m);font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:99px}.fbm button.on{background:rgba(var(--fgr),.14);color:var(--t)}'+
'.fbv{font-size:30px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1;margin:8px 0 6px}.fbv small{font-size:15px;color:var(--m);font-weight:600}'+
'.fbc{display:flex;align-items:center;gap:10px}.fbc button{width:36px;height:36px;border-radius:50%;border:0;background:rgba(var(--fgr),.07);color:var(--t);font-size:12px;font-weight:700;display:grid;place-items:center;padding:0}.fbc button:disabled{opacity:.35}.fbc svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.fbc .go{width:50px;height:50px;position:relative;background:none}.fbc .go .fbring{position:absolute;inset:0;width:50px;height:50px}.fbc .go i{position:absolute;inset:7px;border-radius:50%;background:var(--t);color:var(--bg);display:grid;place-items:center}.fbc .go i svg{width:18px;height:18px;stroke:currentColor}.fbc .go.run i{background:rgba(var(--fgr),.14);color:var(--t)}'+
'.fbr{grid-column:1/3;padding:15px 14px 14px;text-align:left}.fbh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}.fbh .lab{margin:0}.mrchip{font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:99px;color:var(--ok);background:rgba(127,207,163,.1);white-space:nowrap}.mrchip.ko{color:#F2B65A;background:rgba(242,182,90,.12)}.mrno{margin:-4px 0 12px;font-size:12.5px;line-height:1.4}'+
'.mrg{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 6px}.mrx{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}.mrring{position:relative;width:46px;height:46px}.mrring svg{width:46px;height:46px}.mrring b{position:absolute;inset:0;display:grid;place-items:center;font-size:13px;font-weight:700}'+
'.mrx .n{font-size:12.5px;font-weight:600;margin-top:6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mrx .s{font-size:10.5px;color:var(--m);margin-top:1px;white-space:nowrap}'+
'.tdy{display:flex;flex-direction:column;align-items:stretch!important;gap:12px;margin-bottom:6px}.tdy>.g{margin:0!important;animation:none;transform:none!important;opacity:1!important}.tdal{margin-top:14px;padding-top:4px;border-top:1px solid var(--l)}.tdal .al{padding:9px 0;font-size:13px}.tdal .al:last-child{padding-bottom:0}'+
'.tdco{padding:16px 18px}.tdco #tip{padding:0;background:none;border:0;box-shadow:none}.tdco #tip .tipe{flex-basis:36px;height:36px;font-size:18px;border-radius:12px}.tdco #tip .tipt{font-size:13.5px;line-height:1.45}.tdco #tip .tipc{gap:12px}'+
'.tdsep{height:1px;background:var(--l);margin:14px 0}.tdco #ccs .ccx{-webkit-line-clamp:3;font-size:13.5px;margin-top:8px}.tdco #ccs #ccbtn{padding:8px 14px!important;font-size:13px;margin-top:10px!important}'+
'.rsc{margin:4px 0 14px;padding:16px}.rsc .q{font-weight:600;font-size:15.5px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center}.rsc .q button{background:none;border:0;color:var(--m);font-size:13px}'+
'.rsb{display:flex;gap:6px}.rsb button{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 2px 9px;border-radius:16px;border:0;background:rgba(var(--fgr),.06);color:var(--t);font-size:11px}'+
'.rsb button span{font-size:24px;line-height:1}.rsb button:active{transform:scale(.95);background:rgba(var(--acr),.25)}.rsc .ok{font-size:14px;line-height:1.5}';
document.head.appendChild(css)})();

/* ---------- 1. Récupération des muscles ---------- */
/* heures pour récupérer à 100 % après ~8 séries proches de l'échec */
var MR_BASE={'Pectoraux':60,'Dos':60,'Épaules':48,'Biceps':48,'Triceps':48,'Quadriceps':72,'Ischios':72,'Fessiers':72,'Mollets':36,'Abdominaux':36,'Avant-bras':36,'Trapèzes':48,'Lombaires':72};
function mrHeures(d){var p=d.split('-'),t=new Date(+p[0],+p[1]-1,+p[2],19,0,0);return Math.max(0,(Date.now()-t.getTime())/36e5)}
function mrDuree(g,s,ralenti){var L=s.stim>0?s.stim:s.sets*.6,f=Math.max(.6,Math.min(1.6,.5+L/16)),rf=s.rir==null?1:s.rir<=.5?1.1:s.rir>=3?.85:1;return (MR_BASE[g]||60)*f*rf*(ralenti?1.2:1)}
function mrEtat(g,hist,ralenti,decal){decal=decal||0;var fat=0,der=null;
  hist.forEach(function(s){if(s.g!==g||!(s.sets>0||s.stim>0)){return}var h=mrHeures(s.d)+decal,t=mrDuree(g,s,ralenti),x=Math.max(0,1-h/t);fat+=Math.pow(x,1.3);if(!der||s.d>der.d){der=s}});
  return{p:Math.round(100-85*Math.min(1,fat)),der:der}}
function mrQuand(g,hist,ralenti){for(var h=0;h<=168;h+=3){if(mrEtat(g,hist,ralenti,h).p>=90){return h}}return null}
function mrJour(h){if(h==null){return 'plus tard'}if(h<=3){return 'dans quelques heures'}var d=new Date(Date.now()+h*36e5),j=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],auj=new Date();
  var dj=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(auj.getFullYear(),auj.getMonth(),auj.getDate()))/864e5),m=d.getHours()<12?'matin':d.getHours()<18?'après-midi':'soir';
  return dj===0?'ce '+(m==='matin'?'matin':m==='soir'?'soir':'après-midi'):dj===1?'demain '+m:j[d.getDay()]+' '+m}
function mrDepuis(d){var p=d.split('-'),a=new Date(+p[0],+p[1]-1,+p[2]),n=new Date(),j=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-a)/864e5);return j===0?'aujourd’hui':j===1?'hier':'il y a '+j+' j'}
function mrGroupes(){var g=(D&&D.week&&D.week.muscles||[]).map(function(m){return m.n});(D&&D.mhist||[]).forEach(function(s){if(g.indexOf(s.g)<0){g.push(s.g)}});return g.filter(function(x){return x&&x!=='Cardio'})}
function mrCalc(){var hist=D.mhist||[],S=typeof formScore==='function'?formScore():{},ralenti=S.v!=null&&S.v<30;
  var L=mrGroupes().map(function(g){var e=mrEtat(g,hist,ralenti);e.g=g;if(e.p<90){e.h=mrQuand(g,hist,ralenti)}return e});
  L.sort(function(a,b){return a.p-b.p||(b.der?1:0)-(a.der?1:0)});return{L:L,ralenti:ralenti}}
function mrCoul(p){return p>=90?'var(--ok)':p>=70?'#F2B65A':'var(--ko)'}
function mrCourt(h){var t=mrJour(h);return t.replace('demain ','dem. ').replace('après-midi','aprèm').replace(/^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/,function(j){return j.slice(0,3)+'.'})}
function mrRing(p){var C=2*Math.PI*19;return '<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(var(--fgr),.09)" stroke-width="4"/><circle cx="23" cy="23" r="19" fill="none" stroke="'+mrCoul(p)+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+C*(1-p/100)+'" transform="rotate(-90 23 23)"/></svg><b style="color:'+mrCoul(p)+'">'+p+'</b>'}
function mrCarte(){
  if(!D||!D.week){return ''}var R=mrCalc(),L=R.L;if(!L.length){return ''}
  var att=L.filter(function(e){return e.p<90}).length,sansH=!D.mhist;
  var chip=sansH?'':att?'<span class="mrchip ko">'+att+' au repos</span>':'<span class="mrchip">Tout est prêt</span>';
  return '<div class="g tap fbr" id="mrc" onclick="if(!event.target.closest(\'.ib\')){mrDetail()}"><div class="fbh"><div class="lab">Récupération des muscles</div>'+chip+'</div>'+
    (sansH?'<div class="note mrno">Appuie sur « Mettre à jour » dans Réglages → Feuille Google pour relier tes séances.</div>':'')+
    '<div class="mrg">'+L.map(function(e){var sub=e.p<90?'prêt '+mrCourt(e.h):e.der?mrDepuis(e.der.d):'pas récent';
      return '<div class="mrx"><div class="mrring">'+mrRing(e.p)+'</div><span class="n">'+esc(e.g)+'</span><span class="s"'+(e.p<90?' style="color:'+mrCoul(e.p)+'"':'')+'>'+sub+'</span></div>'}).join('')+'</div>'+
    (R.ralenti?'<div class="note" style="margin:10px 0 0;font-size:12px">Forme du jour basse : récup comptée 20 % plus lente.</div>':'')+'</div>'}
function mrDetail(){var R=mrCalc();
  openSh('<div class="sh-h"><div class="lab" style="font-size:15px">Récupération des muscles 💪</div><button class="gb" onclick="closeSh()" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
   '<div class="note" style="margin:0 0 16px;line-height:1.5">Du moins prêt au plus prêt, d’après tes séances des 14 derniers jours.</div><div class="mrl">'+R.L.map(function(e){var c=mrCoul(e.p);
    return '<div class="mrr"><span class="n">'+esc(e.g)+'</span><div class="mrb"><i style="width:'+e.p+'%;background:'+c+'"></i></div><span class="p" style="color:'+c+'">'+e.p+' %</span><div class="s">'+(e.der?mrDepuis(e.der.d)+' · '+(e.der.stim||e.der.sets)+' série'+((e.der.stim||e.der.sets)>1?'s':'')+(e.der.rir!=null?' · RIR '+String(e.der.rir).replace('.',','):'')+(e.p<90?' · prêt '+mrJour(e.h):''):'pas travaillé ces 14 derniers jours')+'</div></div>'}).join('')+'</div>'+
   '<button class="g pill" style="display:block;margin:20px auto 0;padding:12px 20px" onclick="fmInfo(\'reco\')">Comment c’est calculé ⓘ</button>')}

/* ---------- Chrono compact ---------- */
var PLAY='<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>',PAUSE='<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3.2"/></svg>';
function tmMini(){var el=document.getElementById('tmmini');if(!el){return}var rest=TM.mode==='rest',C=2*Math.PI*58;
  var left=rest?(TM.run?TM.end-Date.now():(TM.acc>0?TM.acc:TM.rest*1000)):0,p=rest?Math.max(0,Math.min(1,left/(TM.rest*1000))):(TM.run?1:0);
  var ring='<svg class="fbring" viewBox="0 0 140 140"><circle cx="70" cy="70" r="58" fill="none" stroke="rgba(var(--fgr),.1)" stroke-width="9"/><circle class="'+(rest?'tmrg':'')+'" cx="70" cy="70" r="58" fill="none" stroke="'+(rest&&TM.run&&left<10000?KO:OK)+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+C*(1-p)+'" transform="rotate(-90 70 70)"/></svg>';
  el.innerHTML='<div class="fbm"><button class="'+(rest?'':'on')+'" onclick="tmMode(\'chrono\')">Chrono</button><button class="'+(rest?'on':'')+'" onclick="tmMode(\'rest\')">Repos</button></div>'+
   '<div class="fbv tmv"'+(rest&&!TM.run?' onclick="tmCycle()"':'')+'>'+(rest?fmtT(left+(TM.run?999:0)):fmtT(tmElapsed(),1))+'</div>'+
   '<div class="fbc">'+(rest?'<button onclick="tmRest(TM.rest-15)" aria-label="moins 15 s">−15</button>':'<button onclick="tmReset()" aria-label="Remettre à zéro"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg></button>')+
   '<button class="go'+(TM.run?' run':'')+'" onclick="tmToggle()" aria-label="'+(TM.run?'Pause':'Lancer')+'">'+ring+'<i>'+(TM.run?PAUSE:PLAY)+'</i></button>'+
   (rest?'<button onclick="tmRest(TM.rest+15)" aria-label="plus 15 s">+15</button>':'<button onclick="tmLap()" aria-label="Tour"'+(TM.run?'':' disabled')+'><svg viewBox="0 0 24 24"><path d="M6 21V4M6 4h11l-2 4 2 4H6"/></svg></button>')+'</div>'}
function tmCycle(){var P=[60,90,120,180],i=P.indexOf(TM.rest);tmRest(P[(i+1)%P.length])}
var _mrRT=renderTimer;renderTimer=function(){_mrRT.apply(this,arguments);tmMini()};
/* la pastille flottante ne s'affiche pas quand le chrono compact est à l'écran */
var _mrSum=tmSum;tmSum=function(){var m=document.getElementById('tmmini'),vis=m&&m.offsetParent!==null&&m.closest('.view.on,#v-force.on');
  if(vis&&TM.run){var pl=document.getElementById('tmpill');if(pl){pl.remove()}[].forEach.call(document.querySelectorAll('.tmsum'),function(s){s.textContent=''});return}_mrSum.apply(this,arguments)};

/* ---------- Le haut de l'onglet : Nouvelle séance + Chrono, puis Récupération ---------- */
var _mrForce=renderForce;renderForce=function(){_mrForce.apply(this,arguments);try{var v=document.getElementById('v-force');if(!v){return}
  var nb=v.querySelector('.newses'),td=v.querySelector('.tmd');if(!nb){return}var sub=(nb.querySelector('.note')||{}).textContent||'';
  if(td){td.remove()}var old=document.getElementById('fbento');if(old){old.remove()}
  var h='<div class="fbento" id="fbento"><button class="g tap fbn" onclick="openSeance()"><span class="ic">＋</span><b>Nouvelle<br>séance</b><span class="note">'+(/attente/.test(sub)?sub:'Note tes exercices')+'</span></button><div class="g fbt" id="tmmini"></div>'+(D?mrCarte():'')+'</div>';
  nb.insertAdjacentHTML('beforebegin',h);nb.remove();tmMini();tmTick();
  if(typeof fmDots==='function'){fmDots(document.getElementById('mrc'))}}catch(e){console.error(e)}};

if(typeof INFO!=='undefined'){INFO.reco={re:/^Récupération des muscles/,t:'Récupération des muscles 💪',h:'Comment c’est calculé',
  q:'Pour chaque groupe musculaire, le pourcentage de récupération après tes dernières séances. À 100 %, le muscle est prêt à être retravaillé à fond.',
  s:['🏋️ Tes séances notées dans Forme','⚡ Ta Forme du jour'],
  c:[['Temps de base','Le temps qu’il faut à ce muscle pour récupérer d’une séance d’environ 8 séries proches de l’échec (voir les repères ci-dessous).'],['Volume','Moins de séries = récup plus courte (jusqu’à −40 %), beaucoup de séries = plus longue (jusqu’à +60 %).'],['Intensité','Séries poussées à l’échec (RIR 0) : +10 %. Séries loin de l’échec (RIR 3 et plus) : −15 %.'],['Cumul','Deux séances rapprochées sur le même muscle s’additionnent.'],['Ta forme','Si ta Forme du jour est rouge, tout récupère 20 % moins vite.'],['Juste après','Un muscle qui vient d’être travaillé tombe à 15 %, puis remonte jusqu’à 100 %.']],
  rt:'Temps de récupération habituels',
  r:[['s1','36 h','Mollets, abdos, avant-bras'],['s2','48 h','Épaules, biceps, triceps'],['s3','60 – 72 h','Pecs, dos, jambes']],
  r2t:'Les couleurs',r2:[['s1','90 – 100 %','Prêt'],['s2','70 – 89 %','Léger seulement'],['s3','< 70 %','Laisse reposer']],
  u:'À choisir quoi travailler aujourd’hui : un muscle encore à 60 % progresse moins et se blesse plus facilement. Les petits muscles récupèrent vite, les gros (et ceux qui travaillent beaucoup en descente, comme les ischios) ont besoin de plus de temps.',
  ref:'Repères tirés des études sur la récupération de la force après un entraînement proche de l’échec : 24 à 48 h pour les petits groupes, 48 à 72 h et plus pour les gros. C’est une estimation : tes sensations comptent aussi.'}}

/* ---------- 2. Ressenti du matin (calibrage) ---------- */
var RS={};try{RS=JSON.parse(localStorage.getItem('forme_ressenti')||'{}')||{}}catch(e){RS={}}
function rsSave(){try{localStorage.setItem('forme_ressenti',JSON.stringify(RS))}catch(e){}}
function rsAuj(){return typeof todayKey==='function'?todayKey():new Date().toISOString().slice(0,10)}
function rsNb(){var n={};Object.keys(RS).forEach(function(k){if(RS[k]>0){n[k]=1}});(D&&D.ressentis||[]).forEach(function(x){if(x.r>0){n[x.d]=1}});return Object.keys(n).length}
var RS_N=[['😫','Épuisé'],['😕','Fatigué'],['😐','Normal'],['🙂','Bien'],['💪','Au top']];
function rsCarte(){var k=rsAuj(),v=RS[k];if(v===-1){return ''}
  if(v>0){return ''}
  return '<div class="g rsc" id="rsc"><div class="q"><span>Ce matin, tu te sens comment ?</span><button onclick="rsPlusTard()">Plus tard</button></div><div class="rsb">'+RS_N.map(function(x,i){return '<button onclick="rsNote('+(i+1)+')"><span>'+x[0]+'</span>'+x[1]+'</button>'}).join('')+'</div></div>'}
function rsPlusTard(){RS[rsAuj()]=-1;rsSave();var e=document.getElementById('rsc');if(e){e.remove()}}
function rsNote(n){var k=rsAuj(),S=typeof formScore==='function'?formScore():{};RS[k]=n;rsSave();if(navigator.vibrate){navigator.vibrate(8)}
  var p={date:k,ressenti:n};if(S.v!=null){p.forme=S.v}(S.parts||[]).forEach(function(x){p[x.k==='vfc'?'f_vfc':x.k==='sommeil'?'f_som':'f_fcr']=Math.round(x.score)});
  if(typeof live==='function'&&live()){call('save',null,p).catch(function(){})}
  var e=document.getElementById('rsc'),N=rsNb();
  if(e){e.innerHTML='<div class="ok">Noté '+RS_N[n-1][0]+' Merci ! '+(N<21?'Encore <b>'+(21-N)+' matin'+(21-N>1?'s':'')+'</b> et Forme comparera ton ressenti à ta note pour ajuster le calcul sur toi.':'Assez de matins pour comparer : regarde la fiche de ta Forme du jour.')+'</div>';setTimeout(function(){var x=document.getElementById('rsc');if(x){x.style.transition='opacity .5s';x.style.opacity='0';setTimeout(function(){if(x.parentNode){x.remove()}},500)}},4000)}}
/* bilan du calibrage : dans la fiche « Forme du jour » */
function rsBilan(){var L={};(D&&D.ressentis||[]).forEach(function(x){if(x.r>0&&x.f!=null){L[x.d]=x}});var a=Object.keys(L).map(function(k){return L[k]});
  if(a.length<7){return '<div class="note" style="margin-top:12px;line-height:1.5">🎯 <b>Calibrage :</b> '+a.length+' matin'+(a.length>1?'s':'')+' noté'+(a.length>1?'s':'')+' sur 21. Réponds à « Tu te sens comment ? » chaque matin : Forme vérifiera si sa note colle à ton ressenti.</div>'}
  var mf=a.reduce(function(s,x){return s+x.f},0)/a.length,mr=a.reduce(function(s,x){return s+x.r},0)/a.length,num=0,df=0,dr=0;
  a.forEach(function(x){num+=(x.f-mf)*(x.r-mr);df+=(x.f-mf)*(x.f-mf);dr+=(x.r-mr)*(x.r-mr)});var r=df&&dr?num/Math.sqrt(df*dr):0;
  var verdict=r>=.5?'colle bien à ton ressenti':r>=.25?'colle à peu près à ton ressenti':'ne colle pas encore à ton ressenti : on ajustera les poids';
  return '<div class="note" style="margin-top:12px;line-height:1.5">🎯 <b>Calibrage sur '+a.length+' matins :</b> ta note '+verdict+' (lien '+Math.round(r*100)+' %).</div>'}
var _rsWeek=renderWeek;renderWeek=function(){_rsWeek.apply(this,arguments);try{var v=document.getElementById('v-week');if(!v||!D||!D.week){return}
  if(typeof DT!=='undefined'&&DT.form){DT.form[3]+=rsBilan()}
  if(!document.getElementById('rsc')&&!(typeof demoMode!=='undefined'&&demoMode&&!(typeof live==='function'&&live()))){var h=rsCarte();if(h){var c0=document.getElementById('c0'),hd=c0&&c0.previousElementSibling;if(hd){hd.insertAdjacentHTML('beforebegin',h)}else{v.insertAdjacentHTML('afterbegin',h)}}}}catch(e){}};

/* ---------- « Aujourd'hui » : plus de carrousel, deux cartes empilées ---------- */
function tdyBuild(){var c=document.getElementById('c0');if(!c||!c.classList.contains('car')){return}
  var sl=[].slice.call(c.children),hero=sl[0],al=sl[1],tip=document.getElementById('tip'),cc=document.getElementById('ccs');if(!hero){return}
  var d=c.nextElementSibling;if(d&&d.classList.contains('dots')){d.remove()}
  var h=c.previousElementSibling;if(h){var sw=h.querySelector('.swh');if(sw){sw.remove()}}
  var box=document.createElement('div');box.className='tdy';box.id='c0';
  hero.classList.remove('slide');hero.classList.add('hero-c');
  if(al&&al!==tip&&al!==cc&&al.querySelector('.al')){var t=document.createElement('div');t.className='tdal';t.innerHTML=[].map.call(al.querySelectorAll('.al'),function(x){return x.outerHTML}).join('');hero.appendChild(t)}
  box.appendChild(hero);
  if(tip||cc){var co=document.createElement('div');co.className='g tdco';if(tip){tip.className='';co.appendChild(tip)}if(tip&&cc){var sp=document.createElement('div');sp.className='tdsep';co.appendChild(sp)}if(cc){cc.className='';co.appendChild(cc)}box.appendChild(co)}
  c.parentNode.replaceChild(box,c)}
var _tdyWeek=renderWeek;renderWeek=function(){_tdyWeek.apply(this,arguments);try{tdyBuild()}catch(e){console.error(e)}};
try{TOUR.forEach(function(t){if(t[0]==='#c0'){t[1]='Ta journée';t[2]='Ta Forme du jour avec les points à surveiller, puis le conseil du jour et le mot du coach juste en dessous.'}})}catch(e){}
