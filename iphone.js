/* Forme · iPhone : lien d'installation, ajout à l'écran d'accueil, liaison avec Apple Santé (Health Auto Export) */

/* 1. Lien d'installation envoyé par Gino : #forme=… relie l'appli à la feuille du testeur (avant le démarrage) */
(function(){var m=/^#forme=([A-Za-z0-9_-]+)/.exec(location.hash||'');if(!m){return}
  try{var b=m[1].replace(/-/g,'+').replace(/_/g,'/');while(b.length%4){b+='='}
    var o=JSON.parse(decodeURIComponent(escape(atob(b))));
    if(o&&o.u&&o.k){localStorage.setItem('forme_cfg',JSON.stringify({url:o.u,key:o.k}));localStorage.removeItem('forme_cache');
      if(o.n){localStorage.setItem('forme_name',o.n)}sessionStorage.setItem('forme_bienvenue',o.n||'1')}}catch(e){}
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}})();

function ipIOS(){var u=navigator.userAgent||'';return /iPad|iPhone|iPod/.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function ipStandalone(){return !!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches))}
function ipLu(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ipEcrit(k,v){try{localStorage.setItem(k,v)}catch(e){}}

(function(){var css=document.createElement('style');css.textContent=
'.ipb{margin:4px 0 14px;padding:14px 16px;display:flex;align-items:center;gap:12px}.ipb>div{flex:1;min-width:0}.ipb b{font-weight:600}.ipb .note{margin-top:3px;line-height:1.4}.ipb .x{flex:none;background:none;border:0;color:var(--m);font-size:20px;padding:4px 6px}'+
'.ipg ol{margin:6px 0 0;padding:0;list-style:none;counter-reset:s}.ipg li{counter-increment:s;position:relative;padding:12px 0 14px 44px;border-bottom:1px solid rgba(var(--fgr),.07);font-size:15px;line-height:1.5}'+
'.ipg li:before{content:counter(s);position:absolute;left:0;top:12px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--acr),.18);color:var(--ac2);font-weight:700;font-size:14px}'+
'.ipg b{font-weight:600}.ipg code{font:600 13px ui-monospace,Menlo,monospace;background:rgba(var(--fgr),.08);padding:2px 6px;border-radius:6px}'+
'.ipg .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.ipg .ch span{font-size:12.5px;padding:5px 10px;border-radius:99px;background:rgba(var(--fgr),.07)}'+
'.ipg .cp{display:block;width:100%;margin-top:10px;padding:13px;font-weight:600;text-align:center;text-decoration:none;color:var(--t)}.ipg .st{margin:16px 0 4px;padding:14px 16px;border-radius:18px;background:rgba(var(--fgr),.05);font-size:14px;line-height:1.5}';
document.head.appendChild(css)})();

/* 2. État de la réception Apple Santé (feuille de testeur seulement) */
var HAES=null,HAEASK=0;
function haeCheck(force){if(typeof CFG==='undefined'||!CFG||!CFG.url){return Promise.resolve(null)}if(!force&&Date.now()-HAEASK<60000){return Promise.resolve(HAES)}HAEASK=Date.now();
  return call('hae').then(function(s){var avant=JSON.stringify(HAES);HAES=s&&s.testeur?s:null;if(JSON.stringify(HAES)!==avant&&typeof renderWeek==='function'){renderWeek()}return HAES}).catch(function(){return null})}
function haeUrl(){return CFG&&CFG.url?CFG.url+'?api=hae&key='+encodeURIComponent(CFG.key):''}
function haeCopier(b){var u=haeUrl();if(!u){return}
  var ok=function(){b.textContent='Adresse copiée ✅';setTimeout(function(){b.textContent='Copier l’adresse'},2500)};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(ok,function(){prompt('Copie cette adresse :',u)})}else{prompt('Copie cette adresse :',u)}}
