/* Forme · données du bracelet lues chez Google Health :
   zone active, dépense, bilan calories, fréquence cardiaque du jour, VO2 max, température de nuit.
   Les cartes n'apparaissent que si ces données existent (rien ne change pour un iPhone sans bracelet). */
(function(){var css=document.createElement('style');css.textContent=
'.hrr{display:flex;gap:8px;height:120px;margin:6px 0 4px}.hrr>div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}'+
'.hrr .col{position:relative;flex:1;width:100%;max-width:26px;border-radius:9px;background:rgba(var(--fgr),.06)}'+
'.hrr .col i{position:absolute;left:0;right:0;border-radius:9px;background:linear-gradient(180deg,var(--ac),rgba(var(--acr),.35))}'+
'.hrr .col u{position:absolute;left:-3px;right:-3px;height:3px;border-radius:3px;background:var(--t);text-decoration:none}'+
'.hrr span{font-size:10.5px;color:var(--m)}.hrr em{font-style:normal;font-size:10px;color:var(--m);height:12px}'+
'.zbar{height:9px;border-radius:9px;background:rgba(var(--fgr),.08);overflow:hidden;margin:12px 0 4px;position:relative}'+
'.zbar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,rgba(var(--acr),.55),var(--ac));transition:width 1s var(--ease)}'+
'.zbar i.ok{background:linear-gradient(90deg,#3F9A72,#A3E4C2)}'+
'.bal2{display:flex;gap:10px;margin:12px 0 2px}.bal2>div{flex:1;border-radius:16px;padding:10px 12px;background:rgba(var(--fgr),.05)}.bal2 span{display:block;font-size:11px;color:var(--m)}.bal2 b{font-size:17px;font-weight:700}';
document.head.appendChild(css)})();

var GH_AZM=150; /* repère santé : 150 min par semaine */

/* Dépense corrigée : les bracelets (Fitbit surtout) gonflent la dépense des journées actives de 30 à 50 %.
   On repart du métabolisme de base (Mifflin, profil + dernier poids) × 1,2, plus la moitié des calories « en bougeant »
   du bracelet. Jamais au-dessus du chiffre du bracelet. Le chiffre brut reste dans kout_br. */
function koutBase(d){var p=PROF||{},w=(d.weights&&d.weights.length&&pn(d.weights[0].v))||pn(p.poids),h=pn(p.taille),a=pn(p.age);
  if(!w||!h||!a){return null}return (10*w+6.25*h-5*a+(p.sexe==='f'?-161:5))*1.2}
/* sans calories « en bougeant » : on garde 45 % de ce qui dépasse la base */
function koutEst(b,r,k){var e=b?(k!=null?b+k*.5:b+Math.max(0,r-b)*.45):r*.8;return Math.round(Math.min(r,e))}
function koutFix(d){if(!d||!d.week||!d.week.kout||d.week.kout_br){return}
  var w=d.week,b=koutBase(d),ka=w.kact||[],map={};
  w.kout_br=w.kout.slice();
  w.kout=w.kout.map(function(v,i){var r=pn(v);if(r==null){return v}var k=pn(ka[i]),e=koutEst(b,r,k);e=Math.min(r,e);
    if(w.keys&&w.keys[i]){map[w.keys[i]]=e}return e});
  var R=d.roll;
  if(R&&R.kout&&!R.kout_br){R.kout_br=R.kout.slice();R.kout=R.kout.map(function(v,i){var r=pn(v);if(r==null){return v}var k=R.keys&&R.keys[i];return k&&map[k]!=null?map[k]:koutEst(b,r,null)})}
}
(function(){if(typeof init!=='function'){return}var _ini=init;init=function(d){try{koutFix(d)}catch(e){}return _ini.apply(this,arguments)}})();
function ghArr(k){var w=D&&D.week;return (w&&w[k])||[null,null,null,null,null,null,null]}
function ghHas(k){return ghArr(k).some(function(v){return v!=null})}
function ghOn(){return !!D&&(ghHas('kout')||ghHas('azm')||ghHas('hravg'))}
/* jours terminés seulement (aujourd'hui n'est pas fini) */
function ghDone(a){var t=D.week.today;return a.map(function(v,i){return i<t?v:null})}
function ghAzm(){var a=ghArr('azm'),s=sum(a);return{sum:s,pct:Math.round(s/GH_AZM*100),today:a[D.week.today],c:sum(ghArr('azc'))}}
function ghBal(){
  var k=ghDone(ghArr('kcal')),o=ghDone(ghArr('kout')),b=k.map(function(v,i){return v!=null&&o[i]!=null?v-o[i]:null});
  var n=b.filter(function(v){return v!=null}).length;
  if(!n){ /* pas encore de jour complet cette semaine : on prend le dernier jour où on a les deux */
    var ak=ghArr('kcal'),ao=ghArr('kout');for(var i=ak.length-1;i>=0;i--){if(ak[i]!=null&&ao[i]!=null){return{b:b,avg:ak[i]-ao[i],in:ak[i],out:ao[i],n:0,partial:true}}}
    return null}
  return{b:b,avg:avg(b),in:avg(k.filter(function(v,i){return b[i]!=null})),out:avg(o.filter(function(v,i){return b[i]!=null})),n:n}
}
function ghSigned(v,d){return v==null?'—':(v>0?'+':v<0?'−':'')+f(Math.abs(v),d||0)}
function ghBalMsg(B){
  var ob=PROF&&PROF.objectif,v=B.avg;
  if(v<-1000){return['ko','Déficit de plus de 1 000 kcal par jour : c’est trop fort, ton muscle et ta récup risquent d’y passer. Remonte un peu tes apports.']}
  if(ob==='masse'){return v<0?['ko','Tu dépenses plus que tu ne manges : pour prendre du muscle, vise un léger surplus (+200 à +300 kcal).']:v>500?['nt','Surplus de plus de 500 kcal : tu risques de stocker du gras. +200 à +300 suffit.']:['ok','Léger surplus : parfait pour construire du muscle.']}
  if(ob==='seche'||ob==='recompo'){return v>0?['ko','Tu manges plus que tu ne dépenses : pas de sèche possible comme ça.']:v>-250?['nt','Déficit très léger : ça descend lentement. Pour sécher, vise 300 à 700 kcal de moins que ta dépense.']:['ok','Bon déficit pour sécher en gardant ton muscle.']}
  return Math.abs(v)<300?['ok','Apports et dépense bien équilibrés.']:v<0?['nt','Tu es en déficit : bien si tu veux perdre du poids.']:['nt','Tu es en surplus : bien si tu veux prendre du muscle.']
}

