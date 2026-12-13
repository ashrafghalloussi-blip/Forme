// ===== Forme : connexion directe à Google Health (bracelet Fitbit / Pixel Watch) =====
// Version du 27 nov. 2026 (soir) : + zone active, calories dépensées, FC du jour, VO2 max, calories mangées, température
// Lit chaque heure les 10 derniers jours et les range dans l'onglet « Google Health ».
// La synchronisation santé et le tableau de bord de Forme les reprennent ensuite.
// Le poids n'est PAS lu ici : c'est ta pesée dans Forme qui compte.
//
// Réglages à mettre dans Paramètres du projet (roue dentée) > Propriétés du script :
//   GH_CLIENT_ID      = l'« ID client » créé dans Google Cloud
//   GH_CLIENT_SECRET  = le « Code secret du client »
//
// Google Health en mode « Test » : l'autorisation expire au bout de 7 jours.
// Forme te prévient, et un bouton te permet de te reconnecter en un clic.

var GH_SCOPES = [
  'https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly',
  'https://www.googleapis.com/auth/googlehealth.sleep.readonly',
  'https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly'
];
var GH_API = 'https://health.googleapis.com/v4/users/me/dataTypes/';
var GH_JOURS = 10;

function ghProps() { return PropertiesService.getScriptProperties(); }
function ghRedirect() { return 'https://script.google.com/macros/d/' + ScriptApp.getScriptId() + '/usercallback'; }

// 1) À lancer une fois : affiche l'adresse à coller dans Google Cloud (« URI de redirection autorisés »)
function ghAdresseDeRetour() {
  Logger.log('Adresse à coller dans Google Cloud : ' + ghRedirect());
}

// 2) Lien de connexion (aussi utilisé par le bouton de Forme)
function ghLien() {
  var id = ghProps().getProperty('GH_CLIENT_ID');
  if (!id) { throw new Error('GH_CLIENT_ID manquant dans les propriétés du script'); }
  var state = ScriptApp.newStateToken().withMethod('ghRetour').withTimeout(3600).createToken();
  return 'https://accounts.google.com/o/oauth2/v2/auth?client_id=' + encodeURIComponent(id) +
    '&redirect_uri=' + encodeURIComponent(ghRedirect()) +
    '&response_type=code&access_type=offline&prompt=consent&include_granted_scopes=true' +
    '&scope=' + encodeURIComponent(GH_SCOPES.join(' ')) +
    '&state=' + encodeURIComponent(state);
}
function ghConnecter() {
  Logger.log('Ouvre ce lien (avec ton compte Google) pour connecter Google Health :\n' + ghLien());
}