function haeEtatTxt(){return !HAES?'':HAES.derniere?'✅ Dernier envoi reçu : <b>'+esc(HAES.derniere)+'</b> ('+HAES.envois+' envoi'+(HAES.envois>1?'s':'')+' en tout).':'⏳ Aucun envoi reçu pour l’instant.'}
function haeGuide(){
  openSh('<div class="sh-h"><div class="lab" style="font-size:15px">Relier Apple Santé ⌚</div><button class="gb" onclick="closeSh()" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
  '<div class="big" style="font-size:26px;margin:0 2px 4px;white-space:normal">5 minutes, une seule fois</div><div class="note" style="margin:0 2px 8px;line-height:1.5">L’appli <b>Health Auto Export</b> envoie toute seule tes données de l’iPhone et de ta montre vers Forme. Ses menus sont en anglais : les mots exacts sont en gras.</div>'+
  '<div class="ipg"><ol>'+
  '<li>Installe <b>Health Auto Export – JSON+CSV</b> depuis l’App Store, ouvre-la et <b>autorise tout</b> quand elle demande l’accès à Santé.<a class="g pill cp" href="https://apps.apple.com/app/id1115567069" target="_blank" rel="noopener">Ouvrir l’App Store</a></li>'+
  '<li>Lance l’<b>essai gratuit de 7 jours</b> de la version Premium : c’est elle qui envoie les données toute seule. Tu pourras décider après.</li>'+
  '<li>Va dans l’onglet <b>Automations</b>, touche <b>+</b>, puis choisis le type <b>REST API</b>.</li>'+
  '<li>Dans <b>URL</b>, colle ton adresse Forme :<button class="g pill on cp" onclick="haeCopier(this)">Copier l’adresse</button><div class="note" style="margin-top:6px">Elle est personnelle : ne la partage avec personne.</div></li>'+
  '<li><b>Data Type</b> : <b>Health Metrics</b>. Dans <b>Health Metrics</b>, coche :<div class="ch"><span>Step Count</span><span>Active Energy</span><span>Resting Energy</span><span>Heart Rate</span><span>Resting Heart Rate</span><span>Heart Rate Variability</span><span>Blood Oxygen Saturation</span><span>Respiratory Rate</span><span>Sleep Analysis</span><span>Apple Exercise Time</span><span>VO2 Max</span></div><div class="note" style="margin-top:8px">Si tu notes tes repas (Cronometer…), coche aussi :</div><div class="ch"><span>Dietary Energy</span><span>Protein</span><span>Carbohydrates</span><span>Total Fat</span></div></li>'+
  '<li>Réglages de l’envoi : <b>Export Format</b> = <code>JSON</code>, <b>Period</b> = <code>Default</code>, <b>Aggregation</b> = <code>Days</code>, <b>Sync Cadence</b> = <code>30 minutes</code>.</li>'+
  '<li>Active l’automatisation (interrupteur en haut), touche <b>Update</b> pour enregistrer, puis <b>Export</b> pour faire un premier envoi.</li>'+
  '<li>Ajoute le <b>widget Automations</b> de Health Auto Export sur ton écran d’accueil : sans lui, l’iPhone n’envoie rien en arrière-plan.</li>'+
  '</ol><div class="st" id="haest">'+(haeEtatTxt()||'Touche « Vérifier » après ton premier envoi.')+'</div>'+
  '<button class="g pill on cp" onclick="this.textContent=\'Vérification…\';var b=this;haeCheck(true).then(function(){var s=document.getElementById(\'haest\');if(s){s.innerHTML=haeEtatTxt()||\'Pas encore de réponse de ta feuille.\'}b.textContent=\'Vérifier\'})">Vérifier</button></div>')}

/* 3. Bandeaux sur l'accueil */
var _ipWeek=renderWeek;renderWeek=function(){_ipWeek.apply(this,arguments);var v=document.getElementById('v-week');if(!v){return}
  try{
    var bv=sessionStorage.getItem('forme_bienvenue');if(bv){sessionStorage.removeItem('forme_bienvenue');setTimeout(function(){toast(bv.length>1?'Bienvenue '+bv+' ! Forme est reliée à ta feuille 🎉':'Forme est reliée à ta feuille 🎉')},900)}
  }catch(e){}
  if(typeof live==='function'&&live()&&!HAES&&Date.now()-HAEASK>60000){haeCheck()}
  if(HAES&&!HAES.derniere&&!document.getElementById('haewarn')){
    v.insertAdjacentHTML('afterbegin','<div class="g ipb" id="haewarn"><div><b>⌚ Relie Apple Santé</b><div class="note">Pour voir ton sommeil, tes pas et ton cœur. 5 minutes, une seule fois.</div></div><button class="g pill on" style="flex:none" onclick="haeGuide()">C’est parti</button></div>')}
  if(ipIOS()&&!ipStandalone()&&!ipLu('forme_a2hs')&&!document.getElementById('a2hs')){
    v.insertAdjacentHTML('afterbegin','<div class="g ipb" id="a2hs"><div><b>📲 Installe Forme sur ton iPhone</b><div class="note">Touche <b>Partager</b> (le carré avec une flèche ⬆️ en bas de Safari), puis <b>« Sur l’écran d’accueil »</b>. Forme s’ouvrira comme une vraie appli.</div></div><button class="x" aria-label="Masquer" onclick="ipEcrit(\'forme_a2hs\',\'1\');var e=document.getElementById(\'a2hs\');if(e){e.remove()}">✕</button></div>')}
};

/* 4. Ligne dans Réglages */
document.addEventListener('DOMContentLoaded',function(){if(typeof openSet!=='function'){return}
  var _ipSet=openSet;openSet=function(){_ipSet.apply(this,arguments);try{if(!HAES||document.getElementById('haerow')){return}
    var t=document.getElementById('tsw'),r=t&&t.closest('.setrow');if(!r){return}
    r.insertAdjacentHTML('afterend','<div class="g setrow" id="haerow"><div><b style="font-weight:600">Apple Santé ⌚</b><div class="note">'+(HAES.derniere?'Dernier envoi : '+esc(HAES.derniere):'Pas encore relié')+'</div></div><button class="g pill'+(HAES.derniere?'':' on')+'" onclick="haeGuide()">'+(HAES.derniere?'Guide':'Relier')+'</button></div>')}catch(e){}}});