/* ---------- cartes ---------- */
function ghAzmSlide(){
  if(!ghHas('azm')){return ''}var A=ghAzm(),ok=A.sum>=GH_AZM;
  return '<div class="g slide tap" onclick="openW(\'azm\')"><div class="lab">Zone active 🔥</div><div class="big">'+f(A.sum)+'<small>min</small></div><div class="note">cette semaine · '+A.pct+' % du repère de '+GH_AZM+(A.today!=null?' · '+f(A.today)+' aujourd’hui':'')+'</div>'+
   '<div class="zbar"><i class="'+(ok?'ok':'')+'" style="width:'+Math.min(100,A.pct)+'%"></i></div>'+spark(ghArr('azm'),Math.max(60,Math.max.apply(null,ghArr('azm').map(function(v){return v||0}))))+
   '<div style="margin-top:12px">'+badge(ok?'ok':A.pct>=60?'nt':'ko',ok?'Repère santé atteint':'Encore '+f(GH_AZM-A.sum)+' min')+'</div></div>';
}
function ghKoutSlide(){
  if(!ghHas('kout')){return ''}var o=ghDone(ghArr('kout')),a=avg(o.filter(function(v){return v!=null})),ka=avg(ghDone(ghArr('kact')).filter(function(v){return v!=null}));
  if(a==null){a=last(ghArr('kout'))}
  return '<div class="g slide tap" onclick="openW(\'kout\')"><div class="lab">Dépense 🔋</div><div class="big">'+nz(a,0,'kcal / jour')+'</div><div class="note">'+'estimée · bracelet corrigé'+(ka!=null?' · dont '+f(ka)+' en bougeant':'')+'</div>'+spark(ghArr('kout'),Math.max(3500,Math.max.apply(null,ghArr('kout').map(function(v){return v||0}))))+'</div>';
}
function ghBalSlide(){
  var B=ghBal();if(!B){return ''}var M=ghBalMsg(B);
  return '<div class="g slide tap" onclick="openW(\'bal\')"><div class="lab">Bilan calories ⚖️</div><div class="big">'+ghSigned(B.avg)+'<small>kcal / jour</small></div><div class="note">mangé '+f(B.in)+' · dépensé '+f(B.out)+(B.partial?' · journée en cours':'')+'</div>'+
   '<div class="bal2"><div><span>Mangé</span><b>'+f(B.in)+'</b></div><div><span>Dépensé</span><b>'+f(B.out)+'</b></div></div><div style="margin-top:12px">'+badge(M[0],B.avg<0?'Déficit':'Surplus')+'</div></div>';
}
function ghHrChart(){
  var mn=ghArr('hrmin'),av=ghArr('hravg'),mx=ghArr('hrmax'),lo=40,hi=Math.max(140,Math.max.apply(null,mx.map(function(v){return v||0}))+5);
  lo=Math.min(lo,Math.min.apply(null,mn.map(function(v){return v||99}))-5);
  function y(v){return (v-lo)/(hi-lo)*100}
  return '<div class="hrr">'+mn.map(function(v,i){var n=v==null||mx[i]==null;
    return '<div><em>'+(n?'':f(mx[i]))+'</em><div class="col">'+(n?'':'<i style="bottom:'+y(v).toFixed(1)+'%;height:'+Math.max(3,y(mx[i])-y(v)).toFixed(1)+'%"></i>'+(av[i]!=null?'<u style="bottom:'+y(av[i]).toFixed(1)+'%"></u>':''))+'</div><em>'+(n?'':f(v))+'</em><span>'+DJ[i]+'</span></div>'}).join('')+'</div>';
}
function ghHrSlide(){
  if(!ghHas('hravg')){return ''}var w=D.week,i=w.today,mn=ghArr('hrmin'),av=ghArr('hravg'),mx=ghArr('hrmax');
  var j=i;while(j>0&&av[j]==null){j--}
  return '<div class="g slide tap" onclick="openW(\'hr\')"><div class="lab">Fréquence cardiaque 💓</div><div class="big">'+nz(av[j],0,'bpm moy.')+'</div><div class="note">'+(j===i?'aujourd’hui':DJ[j])+' · min '+f(mn[j])+' · max '+f(mx[j])+'</div>'+ghHrChart()+'</div>';
}

