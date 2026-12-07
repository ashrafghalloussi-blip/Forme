/* Forme · Récupération des muscles (onglet Entraînement) + ressenti du matin (calibrage de la Forme du jour) */
(function(){var css=document.createElement('style');css.textContent=
'.mrc{margin:4px 0 16px}.mrc .lab{margin-bottom:4px}.mrs{font-size:13.5px;line-height:1.5;margin:6px 0 12px;color:var(--t)}.mrs b{font-weight:600}'+
'.mrl{display:flex;flex-direction:column;gap:11px}.mrr{display:grid;grid-template-columns:96px 1fr 52px;align-items:center;gap:10px}'+
'.mrr .n{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mrr .p{font-size:14px;font-weight:700;text-align:right;white-space:nowrap}'+
'.mrr .b{height:8px;border-radius:8px;background:rgba(var(--fgr),.08);overflow:hidden}.mrr .b i{display:block;height:100%;border-radius:8px;transition:width .8s var(--ease)}'+
'.mrr .s{grid-column:1/4;margin-top:-6px;font-size:11.5px;color:var(--m)}'+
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
function mrGroupes(){var g=(D&&D.week&&D.week.muscles||[]).map(function(m){return m.n});(D&&D.mhist||[]).forEach(function(s){if(g.indexOf(s.g)<0){g.push(s.g)}});return g}
function mrCarte(){
  if(!D||!D.week){return ''}var hist=D.mhist||[],S=typeof formScore==='function'?formScore():{},ralenti=S.v!=null&&S.v<30,G=mrGroupes();if(!G.length){return ''}
  var L=G.map(function(g){var e=mrEtat(g,hist,ralenti);e.g=g;if(e.p<90){e.h=mrQuand(g,hist,ralenti)}return e});
  var prets=L.filter(function(e){return e.p>=90&&e.der}).map(function(e){return e.g}),attente=L.filter(function(e){return e.p<70}).sort(function(a,b){return a.p-b.p});
  var jamais=L.filter(function(e){return !e.der}).map(function(e){return e.g});
  var resume=attente.length?'<b>À laisser reposer :</b> '+attente.map(function(e){return e.g.toLowerCase()+' ('+e.p+' %, prêt '+mrJour(e.h)+')'}).join(', ')+'.':'<b>Tout est récupéré</b> : choisis ta séance librement.';
  if(prets.length||jamais.length){resume+='<br><b>Prêts à fond :</b> '+prets.concat(jamais).map(function(x){return x.toLowerCase()}).join(', ')+'.'}
  if(ralenti){resume+='<br><span style="color:var(--m)">Ta Forme du jour est basse : la récupération est comptée 20 % plus lente.</span>'}
  return '<div class="g mrc" id="mrc" style="padding:16px"><div class="lab">Récupération des muscles 💪</div><div class="mrs">'+resume+'</div><div class="mrl">'+L.slice().sort(function(a,b){return a.p-b.p}).map(function(e){
    var c=e.p>=90?'var(--ok)':e.p>=70?'#F2B65A':'var(--ko)';
    return '<div class="mrr"><span class="n">'+esc(e.g)+'</span><div class="b"><i style="width:'+e.p+'%;background:'+c+'"></i></div><span class="p" style="color:'+c+'">'+e.p+' %</span><div class="s">'+(e.der?mrDepuis(e.der.d)+' · '+(e.der.stim||e.der.sets)+' série'+((e.der.stim||e.der.sets)>1?'s':'')+(e.der.rir!=null?' · RIR '+String(e.der.rir).replace('.',','):'')+(e.p<90?' · prêt '+mrJour(e.h):''):'pas travaillé ces 12 derniers jours')+'</div></div>'}).join('')+'</div></div>'}
var _mrForce=renderForce;renderForce=function(){_mrForce.apply(this,arguments);try{var v=document.getElementById('v-force');if(!v||!D){return}var old=document.getElementById('mrc');if(old){old.remove()}
  var h=mrCarte();if(!h){return}var a=v.querySelector('.tmd')||v.querySelector('.newses');if(a){a.insertAdjacentHTML('afterend',h)}else{v.insertAdjacentHTML('afterbegin',h)}
  if(typeof fmDots==='function'){fmDots(document.getElementById('mrc'))}}catch(e){}};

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