// Page ouverte depuis Forme : exec?page=google&key=TON_CODE
function ghPage(param) {
  if (String(param.key || '') !== CLE_SECRETE) { return HtmlService.createHtmlOutput('Code secret incorrect'); }
  var st = ghStatut(), lien = ghLien();
  var h = '<div style="font-family:system-ui,sans-serif;max-width:460px;margin:40px auto;padding:0 20px;text-align:center;color:#222">' +
    '<h2>Google Health</h2><p>' + (st.connecte ? '✅ Connecté · dernière lecture ' + (st.derniere || 'pas encore') : '⚠️ ' + (st.message || 'Pas encore connecté')) + '</p>' +
    '<p><a href="' + lien + '" target="_blank" style="display:inline-block;padding:14px 22px;border-radius:99px;background:#1a73e8;color:#fff;text-decoration:none;font-weight:600">' + (st.connecte ? 'Reconnecter' : 'Connecter') + ' Google Health</a></p>' +
    '<p style="font-size:13px;color:#666">Choisis le compte Google de ton bracelet, accepte, puis reviens dans Forme.</p></div>';
  return HtmlService.createHtmlOutput(h).setTitle('Google Health · Forme').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Google renvoie ici après ton accord
function ghRetour(e) {
  var code = e && e.parameter && e.parameter.code;
  if (!code) { return HtmlService.createHtmlOutput('❌ Connexion annulée. ' + ((e && e.parameter && e.parameter.error) || '')); }
  var p = ghProps();
  var rep = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post', muteHttpExceptions: true,
    payload: { code: code, client_id: p.getProperty('GH_CLIENT_ID'), client_secret: p.getProperty('GH_CLIENT_SECRET'), redirect_uri: ghRedirect(), grant_type: 'authorization_code' }
  });
  var j = {};
  try { j = JSON.parse(rep.getContentText()); } catch (x) {}
  if (rep.getResponseCode() !== 200 || !j.access_token) {
    return HtmlService.createHtmlOutput('❌ Google a refusé : ' + (j.error_description || j.error || rep.getResponseCode()));
  }
  p.setProperty('GH_ACCESS', j.access_token);
  p.setProperty('GH_ACCESS_EXP', String(Date.now() + (j.expires_in || 3600) * 1000 - 60000));
  if (j.refresh_token) { p.setProperty('GH_REFRESH', j.refresh_token); }
  p.setProperty('GH_CONNECTE_LE', String(Date.now()));
  p.deleteProperty('GH_ERREUR');
  ghInstallerDeclencheur();
  var msg = '✅ Google Health est connecté. Première lecture en cours…';
  try { var r = ghSync(); msg += '<br>' + r.jours + ' jours lus.'; } catch (x) { msg += '<br>(La lecture se fera dans l’heure.)'; }
  return HtmlService.createHtmlOutput('<div style="font-family:system-ui,sans-serif;text-align:center;margin-top:60px;font-size:18px">' + msg + '<br><br>Tu peux fermer cette page et revenir dans Forme.</div>');
}

// Jeton d'accès valide (renouvelé tout seul tant que l'autorisation de 7 jours tient)
function ghJeton() {
  var p = ghProps(), a = p.getProperty('GH_ACCESS'), exp = Number(p.getProperty('GH_ACCESS_EXP') || 0);
  if (a && Date.now() < exp) { return a; }
  var rt = p.getProperty('GH_REFRESH');
  if (!rt) { throw new Error('A_CONNECTER'); }
  var rep = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post', muteHttpExceptions: true,
    payload: { client_id: p.getProperty('GH_CLIENT_ID'), client_secret: p.getProperty('GH_CLIENT_SECRET'), refresh_token: rt, grant_type: 'refresh_token' }
  });
  var j = {};
  try { j = JSON.parse(rep.getContentText()); } catch (x) {}
  if (rep.getResponseCode() !== 200 || !j.access_token) {
    p.setProperty('GH_ERREUR', 'A_RECONNECTER');
    throw new Error('A_RECONNECTER');
  }
  p.setProperty('GH_ACCESS', j.access_token);
  p.setProperty('GH_ACCESS_EXP', String(Date.now() + (j.expires_in || 3600) * 1000 - 60000));
  return j.access_token;
}

// Liste des points d'un type de données, avec un filtre de date (plusieurs écritures essayées)
var GH_DIAG = {};
function ghListe(type, filtres) {
  var tok = ghJeton(), essais = (filtres || []).concat(['']), derniere = '';
  for (var i = 0; i < essais.length; i++) {
    var out = [], page = '', ok = true;
    for (var n = 0; n < 6; n++) {
      var url = GH_API + type + '/dataPoints?pageSize=100' + (essais[i] ? '&filter=' + encodeURIComponent(essais[i]) : '') + (page ? '&pageToken=' + encodeURIComponent(page) : '');
      var rep = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
      var c = rep.getResponseCode();
      if (c === 401) { ghProps().setProperty('GH_ERREUR', 'A_RECONNECTER'); throw new Error('A_RECONNECTER'); }
      if (c === 400) { ok = false; derniere = rep.getContentText().slice(0, 200); break; } // filtre pas compris : on essaie l'écriture suivante
      if (c !== 200) { throw new Error(type + ' : erreur ' + c + ' ' + rep.getContentText().slice(0, 200)); }
      var j = JSON.parse(rep.getContentText() || '{}');
      out = out.concat(j.dataPoints || []);
      page = j.nextPageToken || '';
      if (!page) { break; }
    }
    if (ok) { GH_DIAG[type] = { filtre: essais[i] || '(aucun)', nombre: out.length, exemple: out.length ? JSON.stringify(out[out.length - 1]).slice(0, 1500) : '' }; return out; }
  }
  GH_DIAG[type] = { filtre: 'tous refusés', nombre: 0, exemple: derniere };
  throw new Error(type + ' : filtre refusé ' + derniere);
}