/* ---------- pages détaillées ---------- */
function ghDetails(){
  var w=D.week;
  if(ghHas('azm')){var A=ghAzm(),az=ghArr('azm');
    DT.azm=['Zone active 🔥',f(A.sum)+'<small>min</small>','cette semaine · repère santé '+GH_AZM+' min',
     '<div class="zbar" style="margin:0 0 18px"><i class="'+(A.sum>=GH_AZM?'ok':'')+'" style="width:'+Math.min(100,A.pct)+'%"></i></div>'+
     bars(az,Math.max(60,Math.max.apply(null,az.map(function(v){return v||0}))),0,function(v){return f(v)},function(v){return v>=30?'ok':''})+
     rows([['Aujourd’hui',u(A.today,0,'min')],['Dont cardio et intense',u(A.c,0,'min')],['Repère atteint',A.pct+' %'],['Moyenne par jour',u(avg(az.filter(function(v){return v!=null})),0,'min')]])+
     '<div class="note" style="margin-top:14px;line-height:1.5">Ce sont les minutes où ton cœur monte assez haut pour compter comme effort (brûle-graisses, cardio, intense). L’OMS conseille 150 minutes par semaine. Une séance de muscu intense en donne souvent 20 à 40, une marche rapide aussi.</div>'];
  }
  if(ghHas('kout')){var o=ghArr('kout'),ka=ghArr('kact');
    DT.kout=['Dépense 🔋',nz(avg(ghDone(o).filter(function(v){return v!=null}))||last(o),0,'kcal'),'par jour terminé · estimée (bracelet corrigé)',
     bars(o,Math.max(3500,Math.max.apply(null,o.map(function(v){return v||0}))),0,function(v){return f(v/1000,1)+'k'})+
     rows([['Aujourd’hui (en cours)',u(o[w.today],0,'kcal')],['Chiffre brut du bracelet (moy.)',u(avg(ghDone(w.kout_br||o).filter(function(v){return v!=null})),0,'kcal')],['Dont en bougeant (moy.)',u(avg(ghDone(ka).filter(function(v){return v!=null})),0,'kcal')],['Total de la semaine',u(sum(o),0,'kcal')]])+
     '<div class="note" style="margin-top:14px;line-height:1.5">Ta dépense = ce que ton corps brûle au repos + tout ce que tu bouges. Les bracelets la surestiment souvent de 30 à 50 % les jours actifs : Forme repart de ton métabolisme de base (âge, taille, poids) et ne garde que la moitié des calories « en bougeant » du bracelet.</div>'];
  }
  var B=ghBal();if(B){var M=ghBalMsg(B),tr=trend(D.weights),kg=B.avg*7/7700,bb=B.b,sg={};bb.forEach(function(v){if(v!=null){sg[Math.abs(v)]=v<0?'−':'+'}});
    DT.bal=['Bilan calories ⚖️',ghSigned(B.avg)+'<small>kcal / jour</small>',B.partial?'journée en cours (pas encore de journée complète)':'moyenne sur '+B.n+' jour'+(B.n>1?'s':'')+' complet'+(B.n>1?'s':''),
     '<div class="bal2" style="margin:0 0 16px"><div><span>Mangé</span><b>'+f(B.in)+' kcal</b></div><div><span>Dépensé</span><b>'+f(B.out)+' kcal</b></div></div>'+
     bars(bb.map(function(v){return v==null?null:Math.abs(v)}),Math.max(1200,Math.max.apply(null,bb.map(function(v){return v==null?0:Math.abs(v)}))),0,function(v){return (sg[v]||'')+f(v)},function(v){return v>1000?'ko':''})+
     rows([['Sur une semaine','≈ '+ghSigned(kg,2)+' kg'],['Ta balance dit',tr?ghSigned(tr.slope*7,2)+' kg / semaine':'—']])+
     '<div class="sxv sx-'+M[0]+'" style="margin-top:14px"><i></i><span>'+M[1]+'</span></div>'+
     '<div class="note" style="margin-top:12px;line-height:1.5">Les barres montrent l’écart de chaque jour terminé. 7 700 kcal ≈ 1 kg de gras. Si ta balance ne suit pas le calcul, c’est souvent que la dépense du bracelet est un peu surestimée ou qu’un repas n’a pas été noté.</div>'];
  }
  if(ghHas('hravg')){var mn=ghArr('hrmin'),mx=ghArr('hrmax'),av=ghArr('hravg');
    DT.hr=['Fréquence cardiaque 💓',nz(avg(av.filter(function(v){return v!=null})),0,'bpm'),'moyenne de la semaine · barre = du plus bas au plus haut',
     ghHrChart()+rows([['Plus bas de la semaine',u(Math.min.apply(null,mn.filter(function(v){return v!=null})),0,'bpm')],['Plus haut de la semaine',u(Math.max.apply(null,mx.filter(function(v){return v!=null})),0,'bpm')],['FC repos (moy.)',u(avg(w.rhr),0,'bpm')]])+
     '<div class="note" style="margin-top:14px;line-height:1.5">Le trait blanc marque ta moyenne du jour. Le plus haut vient en général de ta séance, le plus bas de ta nuit. Une moyenne qui grimpe plusieurs jours de suite sans raison peut signaler de la fatigue.</div>'];
  }
}

