/* Forme · analyses.js · Analyses de sang (mode avancé) : tableau, normes, comparaison avec le bilan précédent.
   Les résultats sont lus dans l'onglet « Analyses » de la feuille (Date, Catégorie, Analyse, Valeur, Unité, Norme min, Norme max). */
var BIO=null;try{BIO=JSON.parse(localStorage.getItem('forme_bio')||'null')}catch(e){BIO=null}
function bioNum(v){var s=String(v==null?'':v).trim();if(!s){return null}var n=pn(s.replace(/^[<>≤≥]\s*/,''));return n}
function bioParse(values){
  var v=values||[];if(v.length<2){return []}var h=v[0].map(function(x){return String(x).toLowerCase()});
  function col(re){for(var i=0;i<h.length;i++){if(re.test(h[i])){return i}}return -1}
  var cD=col(/^date/),cC=col(/cat/),cA=col(/^analyse|^nom|^param/),cV=col(/^valeur|^r[ée]sultat/),cU=col(/^unit/),cMn=col(/min/),cMx=col(/max/);
  if(cD<0||cA<0||cV<0){return []}
  return v.slice(1).map(function(r){var d=toKey(r[cD]);if(!d||!String(r[cA]||'').trim()){return null}
    return{d:d,c:cC>=0?String(r[cC]||'').trim():'',a:String(r[cA]).trim(),v:String(r[cV]==null?'':r[cV]).trim(),n:bioNum(r[cV]),u:cU>=0?String(r[cU]||'').trim():'',mn:cMn>=0?bioNum(r[cMn]):null,mx:cMx>=0?bioNum(r[cMx]):null}}).filter(Boolean);
}
function bioLoad(){
  if(!live()||gs()){return Promise.resolve()}
  return call('sheet','Analyses').then(function(d){BIO={t:Date.now(),rows:bioParse(d.values)};try{localStorage.setItem('forme_bio',JSON.stringify(BIO))}catch(e){}bioPaint()})
   .catch(function(e){if(/introuvable/i.test(String(e&&e.message))){BIO={t:Date.now(),rows:[]};bioPaint()}});
}
/* statut d'une valeur par rapport à la norme : lo, hi ou ok */
function bioSt(x){if(x.n==null){return 'ok'}if(x.mn!=null&&x.n<x.mn){return 'lo'}if(x.mx!=null&&(x.n>x.mx||(/^>/.test(x.v)&&x.n>=x.mx))){return 'hi'}return 'ok'}
function bioF(n){return String(Math.round(n*1000)/1000).replace('.',',')}
function bioNorm(x){var g=bioF;
  if(x.mn!=null&&x.mx!=null){return g(x.mn)+' – '+g(x.mx)}if(x.mx!=null){return '< '+g(x.mx)}if(x.mn!=null){return '> '+g(x.mn)}return '—'}