function ghJour(d) { // {year, month, day} -> 'AAAA-MM-JJ'
  if (!d || !d.year) { return ''; }
  return d.year + '-' + ('0' + d.month).slice(-2) + '-' + ('0' + d.day).slice(-2);
}
function ghFiltresJour(champ, depuis) {
  var snake = champ.replace(/[A-Z]/g, function (m) { return '_' + m.toLowerCase(); });
  return [snake + '.date >= "' + depuis + '"', champ + '.date >= "' + depuis + '"'];
}

// Totaux jour par jour (dataPoints:dailyRollUp). Si la période entière est refusée, on demande jour par jour.
function ghCivil(k, avecHeure) {
  var p = k.split('-'), o = { date: { year: +p[0], month: +p[1], day: +p[2] } };
  if (avecHeure) { o.time = { hours: 0, minutes: 0, seconds: 0, nanos: 0 }; }
  return o;
}
function ghPlus1(k) { var p = k.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1)); return d.toISOString().slice(0, 10); }
function ghRollup(type, depuis, fin) {
  var tok = ghJeton(), derniere = '';
  function appel(de, a, heure) {
    var out = [], page = '';
    for (var n = 0; n < 6; n++) {
      var corps = { range: { start: ghCivil(de, heure), end: ghCivil(a, heure) }, windowSizeDays: 1 };
      if (page) { corps.pageToken = page; }
      var rep = UrlFetchApp.fetch(GH_API + type + '/dataPoints:dailyRollUp', {
        method: 'post', contentType: 'application/json', payload: JSON.stringify(corps),
        headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true
      });
      var c = rep.getResponseCode();
      if (c === 401) { ghProps().setProperty('GH_ERREUR', 'A_RECONNECTER'); throw new Error('A_RECONNECTER'); }
      if (c === 400 || c === 404) { derniere = c + ' ' + rep.getContentText().slice(0, 160); return null; }
      if (c !== 200) { throw new Error(type + ' : erreur ' + c + ' ' + rep.getContentText().slice(0, 160)); }
      var j = JSON.parse(rep.getContentText() || '{}');
      out = out.concat(j.rollupDataPoints || []);
      page = j.nextPageToken || '';
      if (!page) { break; }
    }
    return out;
  }
  var r = appel(depuis, fin, true);
  if (r === null) { r = appel(depuis, fin, false); }
  if (r !== null) { return r; }
  // période trop longue pour ce type : un jour à la fois
  var tout = [], k = depuis, essai = 0;
  while (k < fin && essai < 15) {
    var k2 = ghPlus1(k), x = appel(k, k2, true);
    if (x === null) { x = appel(k, k2, false); }
    if (x === null) { throw new Error(type + ' : refusé ' + derniere); }
    tout = tout.concat(x); k = k2; essai++;
  }
  return tout;
}
// Cherche une quantité en grammes dans un nutriment (protéines)
function ghGrammes(o) {
  if (!o || typeof o !== 'object') { return null; }
  for (var c in o) {
    if (/gram/i.test(c) && isFinite(Number(o[c]))) { return Number(o[c]); }
    var v = ghGrammes(o[c]); if (v !== null) { return v; }
  }
  return null;
}

