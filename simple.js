/* Forme · Mode simple / mode avancé, pastilles ⓘ « Comprendre », phrases de verdict, mots sans jargon.
   Mode simple : une carte par section + une phrase qui résume. Mode avancé : tout, comme avant.
   Les nouveaux arrivent en mode simple ; ceux qui utilisaient déjà Forme restent en mode avancé. */
(function(){var css=document.createElement('style');css.textContent=
'.vd{display:flex;align-items:flex-start;gap:10px;margin:8px 6px 14px;font-size:14.5px;line-height:1.45;color:var(--t)}'+
'.vd i{flex:0 0 9px;height:9px;border-radius:50%;margin-top:6px;background:var(--ok);box-shadow:0 0 0 4px rgba(127,207,163,.15)}'+
'.vd i.nt{background:#F2B65A;box-shadow:0 0 0 4px rgba(242,182,90,.15)}.vd i.ko{background:var(--ko);box-shadow:0 0 0 4px rgba(255,120,120,.15)}.vd i.no{background:rgba(var(--fgr),.3);box-shadow:none}'+
'.ib{display:inline-grid;place-items:center;width:28px;height:22px;vertical-align:-5px;margin:-4px -4px -4px 0;padding:0;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
'.ib b{width:18px;height:18px;border-radius:50%;border:1.5px solid rgba(var(--fgr),.32);display:grid;place-items:center;font:italic 700 11px Georgia,serif;color:var(--m)}'+
'.ib:active b{background:rgba(var(--acr),.25);border-color:var(--ac)}'+
'.fm-solo{position:relative}.fm-solo+.fm-solo,#eauc.fm-e{margin-top:14px}'+
'.allb{display:flex;align-items:center;gap:14px;width:100%;margin:26px 0 8px;padding:16px 18px;border-radius:22px;text-align:left}'+
'.allb .ai{flex:0 0 40px;height:40px;border-radius:14px;display:grid;place-items:center;background:rgba(var(--acr),.16);font-size:19px}'+
'.allb b{display:block;font-size:15.5px;font-weight:600}.allb span{font-size:12.5px;color:var(--m);line-height:1.4;display:block;margin-top:2px}.allb em{margin-left:auto;font-style:normal;color:var(--m);font-size:20px}'+
'.fmback{display:block;margin:26px auto 6px;padding:11px 18px;font-size:13.5px}'+
'.inf h4{margin:18px 2px 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--m);font-weight:600}'+
'.inf p{margin:0 2px;font-size:15px;line-height:1.55}'+
'.inf .src{display:flex;flex-wrap:wrap;gap:8px;margin:2px}.inf .src span{padding:7px 12px;border-radius:99px;background:rgba(var(--fgr),.07);font-size:13px}'+
'.inf .calc{border-radius:18px;background:rgba(var(--fgr),.05);padding:6px 14px;margin:4px 0 0}'+
'.inf .calc div{display:flex;gap:10px;font-size:14px;line-height:1.45;padding:8px 0}.inf .calc div+div{border-top:1px solid rgba(var(--fgr),.07)}.inf .calc b{flex:0 0 86px;font-weight:600}'+
'.inf .scale{display:flex;gap:6px;margin:6px 0 0}.inf .scale div{flex:1;min-width:0;border-radius:14px;padding:10px 10px 11px;font-size:12.5px;line-height:1.35}.inf .scale b{display:block;font-size:14.5px;margin-bottom:2px}'+
'.inf .s1{background:rgba(127,207,163,.14)}.inf .s1 b{color:var(--ok)}.inf .s2{background:rgba(242,182,90,.14)}.inf .s2 b{color:#F2B65A}.inf .s3{background:rgba(255,120,120,.13)}.inf .s3 b{color:var(--ko)}'+
'.inf .ref{margin:18px 2px 4px;font-size:12px;color:var(--m);line-height:1.5}.inf .bk{margin-top:18px;width:100%;padding:13px}';
document.head.appendChild(css)})();

/* ---------- le mode ---------- */
var FMODE=null;
try{FMODE=localStorage.getItem('forme_mode');if(!FMODE){
  var fmOld=!!(localStorage.getItem('forme_cfg')||localStorage.getItem('forme_cache')||localStorage.getItem('forme_mes')||localStorage.getItem('forme_tour'));
  FMODE=fmOld?'avance':'simple';localStorage.setItem('forme_mode',FMODE)}}catch(e){FMODE=FMODE||'simple'}
function fmSimple(){return FMODE!=='avance'}
function fmSetMode(m){FMODE=m;try{localStorage.setItem('forme_mode',m)}catch(e){}if(navigator.vibrate){navigator.vibrate(8)}
  if(typeof renderWeek==='function'&&D){renderWeek()}scrollTo({top:0,behavior:'smooth'});
  var s=document.getElementById('fmsw');if(s){s.classList.toggle('on',m==='avance')}}