function bioVal(x){return esc(x.v||(x.n!=null?bioF(x.n):'—'))}
/* distance à la norme (0 = dans la norme) pour dire si ça s'améliore */
function bioGap(x){if(x.n==null){return 0}if(x.mn!=null&&x.n<x.mn){return (x.mn-x.n)/Math.abs(x.mn||1)}if(x.mx!=null&&x.n>x.mx){return (x.n-x.mx)/Math.abs(x.mx||1)}return 0}
function bioGroups(){
  var R=(BIO&&BIO.rows)||[],by={},order=[];
  R.forEach(function(x){if(!by[x.a]){by[x.a]={a:x.a,c:x.c,h:[]};order.push(x.a)}by[x.a].h.push(x);if(x.c){by[x.a].c=x.c}});
  var L=order.map(function(k){var g=by[k];g.h.sort(function(a,b){return a.d<b.d?1:-1});g.last=g.h[0];g.prev=g.h[1]||null;g.st=bioSt(g.last);return g});
  var dates=R.map(function(x){return x.d}).sort();return{L:L,last:dates.length?dates[dates.length-1]:null}
}
function bioDate(k){var p=k.split('-');return +p[2]+' '+['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][+p[1]-1]+' '+p[0]}
function bioCard(){
  var G=bioGroups();
  if(!G.L.length){return '<div class="g bioc"><div class="note" style="line-height:1.5">Ajoute tes résultats de prise de sang dans l’onglet <b>« Analyses »</b> de ta feuille (Date, Catégorie, Analyse, Valeur, Unité, Norme min, Norme max). Ils apparaîtront ici avec les normes et la comparaison avec ton bilan précédent.</div></div>'}
  var cur=G.L.filter(function(g){return g.last.d===G.last}),out=cur.filter(function(g){return g.st!=='ok'}),
   better=cur.filter(function(g){return g.prev&&bioGap(g.prev)>0&&bioGap(g.last)<bioGap(g.prev)});
  return '<div class="g bioc tap" onclick="bioOpen()"><div class="bioh"><div><div class="note">Dernier bilan</div><b>'+bioDate(G.last)+'</b></div>'+
   badge(out.length?'ko':'ok',out.length?out.length+' hors norme':'Tout est dans la norme')+'</div>'+
   (out.length?'<div class="biol">'+out.map(function(g){return '<div><span>'+esc(g.a)+'</span><em class="tko">'+bioVal(g.last)+' <small>'+esc(g.last.u)+'</small> '+(g.st==='lo'?'↓':'↑')+'</em></div>'}).join('')+'</div>':'')+
   '<div class="note" style="margin-top:10px">'+cur.length+' analyses'+(better.length?' · '+better.length+' en progrès':'')+' · touche pour tout voir</div></div>';
}
function bioRow(g){
  var x=g.last,p=g.prev,st=g.st,cls=st==='ok'?'':'tko',dv='';
  if(p&&p.n!=null&&x.n!=null){var dd=x.n-p.n,gb=bioGap(x)-bioGap(p),good=gb<0?1:gb>0?-1:0;
    dv='<em class="'+(good>0?'tok':good<0?'tko':'')+'">avant '+bioVal(p)+' ('+p.d.slice(0,7).split('-').reverse().join('/')+') '+(dd>0?'↑':dd<0?'↓':'=')+'</em>'}
  else{dv='<em>pas de valeur avant</em>'}
  return '<details class="bior"><summary><span class="bion1">'+esc(g.a)+'</span><b class="'+cls+'">'+bioVal(x)+' <small>'+esc(x.u)+'</small>'+(st==='lo'?' ↓':st==='hi'?' ↑':'')+'</b><span class="bion2">Norme '+bioNorm(x)+'</span>'+dv+'</summary>'+
   '<div class="bioh2">'+g.h.map(function(y){var s=bioSt(y);return '<div><span>'+bioDate(y.d)+'</span><b class="'+(s==='ok'?'':'tko')+'">'+bioVal(y)+' '+esc(y.u)+'</b></div>'}).join('')+'</div></details>';
}
function bioOpen(){
  var G=bioGroups(),cats=[],by={};G.L.forEach(function(g){var c=g.c||'Autres';if(!by[c]){by[c]=[];cats.push(c)}by[c].push(g)});
  openSh('<div class="sh-h"><div class="big" style="font-size:28px;margin:0">Analyses de sang</div><button class="gb" onclick="closeSh()" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
   '<div class="note" style="margin:2px 4px 12px;line-height:1.5">Dernier bilan du '+(G.last?bioDate(G.last):'—')+'. À droite, la valeur précédente : <span class="tok">vert</span> si elle se rapproche de la norme, <span class="tko">rouge</span> si elle s’en éloigne. Touche une ligne pour voir l’historique.</div>'+
   cats.map(function(c){var L=by[c].slice().sort(function(a,b){var o={lo:0,hi:0,ok:1};return o[a.st]-o[b.st]});
     return '<div class="lab" style="margin:16px 4px 4px">'+esc(c)+'</div><div class="g biot">'+L.map(bioRow).join('')+'</div>'}).join('')+
   '<div class="note" style="margin:16px 4px 4px;line-height:1.5">Les normes sont celles de ton laboratoire. Une valeur légèrement hors norme n’est pas forcément un problème : c’est ton médecin qui interprète le bilan.</div>');
  document.body.classList.add('full');
}
function bioPaint(){var el=$('#bioslot');if(el){el.innerHTML=bioCard()}}
var _bioMoi=renderMoi;renderMoi=function(){_bioMoi.apply(this,arguments);if(fmSimple()){return}
  var root=$('#v-moi');if(!root||$('#bioslot')){return}var h=[].filter.call(root.querySelectorAll('h2'),function(x){return /Appareils/.test(x.textContent)})[0];
  var w=document.createElement('div');w.innerHTML='<h2>Analyses de sang 🩸</h2><div id="bioslot"></div>';
  if(h){while(w.firstChild){root.insertBefore(w.firstChild,h)}}else{while(w.firstChild){root.appendChild(w.firstChild)}}
  bioPaint();if(!BIO||Date.now()-(BIO.t||0)>6e5){bioLoad()}};