// Lecture des 10 derniers jours -> onglet « Google Health »
// rapide = true : seulement hier et aujourd'hui, et seulement ce qui bouge dans la journée
// (pas, calories, zone active, fréquence cardiaque). Utilisé quand tu ouvres Forme.
function ghSync(rapide) {
  rapide = (rapide === true);
  var p = ghProps(), tz = (typeof TZ !== 'undefined') ? TZ : 'Europe/Paris';
  var depuis = Utilities.formatDate(new Date(Date.now() - (rapide ? 1 : GH_JOURS) * 864e5), tz, 'yyyy-MM-dd');
  var J = {}, erreurs = [];
  function jour(k) { return J[k] || (J[k] = {}); }
  function lire(type, champ, f) {
    try {
      ghListe(type, ghFiltresJour(champ, depuis)).forEach(function (dp) {
        var o = dp[champ]; if (!o) { return; }
        var k = ghJour(o.date); if (!k || k < depuis) { return; }
        f(jour(k), o);
      });
    } catch (x) {
      if (String(x.message).indexOf('A_RE') >= 0 || String(x.message).indexOf('A_CO') >= 0) { throw x; }
      erreurs.push(String(x.message).slice(0, 160));
    }
  }
  // la nuit (sommeil, VFC…) : à chaque lecture complète, et aussi à l'ouverture de Forme tant que la nuit d'aujourd'hui n'est pas arrivée
  var auj = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'), cN = CacheService.getScriptCache();
  if (!rapide || !cN.get('gh_nuit_' + auj)) {
  lire('daily-heart-rate-variability', 'dailyHeartRateVariability', function (r, o) { if (o.averageHeartRateVariabilityMilliseconds) { r.vfc = o.averageHeartRateVariabilityMilliseconds; } });
  lire('daily-oxygen-saturation', 'dailyOxygenSaturation', function (r, o) { if (o.averagePercentage) { r.spo2 = o.averagePercentage; } });
  lire('daily-respiratory-rate', 'dailyRespiratoryRate', function (r, o) { if (o.breathsPerMinute) { r.resp = o.breathsPerMinute; } });
  lire('daily-resting-heart-rate', 'dailyRestingHeartRate', function (r, o) { if (o.beatsPerMinute) { r.fcr = o.beatsPerMinute; } });

  // Sommeil : on garde la nuit principale, rangée au jour du réveil
  try {
    var depT = depuis + 'T00:00:00';
    var nuits = {};
    ghListe('sleep', ['sleep.interval.civil_end_time >= "' + depT + '"', 'sleep.interval.civilEndTime >= "' + depT + '"']).forEach(function (dp) {
      var s = dp.sleep; if (!s) { return; }
      var md = s.metadata || {}; if (md.nap) { return; }
      var iv = s.interval || {};
      // heure locale de fin = endTime (UTC) + décalage ; la nuit est rangée au jour du réveil
      function loc(t, off) { if (!t) { return null; } var ms = Date.parse(t); if (isNaN(ms)) { return null; } return new Date(ms + (parseInt(off, 10) || 0) * 1000); }
      var finL = loc(iv.endTime, iv.endUtcOffset), k = null, hFin = 12;
      if (finL) { k = finL.toISOString().slice(0, 10); hFin = finL.getUTCHours(); }
      else if (iv.civilEndTime && iv.civilEndTime.date) { k = ghJour(iv.civilEndTime.date); }
      if (!k || k < depuis || hFin >= 17) { return; } // fin après 17 h = sieste, pas la nuit
      var st = { deep: 0, rem: 0, light: 0, awake: 0 };
      if (s.summary && s.summary.stagesSummary) {
        s.summary.stagesSummary.forEach(function (x) { var t = String(x.type || '').toLowerCase(), m = Number(x.minutes) || 0;
          if (/deep/.test(t)) { st.deep += m; } else if (/rem/.test(t)) { st.rem += m; } else if (/awake|wake/.test(t)) { st.awake += m; } else { st.light += m; } });
      } else {
        (s.stages || []).forEach(function (x) { var t = String(x.type || '').toLowerCase(), m = (Date.parse(x.endTime) - Date.parse(x.startTime)) / 60000; if (!(m > 0)) { return; }
          if (/deep/.test(t)) { st.deep += m; } else if (/rem/.test(t)) { st.rem += m; } else if (/awake|wake|restless/.test(t)) { st.awake += m; } else { st.light += m; } });
      }
      var tot = (s.summary && Number(s.summary.minutesAsleep)) || (st.deep + st.rem + st.light);
      if (!tot && iv.startTime && iv.endTime) { tot = Math.max(0, (Date.parse(iv.endTime) - Date.parse(iv.startTime)) / 60000 - st.awake); }
      var cle = k + '|' + (iv.startTime || ''), n = nuits[k] || (nuits[k] = { vus: {}, som: 0, deep: 0, rem: 0, light: 0, awake: 0 });
      if (n.vus[cle]) { return; } n.vus[cle] = 1;
      // si tu te réveilles et te rendors, la montre fait parfois 2 morceaux : on les additionne
      n.som += tot; n.deep += st.deep; n.rem += st.rem; n.light += st.light; n.awake += st.awake;
    });
    Object.keys(nuits).forEach(function (k) { var n = nuits[k], r = jour(k);
      r.som = Math.round(n.som); r.deep = Math.round(n.deep); r.rem = Math.round(n.rem); r.light = Math.round(n.light || Math.max(0, n.som - n.deep - n.rem)); r.awake = Math.round(n.awake); });
    if (J[auj] && J[auj].som) { cN.put('gh_nuit_' + auj, '1', 21600); }
  } catch (x) {
    if (String(x.message).indexOf('A_RE') >= 0 || String(x.message).indexOf('A_CO') >= 0) { throw x; }
    erreurs.push(String(x.message).slice(0, 160));
  }

  } // fin de la partie « nuit » (sautée en mode rapide)

  // Totaux par jour (pas, calories, zone active, FC, ce que tu as mangé)
  var demain = Utilities.formatDate(new Date(Date.now() + 864e5), tz, 'yyyy-MM-dd');
  function cumul(type, champ, f) {
    try {
      ghRollup(type, depuis, demain).forEach(function (dp) {
        var o = dp[champ]; if (!o) { return; }
        var k = ghJour(dp.civilStartTime && dp.civilStartTime.date); if (!k || k < depuis) { return; }
        f(jour(k), o);
      });
    } catch (x) {
      if (String(x.message).indexOf('A_RE') >= 0 || String(x.message).indexOf('A_CO') >= 0) { throw x; }
      erreurs.push(String(x.message).slice(0, 160));
    }
  }
  function n(x) { var v = Number(x); return isFinite(v) ? v : null; }
  cumul('steps', 'steps', function (r, o) { var v = n(o.countSum); if (v) { r.pas = v; } });
  cumul('total-calories', 'totalCalories', function (r, o) { var v = n(o.kcalSum); if (v) { r.kout = Math.round(v); } });
  cumul('active-energy-burned', 'activeEnergyBurned', function (r, o) { var v = n(o.kcalSum); if (v !== null) { r.kact = Math.round(v); } });
  cumul('active-zone-minutes', 'activeZoneMinutes', function (r, o) {
    var fb = n(o.sumInFatBurnHeartZone) || 0, c = n(o.sumInCardioHeartZone) || 0, pk = n(o.sumInPeakHeartZone) || 0;
    r.azfb = fb; r.azc = c; r.azp = pk; r.azm = fb + c + pk;
  });
  cumul('heart-rate', 'heartRate', function (r, o) {
    if (n(o.beatsPerMinuteMin)) { r.hrmin = Math.round(n(o.beatsPerMinuteMin)); }
    if (n(o.beatsPerMinuteAvg)) { r.hravg = Math.round(n(o.beatsPerMinuteAvg)); }
    if (n(o.beatsPerMinuteMax)) { r.hrmax = Math.round(n(o.beatsPerMinuteMax)); }
  });
  if (!rapide) {
  cumul('nutrition-log', 'nutritionLog', function (r, o) {
    var e = o.energy && n(o.energy.kcalSum); if (e) { r.kin = Math.round(e); }
    var cb = o.totalCarbohydrate && n(o.totalCarbohydrate.gramsSum); if (cb !== null && cb !== undefined) { r.gluc = Math.round(cb); }
    var ft = o.totalFat && n(o.totalFat.gramsSum); if (ft !== null && ft !== undefined) { r.lip = Math.round(ft); }
    (o.nutrients || []).forEach(function (q) { if (/PROTEIN/i.test(JSON.stringify(q))) { var g = ghGrammes(q); if (g !== null) { r.prot = Math.round(g); } } });
  });
  // VO2 max et température de la nuit (valeurs du jour)
  lire('daily-vo2-max', 'dailyVo2Max', function (r, o) { var v = n(o.vo2Max); if (v) { r.vo2 = Math.round(v * 10) / 10; } });
  lire('daily-sleep-temperature-derivations', 'dailySleepTemperatureDerivations', function (r, o) {
    var t = n(o.nightlyTemperatureCelsius), b = n(o.baselineTemperatureCelsius);
    if (t !== null && b !== null) { r.tdev = Math.round((t - b) * 100) / 100; }
  });
  }

  // Écriture dans l'onglet « Google Health » (une ligne par jour, mise à jour si elle existe)
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Google Health') || ss.insertSheet('Google Health');
  var tete = ['Date', 'VFC (ms)', 'SpO2 (%)', 'Respiration (rpm)', 'FC repos (bpm)', 'Sommeil (min)', 'Profond (min)', 'REM (min)', 'Léger (min)', 'Éveil (min)',
    'Pas', 'Calories dépensées (kcal)', 'Calories actives (kcal)', 'Zone active (min)', 'Brûle-graisses (min)', 'Cardio (min)', 'Intense (min)',
    'FC min (bpm)', 'FC moy (bpm)', 'FC max (bpm)', 'VO2 max', 'Calories mangées (kcal)', 'Protéines (g)', 'Glucides (g)', 'Lipides (g)', 'Température nuit (écart °C)'];
  var NC = tete.length;
  sh.getRange(1, 1, 1, NC).setValues([tete]);
  var n0 = sh.getLastRow(), lignes = {};
  if (n0 > 1) {
    sh.getRange(2, 1, n0 - 1, 1).getValues().forEach(function (v, i) {
      var x = v[0], k = x instanceof Date ? Utilities.formatDate(x, tz, 'yyyy-MM-dd') : String(x).slice(0, 10);
      lignes[k] = i + 2;
    });
  }
  function c(x) { return (x === undefined || x === null) ? '' : x; }
  var cles = Object.keys(J).sort(), modifs = 0;
  cles.forEach(function (k) {
    var r = J[k], row = [k, c(r.vfc), c(r.spo2), c(r.resp), c(r.fcr), c(r.som), c(r.deep), c(r.rem), c(r.light), c(r.awake),
      c(r.pas), c(r.kout), c(r.kact), c(r.azm), c(r.azfb), c(r.azc), c(r.azp), c(r.hrmin), c(r.hravg), c(r.hrmax), c(r.vo2), c(r.kin), c(r.prot), c(r.gluc), c(r.lip), c(r.tdev)];
    var at = lignes[k];
    if (at) {
      var old = sh.getRange(at, 1, 1, NC).getValues()[0];
      for (var q = 1; q < NC; q++) { if (row[q] === '') { row[q] = old[q]; } } // on ne vide jamais une valeur déjà connue
      var diff = false; for (var q2 = 1; q2 < NC; q2++) { if (String(row[q2]) !== String(old[q2])) { diff = true; break; } }
      if (diff) { sh.getRange(at, 1, 1, NC).setValues([row]); modifs++; }
    } else {
      var at2 = sh.getLastRow() + 1;
      sh.getRange(at2, 1).setNumberFormat('@');
      sh.getRange(at2, 1, 1, NC).setValues([row]); lignes[k] = at2; modifs++;
    }
  });
  p.setProperty('GH_DERNIERE', String(Date.now()));
  p.setProperty('GH_ERREURS', JSON.stringify(erreurs));
  p.deleteProperty('GH_ERREUR');
  if (!rapide) { // petit journal technique pour Claude (onglet « Diagnostic »)
    try {
      var dg = ss.getSheetByName('Diagnostic') || ss.insertSheet('Diagnostic'), lg = [['Lecture', 'Filtre utilisé', 'Nombre', 'Exemple (dernier point)']];
      Object.keys(GH_DIAG).forEach(function (t) { lg.push([t, GH_DIAG[t].filtre, GH_DIAG[t].nombre, GH_DIAG[t].exemple]); });
      lg.push(['erreurs', Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm'), erreurs.length, erreurs.join(' | ').slice(0, 2000)]);
      dg.clearContents(); dg.getRange(1, 1, lg.length, 4).setValues(lg);
    } catch (x) {}
  }
  return { ok: true, jours: cles.length, modifs: modifs, erreurs: erreurs };
}

// Lecture rapide quand tu ouvres Forme (au plus une fois toutes les 3 minutes)
function ghDirect() {
  var cache = CacheService.getScriptCache();
  if (cache.get('gh_direct')) { return { ok: true, modifs: 0, attente: true }; }
  cache.put('gh_direct', '1', 180);
  try { var r = ghSync(true); return { ok: true, modifs: r.modifs }; }
  catch (x) { return { ok: false, message: String(x.message || x) }; }
}

// Lecture automatique chaque heure, suivie de la synchronisation vers Récupération
function ghHoraire() {
  try { ghSync(); } catch (x) { /* à reconnecter : Forme le signalera */ }
  try { if (typeof syncHealthToRecuperation === 'function') { syncHealthToRecuperation(); } } catch (x) {}
}
function ghInstallerDeclencheur() {
  var deja = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'ghHoraire'; });
  if (!deja) { ScriptApp.newTrigger('ghHoraire').timeBased().everyHours(1).create(); }
}

// État pour Forme (exec?api=gh)
function ghStatut() {
  var p = ghProps();
  if (!p.getProperty('GH_CLIENT_ID')) { return { configure: false, connecte: false, message: 'Pas encore configuré' }; }
  var err = p.getProperty('GH_ERREUR'), rt = p.getProperty('GH_REFRESH'), le = Number(p.getProperty('GH_CONNECTE_LE') || 0), der = Number(p.getProperty('GH_DERNIERE') || 0);
  var tz = (typeof TZ !== 'undefined') ? TZ : 'Europe/Paris';
  var jours = le ? Math.max(0, 7 - Math.floor((Date.now() - le) / 864e5)) : 0;
  return {
    configure: true,
    connecte: !!rt && err !== 'A_RECONNECTER',
    message: !rt ? 'Pas encore connecté' : err === 'A_RECONNECTER' ? 'Connexion expirée : reconnecte-toi' : '',
    derniere: der ? Utilities.formatDate(new Date(der), tz, 'dd/MM HH:mm') : '',
    joursRestants: jours,
    erreurs: JSON.parse(p.getProperty('GH_ERREURS') || '[]')
  };
}