/* VO2 max du bracelet : alimente la carte « Cœur & VO2 max » */
function ghVo2(){var a=ghArr('vo2'),k=D.week.keys;for(var i=a.length-1;i>=0;i--){if(a[i]!=null){if(typeof VO2S!=='undefined'&&(!VO2S||VO2S.d<k[i])){VO2S={v:a[i],d:k[i]}}return}}}

/* alertes : déficit trop fort, zone active atteinte, température de nuit */
var _ghAl=alerts;alerts=function(){var a=_ghAl.apply(this,arguments);try{
  var B=ghBal();if(B&&!B.partial&&B.avg<-1000){a.unshift(['ko','Déficit moyen de '+f(-B.avg)+' kcal par jour : trop fort pour garder ton muscle.'])}
  if(ghHas('azm')){var A=ghAzm();if(A.sum>=GH_AZM){a.push(['ok','Zone active : '+f(A.sum)+' min cette semaine, repère de '+GH_AZM+' atteint.'])}}
  var t=ghArr('tdev').filter(function(v){return v!=null}),lt=t.length>=2&&t[t.length-2]>=.5?t[t.length-1]:null; /* deux nuits de suite, sinon la montre se cale encore */
  if(lt!=null&&lt>=.5){a.unshift(['ko','Température de nuit +'+f(lt,1)+' °C au-dessus de ta base : fatigue ou début de rhume possible, vas-y doucement.'])}
}catch(e){}return a};

/* ---------- branchement sur l'accueil ---------- */
function ghInsert(id,html,at){var c=document.getElementById(id);if(!c||!html){return}var t=document.createElement('div');t.innerHTML=html;var el=t.firstChild;
  var ref=at==null?null:c.children[at]||null;c.insertBefore(el,ref);var d=c.nextElementSibling;if(d&&d.classList.contains('dots')){d.insertAdjacentHTML('beforeend','<i></i>')}}
var _bcWeek=renderWeek;renderWeek=function(){
  try{if(D&&D.week){ghVo2()}}catch(e){}
  _bcWeek.apply(this,arguments);
  if(!ghOn()){return}
  ghDetails();
  ghInsert('c2',ghAzmSlide(),0);       /* grande carte de l'activité */
  ghInsert('c2',ghKoutSlide(),null);   /* dans « Voir » */
  ghInsert('c3',ghBalSlide(),1);       /* petite carte de la nutrition */
  ghInsert('c1',ghHrSlide(),3);        /* après VFC */
  /* température de nuit dans la carte VFC */
  var t=ghArr('tdev'),lt=null;for(var i=t.length-1;i>=0;i--){if(t[i]!=null){lt=t[i];break}}
  if(lt!=null){var c1=document.getElementById('c1');if(c1){[].some.call(c1.children,function(s){var l=s.querySelector('.lab');if(l&&/Variabilit/.test(l.textContent)){s.insertAdjacentHTML('beforeend','<div class="note" style="margin-top:8px">🌡️ Température de nuit '+ghSigned(lt,1)+' °C vs ta base</div>');return true}})}}
};