/* ---------- fiches « Comprendre » ---------- */
function fmT(){return (D&&D.targets)||{}}
function fmR(a,b,c){return[['s1',a[0],a[1]],['s2',b[0],b[1]],['s3',c[0],c[1]]]}
var INFO={
 form:{re:/^Forme du jour/,t:'Forme du jour ⚡',h:'Comprendre ta note',
  q:'Une note sur 100 qui dit si ton corps a récupéré et s’il est prêt pour un gros effort aujourd’hui.',
  s:['⌚ Ta montre','💓 Ta VFC','😴 Tes 7 dernières nuits','❤️ Ta FC repos'],
  c:function(){var S=D?formScore():{};return[['VFC · 40 %','La moyenne de ta variabilité cardiaque sur tes 7 dernières nuits, comparée à ta moyenne de fond'+(S.vb?' ('+f(S.vb)+' ms)':'')+'. Une seule nuit bouge trop (±10 % est normal), la tendance sur 7 jours est plus fiable. À ta moyenne = 70 pts ; +10 % = 100 ; −5 % = 45 ; −10 % = 20.'],['Sommeil · 35 %','Ta dernière nuit (60 %) et la moyenne de tes 7 dernières nuits (40 %) : 9 h = 100, 8 h = 85, 7 h = 65, 6 h = 40. Moins 5 à 10 pts si tes nuits sont très inégales.'],['FC repos · 25 %','Comparée à ta moyenne'+(S.base?' ('+f(S.base)+' bpm)':'')+'. À ta moyenne = 70 pts ; chaque battement en dessous +8, au-dessus −10.'],['En plus','−10 si ta température de nuit est haute deux nuits de suite, −5 si ta respiration de nuit accélère, −5 après un gros déficit calorique la veille.']]},
  r:fmR(['65 – 100','Prêt à pousser'],['30 – 64','Séance normale'],['0 – 29','Lève le pied']),
  u:'À choisir l’intensité de ta séance : charges lourdes quand c’est vert, séance plus légère quand c’est orange, repos ou mobilité quand c’est rouge.',
  ref:'Même logique que le score d’aptitude de Google (VFC, sommeil de la semaine, FC repos, mêmes paliers), avec en plus des signaux que Google ne compte pas. La VFC est le meilleur indicateur de récupération connu, mais elle se compare seulement à toi-même. Ce n’est pas un avis médical.'},
 alerts:{re:/à surveiller|dans les clous/,t:'Les points à surveiller 👀',
  q:'Forme compare ta semaine à tes cibles et te montre ce qui cloche en premier, puis ce qui va bien.',
  s:['📊 Toutes tes données de la semaine'],
  c:function(){var t=fmT();return[['Sommeil','Moyenne sous '+f(t.sleep||7)+' h par nuit.'],['Protéines','Moins de 90 % de ta cible ('+f(t.prot||160)+' g).'],['Sodium','Au-dessus de ton plafond ('+f(t.sodium||4000)+' mg).'],['Eau','Moins de 75 % de ta cible.'],['Muscles','Un groupe sans aucune série cette semaine.']]},
  u:'À savoir quoi corriger en priorité, sans fouiller dans tous les chiffres.'},
 tip:{re:/^Conseil du jour/,t:'Conseil du jour 💡',
  q:'Un conseil court, choisi chaque jour selon ta semaine (sommeil, protéines, eau, séances…) et ton objectif.',
  s:['📊 Ta semaine','👤 Ton profil'],u:'Un petit geste concret à faire aujourd’hui.'},
 coach:{re:/mot du coach/,t:'Le mot du coach 🧠',
  q:'Un retour personnalisé écrit par une intelligence artificielle (Gemini, de Google) après chaque séance.',
  s:['🏋️ Tes séances','😴 Ton sommeil','🍽️ Ta nutrition','⌚ Ton bracelet'],
  c:[['Comment','Le coach lit ta semaine entière et tes charges, avec des consignes de prudence écrites pour Forme : pas de régime extrême, pas de diagnostic.']],
  u:'Savoir quoi garder et quoi changer pour ta prochaine séance.',ref:'Une IA peut se tromper : ce n’est pas un avis médical.'},
 sleep:{re:/^Sommeil/,t:'Sommeil 😴',
  q:'Combien de temps tu as dormi en moyenne par nuit cette semaine, avec le sommeil profond et le sommeil paradoxal (REM).',
  s:['⌚ Ta montre','📱 Google Health'],
  c:[['Chaque jour','La nuit qui s’est terminée ce matin-là : jeudi = nuit de mercredi à jeudi.'],['Siestes','Ignorées : seule la nuit principale compte.'],['Profond','Le sommeil qui répare les muscles (souvent 13 à 23 % de la nuit).'],['REM','Le sommeil des rêves, utile à la mémoire (environ 20 à 25 %).']],
  r:fmR(['7 – 9 h','Idéal'],['6 – 7 h','Un peu court'],['< 6 h','Trop court']),
  u:'C’est la nuit que le muscle se répare. Sous 7 h, la récupération ralentit et la faim augmente, ce qui complique une sèche.',
  ref:'Recommandations de la National Sleep Foundation (2015) pour les 18-25 ans.'},
 rhr:{re:/^FC repos/,t:'FC repos ❤️',
  q:'Le nombre de battements de ton cœur par minute quand tu es au repos complet, mesuré la nuit.',
  s:['⌚ Ta montre','📱 Google Health'],
  c:function(){var S=D?formScore():{};return[['Semaine','La moyenne de tes nuits.'],['Référence','Ta moyenne de l’année'+(S.base?' : '+f(S.base)+' bpm':'')+'. On te compare à toi-même.']]},
  r:fmR(['Sous ta réf.','Bien récupéré'],['+1 à +3','Normal'],['+3 et plus','Fatigue possible']),
  u:'Une FC repos qui monte plusieurs jours de suite signale de la fatigue, du stress ou un début de maladie : c’est le moment d’alléger.',
  ref:'Chez l’adulte, 60 à 80 bpm est courant ; les sportifs descendent souvent sous 60.'},
 hrv:{re:/^Variabilit/,t:'Variabilité cardiaque & oxygène',
  q:'La VFC (variabilité de la fréquence cardiaque) mesure les petites différences de temps entre deux battements. Plus elle est haute, plus ton corps est reposé. L’oxygène (SpO₂) dit à quel point ton sang est chargé en oxygène.',
  s:['⌚ Ta montre, la nuit','📱 Google Health'],
  c:function(){var b=D&&D.reports&&D.reports.yearAgg&&D.reports.yearAgg.vfc;return[['VFC','Moyenne de tes nuits, en millisecondes. Elle est très personnelle : on la compare seulement à toi-même.'],['Ta moyenne',b?f(b)+' ms depuis le début de l’année : c’est ta référence.':'Elle se calcule dès que ta montre a envoyé quelques nuits.'],['Oxygène','Moyenne de tes nuits, en %.'],['Respiration','Nombre de respirations par minute pendant ta nuit.']]},
  rt:'Repères VFC (comparée à ta moyenne)',
  r:function(){var b=D&&D.reports&&D.reports.yearAgg&&D.reports.yearAgg.vfc;
    return b?fmR(['≥ '+f(b*.95)+' ms','Bien reposé'],[f(b*.9)+' – '+f(b*.95)+' ms','Un peu fatigué'],['< '+f(b*.9)+' ms','Allège ta séance'])
      :fmR(['≥ ta moyenne','Bien reposé'],['−5 à −10 %','Un peu fatigué'],['< −10 %','Allège ta séance'])},
  r2t:'Repères oxygène',
  r2:fmR(['95 – 100 %','Normal'],['90 – 94 %','À surveiller'],['< 90 %','Parles-en à un médecin']),
  u:'Une VFC qui baisse plusieurs jours de suite = fatigue accumulée : allège tes séances et soigne ton sommeil.',
  ref:'Seuils VFC : −5 % de ta moyenne = vigilance, −10 % = fatigue (ceux de l’onglet Paramètres de ta feuille). Les valeurs d’oxygène d’une montre sont moins précises qu’un appareil médical.'},
 vo2:{re:/^Cœur & VO2/,t:'Cœur & VO2 max ❤️',
  q:'La VO2 max, c’est la quantité maximale d’oxygène que ton corps peut utiliser pendant un effort. Plus elle est haute, plus ton cœur est en forme. Ton âge cardio, c’est l’âge auquel ta VO2 max correspond en moyenne.',
  s:['🧮 Calcul (âge + FC repos)','⌚ Ton bracelet','🚶 Test de marche'],
  c:[['Calcul','15,3 × FC max ÷ FC repos, avec FC max = 208 − 0,7 × ton âge.'],['Bracelet','La VO2 max de ta montre, si elle en donne une.'],['Test','1,6 km de marche rapide : c’est le plus précis des trois.'],['Retenue','Ton test s’il a moins de 3 mois, sinon le bracelet, sinon le calcul.']],
  r:fmR(['Plus jeune','que ton âge'],['Égal','à ton âge'],['+5 ans','ou plus']),
  u:'C’est l’un des meilleurs indicateurs de santé à long terme. Le cardio (marche rapide, vélo, course) la fait monter en quelques semaines.',
  ref:'Âge cardio calculé avec les moyennes de l’étude norvégienne HUNT3. Formules : Uth (2004) et Tanaka (2001).'},
 hr:{re:/^Fréquence cardiaque/,t:'Fréquence cardiaque 💓',
  q:'Ton cœur sur toute la journée : le plus bas, la moyenne et le plus haut de chaque jour.',
  s:['⌚ Ta montre','📱 Google Health'],
  c:[['Plus bas','En général pendant ta nuit.'],['Plus haut','En général pendant ta séance ou un effort.'],['Moyenne','Sur toute la journée.']],
  u:'Une moyenne qui grimpe plusieurs jours sans raison peut signaler de la fatigue ou du stress.'},
 steps:{re:/^Pas\b/,t:'Pas 👟',
  q:'Le nombre de pas que tu fais par jour.',
  s:['📱 Ton téléphone','⌚ Ta montre'],
  c:[['Calcul','Si tu as les deux, Forme garde le plus grand chiffre de la journée.']],
  r:fmR(['10 000 +','Objectif'],['6 – 10 000','Correct'],['< 6 000','Trop peu']),
  u:'Marcher brûle des calories sans fatiguer tes muscles : c’est un allié discret de la sèche.',
  ref:'Les études montrent un vrai bénéfice pour la santé dès 7 000 à 8 000 pas par jour (méta-analyse The Lancet Public Health, 2022).'},
 sets:{re:/^Entraînement/,t:'Entraînement 🏋️',
  q:'Tes séries efficaces de la semaine, et le poids total que tu as soulevé.',
  s:['🏋️ Tes séances notées dans Forme'],
  c:[['Séries efficaces','Les séries que tu as poussées proche de l’échec : il te restait 2 répétitions ou moins en réserve (RIR 0, 1 ou 2). Ce sont elles qui font vraiment progresser.'],['Poids total','Charge × répétitions, additionné sur toutes tes séries.']],
  r:fmR(['10 – 20','séries par muscle'],['5 – 9','un peu peu'],['< 5','pas assez']),
  u:'À vérifier que chaque muscle reçoit assez de travail chaque semaine pour grossir.',
  ref:'Repère de 10 à 20 séries par muscle et par semaine : méta-analyse de Schoenfeld et coll. (2017).'},
 muscles:{re:/^Répartition des séries/,t:'Répartition des séries 🍩',
  q:'Comment tes séries efficaces se répartissent entre tes groupes musculaires cette semaine.',
  s:['🏋️ Tes séances notées dans Forme'],
  c:[['Calcul','Chaque exercice compte pour son muscle principal.']],
  u:'À repérer un muscle oublié avant qu’il prenne du retard.'},
 zone:{re:/^Zone active/,t:'Zone active 🔥',
  q:'Les minutes où ton cœur monte assez haut pour compter comme un vrai effort.',
  s:['⌚ Ta montre','📱 Google Health'],
  c:[['Zones','Brûle-graisses, cardio et intense, selon ta fréquence cardiaque.'],['Semaine','Total du lundi à aujourd’hui.']],
  r:fmR(['150 +','Repère atteint'],['90 – 149','En route'],['< 90','Trop peu']),
  u:'Ton cœur aussi a besoin d’entraînement : c’est ce qui fait monter ta VO2 max.',
  ref:'L’OMS recommande au moins 150 minutes d’activité modérée par semaine.'},
 kout:{re:/^Dépense/,t:'Dépense 🔋',
  q:'Toutes les calories que ton corps brûle dans la journée : au repos (respirer, digérer…) et en bougeant.',
  s:['⌚ Ta montre','📱 Google Health'],
  c:[['Moyenne','Seulement sur les jours terminés : aujourd’hui n’est pas encore fini.']],
  u:'À comparer avec ce que tu manges : c’est ce qui fait bouger la balance.',
  ref:'Les montres surestiment souvent la dépense des journées actives : Forme la corrige à partir de ton métabolisme de base.'},
 bal:{re:/^Bilan calories/,t:'Bilan calories ⚖️',
  q:'Ce que tu manges moins ce que tu dépenses. En négatif = déficit (tu perds), en positif = surplus (tu prends).',
  s:['🍽️ Cronometer','⌚ Ta montre'],
  c:[['Calcul','Calories mangées − calories dépensées, en moyenne sur les jours terminés.'],['En kilos','7 700 kcal ≈ 1 kg de gras.']],
  r:fmR(['−300 à −700','Bonne sèche'],['−700 à −1 000','Rapide'],['< −1 000','Trop fort']),
  u:'À savoir si tu manges assez pour garder ton muscle tout en séchant.',
  ref:'Si ta balance ne suit pas le calcul, c’est souvent qu’un repas n’a pas été noté ou que la montre surestime ta dépense.'},
 cibles:{re:/^Tes cibles/,t:'Tes cibles 🎯',
  q:'Tes calories, protéines, sel et eau en moyenne par jour, comparés à tes cibles.',
  s:['🍽️ Cronometer','💧 L’eau notée dans Forme'],
  c:function(){var t=fmT();return[['Calcul','Moyenne des jours où tu as noté tes repas.'],['Protéines','Cible '+f(t.prot||160)+' g par jour.'],['Sodium','Plafond '+f(t.sodium||4000)+' mg par jour.'],['Eau','Cible '+f(t.water||4,1)+' L par jour.'],['Où ?','Tes cibles se changent dans l’onglet Paramètres de ta feuille.']]},
  u:'Les protéines protègent ton muscle, le sel joue sur la rétention d’eau, l’eau sur ta forme à la salle.',
  ref:'Protéines : 1,6 à 2,2 g par kg de poids pour prendre ou garder du muscle (Morton et coll., 2018).'},
 kcal:{re:/^Calories par jour/,t:'Calories par jour 🔥',
  q:'Combien de calories tu manges en moyenne par jour.',
  s:['🍽️ Cronometer'],
  c:function(){return[['Cible',f(fmT().kcal||1900)+' kcal par jour (onglet Paramètres de ta feuille).'],['En rouge','Les jours à plus de 10 % au-dessus de ta cible.']]},
  u:'C’est le levier principal pour sécher ou prendre du muscle.'},
 assiette:{re:/assiette/,t:'Ton assiette moyenne 🍽️',
  q:'D’où viennent tes calories : protéines, glucides (sucres) et lipides (graisses).',
  s:['🍽️ Cronometer'],
  c:[['Calcul','Protéines et glucides : 4 kcal par gramme. Lipides : 9 kcal par gramme.']],
  r:fmR(['25 – 35 %','Protéines'],['20 – 35 %','Lipides'],['Le reste','Glucides']),
  u:'Assez de protéines pour le muscle, assez de lipides pour tes hormones, des glucides pour l’énergie à la salle.',
  ref:'Repères lipides : ANSES.'},
 eau:{re:/^Eau bue/,t:'Eau bue 💧',
  q:'L’eau que tu as bue aujourd’hui.',
  s:['💧 Ce que tu notes dans Forme'],
  c:function(){return[['Cible',f(fmT().water||4,1)+' L par jour.'],['Enregistré','Dans l’onglet Saisies de ta feuille.']]},
  u:'Bien hydraté, tu es plus fort à la salle et tu récupères mieux.',
  ref:'L’EFSA conseille environ 2,5 L par jour pour un homme et 2 L pour une femme (boissons et aliments), plus quand tu transpires.'},
 weight:{re:/^Poids/,t:'Poids ⚖️',
  q:'Ta dernière pesée, l’écart avec ton objectif et ta vitesse de perte ou de prise.',
  s:['⚖️ Tes pesées dans Forme'],
  c:[['Rythme','Une ligne droite tracée à travers tes dernières pesées : elle lisse les variations d’un jour à l’autre.'],['Date estimée','Quand tu atteindras ton objectif si tu gardes ce rythme.']],
  r:fmR(['0,5 – 1 %','du poids / semaine'],['< 0,5 %','lent'],['> 1 %','trop rapide']),
  u:'Le poids bouge chaque jour (eau, sel, repas) : seule la tendance compte. Pèse-toi le matin à jeun, 2 à 3 fois par semaine.',
  ref:'Repère de sèche : perdre 0,5 à 1 % de son poids par semaine préserve mieux le muscle (Helms et coll., 2014).'},
 seche:{re:/^(Ta sèche|Recomposition)/,t:'Ta sèche 🔥',
  q:'Un bilan qui croise ton poids, ton tour de taille et ta force pour vérifier que tu perds du gras et pas du muscle.',
  s:['⚖️ Tes pesées','📏 Tes mensurations','🏋️ Tes séances'],
  c:[['Poids','Ta vitesse par semaine.'],['Taille','L’évolution de ton tour de taille.'],['Force','L’évolution de tes charges sur 4 semaines.']],
  u:'Si la force tient pendant que le poids et la taille baissent, c’est du gras qui part.'},
 parcours:{re:/^Ton parcours/,t:'Ton parcours 🛤️',
  q:'Le chemin parcouru depuis ton poids de départ, avec tes étapes.',s:['⚖️ Tes pesées','👤 Ton point de départ'],
  u:'Voir tout ce que tu as déjà fait, pas seulement ce qu’il reste.'},
 cmp:{re:/vs la précédente/,t:'Cette semaine vs la précédente ↕️',
  q:'Tes chiffres clés comparés à la semaine dernière. La flèche est verte quand ça va dans le bon sens.',s:['📊 Toutes tes données'],
  u:'Repérer en un coup d’œil ce qui progresse et ce qui recule.'},
 streak:{re:/^(Jours d’affilée|Séries en cours)/,t:'Jours d’affilée 🔥',
  q:'Le nombre de jours de suite où tu as tenu tes protéines et ton sommeil, et tes séances de la semaine.',s:['🍽️ Cronometer','⌚ Ta montre','🏋️ Tes séances'],
  u:'La régularité compte plus que la perfection : ne casse pas la chaîne.'},
 records:{re:/^Records/,t:'Records 🏆',
  q:'Tes meilleures performances récentes, exercice par exercice.',s:['🏋️ Tes séances'],
  c:[['1RM estimé','La charge que tu pourrais soulever une seule fois, calculée depuis ta meilleure série : charge × (1 + répétitions ÷ 30).']],
  u:'Voir que tu progresses, même quand la balance stagne.',ref:'Formule d’Epley.'}
};
function fmKey(txt){txt=String(txt||'').trim();for(var k in INFO){if(INFO[k].re.test(txt)){return k}}return null}
function fmV(x){return typeof x==='function'?x():x}
var FMBACK=null;
function fmInfo(k,back){var I=INFO[k];if(!I){return}FMBACK=back||null;
  var c=fmV(I.c),r=fmV(I.r);
  openSh('<div class="sh-h"><div class="lab" style="font-size:15px">'+I.t+'</div><button class="gb" onclick="closeSh()" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
   '<div class="big" style="font-size:28px;margin:0 2px 2px;white-space:normal">'+(I.h||'Comprendre')+'</div><div class="inf">'+
   '<h4>C’est quoi ?</h4><p>'+I.q+'</p>'+
   (I.s?'<h4>D’où ça vient ?</h4><div class="src">'+I.s.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>':'')+
   (c?'<h4>Comment c’est calculé ?</h4><div class="calc">'+c.map(function(x){return '<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div>':'')+
   (r?'<h4>'+(I.rt||'Les repères')+'</h4><div class="scale">'+r.map(function(x){return '<div class="'+x[0]+'"><b>'+x[1]+'</b>'+x[2]+'</div>'}).join('')+'</div>':'')+
   (I.r2?'<h4>'+(I.r2t||'Autres repères')+'</h4><div class="scale">'+fmV(I.r2).map(function(x){return '<div class="'+x[0]+'"><b>'+x[1]+'</b>'+x[2]+'</div>'}).join('')+'</div>':'')+
   (I.u?'<h4>À quoi ça te sert ?</h4><p>'+I.u+'</p>':'')+
   (I.ref?'<div class="ref">'+I.ref+'</div>':'')+
   (FMBACK?'<button class="g pill bk" onclick="openW(FMBACK)">‹ Revenir aux chiffres</button>':'')+'</div>')}
function fmIb(k,back){return '<button class="ib" onclick="event.stopPropagation();fmInfo(\''+k+'\''+(back?',\''+back+'\'':'')+')" aria-label="Comprendre cette donnée"><b>i</b></button>'}
function fmDots(root){if(!root){return}[].forEach.call(root.querySelectorAll('.lab'),function(l){
  if(l.querySelector('.ib')||l.closest('.sh-h')){return}var k=fmKey(l.textContent);if(k){l.insertAdjacentHTML('beforeend',fmIb(k))}})}

/* ---------- mots sans jargon ---------- */
var FMW=[[/séries RIR ≤ 2/g,'séries efficaces'],[/séries à RIR ≤ 2/g,'séries efficaces'],[/^Tonnage (\d)/,'Poids total soulevé $1'],[/^Tonnage(?= 🏋️)/,'Poids soulevé'],[/Séries stimulantes/g,'Séries efficaces'],[/Séries en cours/g,'Jours d’affilée'],[/^SpO₂$/,'Oxygène']];
function fmWords(root){if(!root){return}var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),n,L=[];while((n=tw.nextNode())){L.push(n)}
  L.forEach(function(n){var v=n.nodeValue,o=v;FMW.forEach(function(r){v=v.replace(r[0],r[1])});if(v!==o){n.nodeValue=v}})}

/* ---------- cartes vides : on les retire ---------- */
function fmEmpty(s){
  if(s.querySelector('button,.pill')){return false}
  var b=s.querySelector('.big');if(b&&/^\s*—/.test(b.textContent)){return true}
  var d=s.querySelectorAll('.duo b');if(d.length&&[].every.call(d,function(x){return x.classList.contains('empty')})){return true}
  if(!b&&/Pas encore de données/.test(s.textContent)){return true}
  return false}
function fmPrune(id){var c=document.getElementById(id);if(!c){return}var k=[].slice.call(c.children);if(k.length<2){return}
  var dots=c.nextElementSibling&&c.nextElementSibling.classList.contains('dots')?c.nextElementSibling:null;
  k.forEach(function(s,i){if(c.children.length>1&&fmEmpty(s)){s.remove();if(dots&&dots.lastElementChild){dots.lastElementChild.remove()}}})}
var _fmBento=bento;bento=function(id){fmPrune(id);if(fmSimple()){return}return _fmBento.apply(this,arguments)};

/* ---------- phrases de verdict (mode simple) ---------- */
function fmVerdicts(){
  var w=D.week,t=D.targets,P=PROF||{},V={};
  var S=formScore();
  V.rec=S.v==null?['no','Relie ta montre pour suivre ton sommeil et ta récupération.']:S.c==='ok'?['','<b>Bien récupéré.</b> Tu peux pousser à la salle aujourd’hui.']:S.c==='nt'?['nt','<b>Récupération moyenne.</b> Séance normale, sans aller jusqu’à l’échec.']:['ko','<b>Ton corps est fatigué.</b> Séance légère ou repos aujourd’hui.'];
  var age=typeof vo2Age==='function'?vo2Age():null,pk=typeof vo2Pick==='function'?vo2Pick():null;
  if(!age){V.coeur=['no','Ajoute ton âge dans ton profil pour connaître l’âge de ton cœur.']}
  else if(!pk){V.coeur=['no','Il manque ta FC repos (ta montre) ou un test de marche pour estimer ton âge cardio.']}
  else{var fa=Math.round(fitAge(pk.v)),df=fa-age;V.coeur=df<0?['','<b>Ton cœur a '+(fa<20?'moins de 20':fa)+' ans</b> : '+(-df)+' an'+(df<-1?'s':'')+' de moins que toi. Continue comme ça.']:df===0?['nt','<b>Ton cœur a '+fa+' ans</b>, comme toi. Un peu de cardio chaque semaine le ferait rajeunir.']:[df>=5?'ko':'nt','<b>Ton cœur a '+fa+' ans</b> : '+df+' an'+(df>1?'s':'')+' de plus que toi. Un peu plus de cardio le ferait rajeunir.']}
  var ses=w.stim.filter(function(x){return x>0}).length,obj=pn(P.seances)||3,z=w.muscles.filter(function(m){return m.s===0}).map(function(m){return m.n.toLowerCase()});
  var zt=ses>=2&&z.length&&z.length<=3?' Pas encore travaillé : '+(z.length>1?z.slice(0,-1).join(', ')+' et '+z[z.length-1]:z[0])+'.':'';
  V.act=ses===0?['nt','<b>Pas encore de séance cette semaine.</b> La première est la plus dure !']:ses>=obj?['','<b>'+ses+' séances cette semaine</b> : objectif atteint.'+zt]:['','<b>'+ses+' séance'+(ses>1?'s':'')+' cette semaine</b> sur '+obj+' prévues.'+zt];
  var kc=avg(w.kcal),pr=avg(w.prot),so=avg(w.sodium);
  if(kc==null&&pr==null){V.nut=['no','Pas encore de repas notés cette semaine. Note-les dans Cronometer.']}
  else{var kOk=kc==null||(kc>=t.kcal*.8&&kc<=t.kcal*1.1),pOk=pr==null||pr>=t.prot*.9,sHi=so!=null&&so>t.sodium;
    if(kOk&&pOk){V.nut=['','<b>Dans tes cibles.</b> '+(pr!=null&&pr>=t.prot?'Protéines au top':'Protéines presque à la cible')+(sHi?', sodium un peu haut.':'.')]}
    else{V.nut=['nt','<b>'+(kOk?'Calories dans ta cible':kc>t.kcal*1.1?'Calories au-dessus de ta cible':'Calories bien en dessous de ta cible')+'</b>'+(pOk?'':', protéines trop basses ('+f(pr)+' g sur '+f(t.prot)+').')+(pOk?'.':'')]}}
  var tr=trend(D.weights),lw=D.weights.length?D.weights[0].v:null,ob=P.objectif;
  if(!tr||!lw){V.corps=['no','Pèse-toi 2 à 3 fois par semaine pour voir ta tendance.']}
  else{var r=tr.slope*7,pc=r/lw*100,gap=lw-t.weight,gt=gap>0.2&&ob!=='masse'?' Encore '+f(gap,1)+' kg avant ton objectif.':'';
    function kg(x){return f(Math.abs(x),1)+' kg par semaine'}
    if(ob==='masse'){V.corps=r>0.05&&pc<=0.5?['','<b>Tu prends '+kg(r)+'</b> : bon rythme pour construire du muscle.']:r>0.05?['nt','<b>Tu prends '+kg(r)+'</b> : un peu vite, attention au gras.']:['nt','<b>Ton poids ne monte pas.</b> Mange un peu plus pour prendre du muscle.']}
    else if(pc<-1){V.corps=['ko','<b>Tu perds '+kg(r)+'</b> : un peu trop vite, ton muscle risque d’y passer.'+gt]}
    else if(pc<=-.25){V.corps=['','<b>Tu perds '+kg(r)+'</b> : rythme idéal'+(ob==='seche'||ob==='recompo'?' pour ta sèche.':'.')+gt]}
    else if(r<=0.05){V.corps=['nt','<b>Ton poids est stable.</b>'+(ob==='seche'?' Pour sécher, réduis un peu tes calories ou marche plus.':'')+gt]}
    else{V.corps=['nt','<b>Ton poids remonte</b> (+'+kg(r)+').'+gt]}}
  return V;
}
function fmVd(after,v){if(!after||!v){return}after.insertAdjacentHTML('afterend','<div class="vd"><i class="'+v[0]+'"></i><span>'+v[1]+'</span></div>')}

/* ---------- construction du mode simple ---------- */
function fmFind(id,re){var c=document.getElementById(id);if(!c){return null}return [].slice.call(c.children).find(function(s){var l=s.querySelector('.lab');return l&&re.test(l.textContent.trim())})||null}
function fmSolo(card){card.classList.remove('slide');card.classList.add('fm-solo');card.style.transform='';card.style.opacity='';return card}
function fmStack(id,cards,verdict){
  var c=document.getElementById(id);if(!c){return}var h=c.previousElementSibling,n=c.nextElementSibling;
  while(n&&!n.classList.contains('sth')&&n.id!=='eauc'&&n.id!=='fmall'){var nx=n.nextElementSibling;n.remove();n=nx}
  cards=cards.filter(Boolean).map(fmSolo);
  cards.forEach(function(k){c.before(k)});c.remove();
  if(h&&h.classList.contains('sth')){fmVd(h,verdict)}
}
function fmBuildSimple(){
  var v=document.getElementById('v-week');if(!v||!D){return}
  var V=fmVerdicts(),w=D.week;
  var q=document.getElementById('qtw');if(q){q.remove()}
  var heart=fmFind('c1',/^Cœur & VO2/);
  var slp=avg(w.sleep)!=null?fmFind('c1',/^Sommeil/):avg(w.rhr)!=null?fmFind('c1',/^FC repos/):null;
  fmStack('c1',[slp],V.rec);
  /* section « Ton cœur » juste après Récupération */
  var a2=document.getElementById('c2'),ah=a2&&a2.previousElementSibling;
  if(heart&&ah){var hh=document.createElement('div');hh.className='sth';hh.innerHTML='<h2>Ton cœur ❤️</h2>';ah.before(hh);ah.before(fmSolo(heart));fmVd(hh,V.coeur)}
  fmStack('c2',[fmFind('c2',/^Entraînement/)],V.act);
  var kc=avg(w.kcal),pr=avg(w.prot);
  fmStack('c3',[kc!=null||pr!=null?fmFind('c3',/^Tes cibles/):null],V.nut);
  var e=document.getElementById('eauc');if(e){e.classList.add('fm-e')}
  var c4=document.getElementById('c4');if(c4){var h4=c4.previousElementSibling,n4=c4.nextElementSibling;if(h4&&h4.classList.contains('sth')){h4.remove()}if(n4&&n4.classList.contains('dots')){n4.remove()}c4.remove()}
  fmStack('c5',[fmFind('c5',/^Poids/)],V.corps);
  v.insertAdjacentHTML('beforeend','<button class="g allb tap" id="fmall" onclick="fmSetMode(\'avance\')"><div class="ai">📊</div><div><b>Voir toutes mes données</b><span>Mode avancé : variabilité cardiaque, pas, répartition des séries, progrès, records…</span></div><em>›</em></button>');
}

/* ---------- branchement ---------- */
var _fmWeek=renderWeek;renderWeek=function(){
  _fmWeek.apply(this,arguments);
  var v=document.getElementById('v-week');if(!v||!D||!D.week){return}
  try{if(DT&&DT.sets){DT.sets[0]='Entraînement 🏋️';DT.sets[2]='séries efficaces : il te restait 2 répétitions ou moins';DT.sets[3]=String(DT.sets[3]).replace('Tonnage (kg)','Poids total soulevé (kg)').replace('Tonnage total','Poids total soulevé')}}catch(e){}
  if(fmSimple()){fmBuildSimple()}
  else{['c4','c5'].forEach(fmPrune);if(!document.getElementById('fmback')){v.insertAdjacentHTML('beforeend','<button class="g pill fmback" id="fmback" onclick="fmSetMode(\'simple\')">Passer en mode simple</button>')}}
  fmWords(v);fmDots(v);
};
if(typeof renderIns==='function'){var _fmIns=renderIns;renderIns=function(){_fmIns.apply(this,arguments);var v=document.getElementById('c4');fmWords(v);fmDots(v)}}
/* ⓘ aussi dans les pages détaillées */
var _fmOpenW=openW;openW=function(id){_fmOpenW.apply(this,arguments);try{var d=DT[id],k=d&&fmKey(String(d[0]).replace(/<[^>]+>/g,''));
  if(!k&&id==='form'){k='form'}if(!k&&id==='nutri'){k='cibles'}
  var l=document.querySelector('#sh .sh-h .lab');if(k&&l&&!l.querySelector('.ib')){l.insertAdjacentHTML('beforeend',fmIb(k,id))}fmWords(document.getElementById('sh'))}catch(e){}};
/* réglage dans Réglages (openSet est défini plus loin, dans demarrage.js) */
document.addEventListener('DOMContentLoaded',function(){if(typeof openSet!=='function'){return}
var _fmSet=openSet;openSet=function(){_fmSet.apply(this,arguments);try{var t=document.getElementById('tsw'),r=t&&t.closest('.setrow');if(!r||document.getElementById('fmsw')){return}
  r.insertAdjacentHTML('afterend','<div class="g setrow"><div><b style="font-weight:600">Mode avancé</b><div class="note">Toutes tes données sur l’accueil. Éteint : une carte par section, l’essentiel.</div></div><button class="sw'+(fmSimple()?'':' on')+'" id="fmsw" onclick="fmSetMode(fmSimple()?\'avance\':\'simple\')" aria-label="Mode avancé"><i></i></button></div>')}catch(e){}};
});
/* visite guidée : une bulle pour le ⓘ */
try{if(typeof TOUR!=='undefined'){TOUR.splice(2,0,['#c0 .ib','Le petit i','Touche-le sur n’importe quelle carte : ce que veut dire le chiffre, d’où il vient, comment il est calculé et à quoi il te sert.'])}}catch(e){}
try{if(typeof D!=='undefined'&&D&&D.week){renderWeek()}}catch(e){}
