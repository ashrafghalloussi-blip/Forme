// =====================================================================
// Forme · Feuilles des testeurs (iPhone) et réception d'Apple Santé
// Version du 29 nov. 2026
//
// testeurInstaller() : à lancer UNE fois dans la copie d'un testeur (« Forme · Prénom »).
//   - nouvelle clé secrète rien qu'à lui, efface tout ce qui venait de la feuille de Gino
//   - publie l'appli web, écrit le lien d'installation dans l'onglet « Installation »
// haeRecevoir() : reçoit les envois de l'appli iPhone « Health Auto Export »
//   et les range dans l'onglet « Apple Santé » (mêmes colonnes que « Google Health »).
// =====================================================================

var TESTEUR_SITE = 'https://ashrafghalloussi-blip.github.io/Forme/';

function testeurInstaller() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), nom = ss.getName();
  // garde-fou : jamais sur la feuille principale de Gino
  if (!/^Forme\s*·/.test(nom)) { throw new Error('Cette fonction ne marche que dans une feuille de testeur (son nom doit commencer par « Forme · »). Rien n’a été modifié.'); }
  var p = PropertiesService.getScriptProperties(), garde = { GEMINI_KEY: p.getProperty('GEMINI_KEY') };
  if (p.getProperty('GH_REFRESH') && !p.getProperty('TESTEUR')) { throw new Error('Cette feuille est reliée à Google Health : ce n’est pas une feuille de testeur. Rien n’a été modifié.'); }
  p.deleteAllProperties();
  if (garde.GEMINI_KEY) { p.setProperty('GEMINI_KEY', garde.GEMINI_KEY); }
  var cle = Utilities.getUuid().replace(/-/g, '').slice(0, 24);
  p.setProperty('CLE_SECRETE', cle);
  p.setProperty('TESTEUR', '1');

  // 1. code à jour depuis le site Forme (crée aussi une version)
  var r = (typeof majFeuille === 'function') ? majFeuille() : { ok: false, message: 'MiseAJour manquant' };
  if (!r.ok) { throw new Error('Mise à jour du code impossible : ' + r.message); }

  // 2. le manifeste doit décrire une appli web « exécutée en tant que moi, accessible à tous »
  var proj = majAppel('get', '/content'), changeManif = false;
  proj.files.forEach(function (f) {
    if (f.name === 'appsscript') {
      var m = JSON.parse(f.source);
      if (!m.webapp || m.webapp.executeAs !== 'USER_DEPLOYING' || m.webapp.access !== 'ANYONE_ANONYMOUS') {
        m.webapp = { executeAs: 'USER_DEPLOYING', access: 'ANYONE_ANONYMOUS' }; f.source = JSON.stringify(m, null, 2); changeManif = true;
      }
    }
  });
  if (changeManif) { majAppel('put', '/content', { files: proj.files.map(function (x) { return { name: x.name, type: x.type, source: x.source }; }) }); }

  // 3. version + déploiement web (on réutilise celui qui existe s'il y en a un)
  var v = majAppel('post', '/versions', { description: 'Forme testeur' });
  var deps = (majAppel('get', '/deployments').deployments || []).filter(function (d) {
    return (d.deploymentConfig || {}).versionNumber && (d.entryPoints || []).some(function (e) { return e.entryPointType === 'WEB_APP'; });
  });
  var dep;
  if (deps.length) {
    dep = majAppel('put', '/deployments/' + deps[0].deploymentId, { deploymentConfig: { scriptId: ScriptApp.getScriptId(), versionNumber: v.versionNumber, manifestFileName: 'appsscript', description: 'Forme testeur' } });
  } else {
    dep = majAppel('post', '/deployments', { versionNumber: v.versionNumber, manifestFileName: 'appsscript', description: 'Forme testeur' });
  }
  var url = '';
  (dep.entryPoints || []).forEach(function (e) { if (e.entryPointType === 'WEB_APP' && e.webApp) { url = e.webApp.url; } });
  if (!url) { throw new Error('Le déploiement web n’a pas donné de lien. Envoie une capture à Claude.'); }
  p.setProperty('MAJ_NUMERO', String(v.versionNumber));

  // 4. liens à envoyer au testeur
  var prenom = nom.replace(/^Forme\s*·\s*/, '').trim();
  var lien = TESTEUR_SITE + '#forme=' + Utilities.base64EncodeWebSafe(JSON.stringify({ u: url, k: cle, n: prenom }), Utilities.Charset.UTF_8).replace(/=+$/, '');
  var hae = url + '?api=hae&key=' + cle;
  var sh = ss.getSheetByName('Installation') || ss.insertSheet('Installation');
  sh.clear();
  sh.getRange(1, 1, 6, 2).setValues([
    ['Testeur', prenom],
    ['Lien d’installation (à envoyer au testeur, en privé)', lien],
    ['Adresse pour Health Auto Export (le testeur la colle dans l’appli)', hae],
    ['Installé le', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'd MMM yyyy, HH:mm')],
    ['Dernier envoi d’Apple Santé', '—'],
    ['Attention', 'Ces liens donnent accès aux données du testeur : ne les publie nulle part.']
  ]);
  sh.setColumnWidth(1, 330); sh.setColumnWidth(2, 700);
  Logger.log('✅ Feuille de ' + prenom + ' prête.\nLien à lui envoyer :\n' + lien);
  return { ok: true, lien: lien };
}

// ---------- Réception d'Apple Santé (Health Auto Export, envoi REST en JSON) ----------
function haeRecevoir(corps) {
  var data = (corps && corps.data) || corps || {}, M = data.metrics || [];
  var J = {}, moy = {};
  function jour(k) { return J[k] || (J[k] = {}); }
  function k10(s) { var m = /^(\d{4}-\d{2}-\d{2})/.exec(String(s || '')); return m ? m[1] : ''; }
  function nb(x) { var v = Number(x); return (x === null || x === '' || !isFinite(v)) ? null : v; }
  function ajoute(k, champ, v) { if (v === null) { return; } var r = jour(k); r[champ] = (r[champ] || 0) + v; }
  function moyenne(k, champ, v) { if (v === null) { return; } var c = k + '|' + champ; moy[c] = moy[c] || [0, 0]; moy[c][0] += v; moy[c][1]++; jour(k)[champ] = moy[c][0] / moy[c][1]; }
  var SOMMES = { step_count: 'pas', active_energy: 'kact', basal_energy_burned: 'kbas', apple_exercise_time: 'azm', dietary_energy: 'kin', protein: 'prot', carbohydrates: 'gluc', total_fat: 'lip' };
  var MOYENNES = { heart_rate_variability: 'vfc', resting_heart_rate: 'fcr', blood_oxygen_saturation: 'spo2', respiratory_rate: 'resp', vo2_max: 'vo2' };
  M.forEach(function (m) {
    var nomM = String(m.name || ''), u = String(m.units || ''), pts = m.data || [];
    var kj = /kj/i.test(u) ? 1 / 4.184 : 1;
    if (SOMMES[nomM]) {
      pts.forEach(function (d) { var k = k10(d.date); if (k) { ajoute(k, SOMMES[nomM], nb(d.qty) === null ? null : nb(d.qty) * (/energy/.test(nomM) ? kj : 1)); } });
    } else if (MOYENNES[nomM]) {
      pts.forEach(function (d) { var k = k10(d.date), v = nb(d.qty); if (k && v !== null) { if (nomM === 'blood_oxygen_saturation' && v <= 1.5) { v = v * 100; } moyenne(k, MOYENNES[nomM], v); } });
    } else if (nomM === 'heart_rate') {
      pts.forEach(function (d) {
        var k = k10(d.date); if (!k) { return; }
        var mn = nb(d.Min !== undefined ? d.Min : d.min), mx = nb(d.Max !== undefined ? d.Max : d.max), av = nb(d.Avg !== undefined ? d.Avg : (d.avg !== undefined ? d.avg : d.qty)), r = jour(k);
        if (mn !== null && (r.hrmin === undefined || mn < r.hrmin)) { r.hrmin = mn; }
        if (mx !== null && (r.hrmax === undefined || mx > r.hrmax)) { r.hrmax = mx; }
        if (av !== null) { moyenne(k, 'hravg', av); }
      });
    } else if (nomM === 'sleep_analysis') {
      pts.forEach(function (d) {
        if (d.sleepEnd || d.totalSleep !== undefined || d.asleep !== undefined) { // format regroupé (en heures)
          var k = k10(d.sleepEnd) || k10(d.date); if (!k) { return; }
          var deep = nb(d.deep) || 0, rem = nb(d.rem) || 0, core = nb(d.core) || 0;
          var tot = nb(d.totalSleep) || nb(d.asleep) || (deep + rem + core);
          if (!tot) { return; }
          var r = jour(k), min = Math.round(tot * 60);
          if (!r.som || min > r.som) { r.som = min; r.deep = Math.round(deep * 60); r.rem = Math.round(rem * 60); r.light = Math.round(core * 60) || Math.max(0, min - r.deep - r.rem); r.awake = Math.round((nb(d.awake) || 0) * 60); }
        } else if (d.startDate && d.endDate) { // format détaillé : une ligne par phase
          var k2 = k10(d.endDate), t0 = new Date(String(d.startDate).replace(' ', 'T').replace(/ ([+-]\d{2})(\d{2})$/, '$1:$2')), t1 = new Date(String(d.endDate).replace(' ', 'T').replace(/ ([+-]\d{2})(\d{2})$/, '$1:$2'));
          var mins = (t1 - t0) / 60000; if (!k2 || !(mins > 0)) { return; }
          var val = String(d.value || '').toLowerCase(), r2 = jour(k2);
          if (/deep|profond/.test(val)) { r2._deep = (r2._deep || 0) + mins; }
          else if (/rem|paradox/.test(val)) { r2._rem = (r2._rem || 0) + mins; }
          else if (/core|light|l[ée]ger|asleep|endormi/.test(val)) { r2._light = (r2._light || 0) + mins; }
          else if (/awake|[ée]veill/.test(val)) { r2._awake = (r2._awake || 0) + mins; }
        }
      });
    }
  });
  Object.keys(J).forEach(function (k) {
    var r = J[k];
    if (r._deep || r._rem || r._light) {
      var t = (r._deep || 0) + (r._rem || 0) + (r._light || 0);
      if (!r.som || t > r.som) { r.som = Math.round(t); r.deep = Math.round(r._deep || 0); r.rem = Math.round(r._rem || 0); r.light = Math.round(r._light || 0); r.awake = Math.round(r._awake || 0); }
    }
    if (r.kact !== undefined && r.kbas !== undefined) { r.kout = r.kact + r.kbas; }
    ['pas', 'kact', 'kout', 'azm', 'kin', 'prot', 'gluc', 'lip', 'fcr', 'hrmin', 'hravg', 'hrmax'].forEach(function (c) { if (r[c] !== undefined) { r[c] = Math.round(r[c]); } });
    ['vfc', 'resp', 'spo2', 'vo2'].forEach(function (c) { if (r[c] !== undefined) { r[c] = Math.round(r[c] * 10) / 10; } });
  });
  var n = santeEcrire('Apple Santé', J);
  var p = PropertiesService.getScriptProperties();
  p.setProperty('HAE_DERNIERE', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'd MMM, HH:mm'));
  p.setProperty('HAE_NB', String(Number(p.getProperty('HAE_NB') || 0) + 1));
  try { var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Installation'); if (sh) { sh.getRange(5, 2).setValue(p.getProperty('HAE_DERNIERE')); } } catch (x) {}
  try { if (typeof syncHealthToRecuperation === 'function') { syncHealthToRecuperation(); } } catch (x) {}
  return { ok: true, jours: Object.keys(J).length, modifs: n };
}

// État pour l'appli (exec?api=hae)
function haeEtat() {
  var p = PropertiesService.getScriptProperties();
  return { testeur: !!p.getProperty('TESTEUR'), derniere: p.getProperty('HAE_DERNIERE') || '', envois: Number(p.getProperty('HAE_NB') || 0) };
}

// Écrit des jours dans un onglet au format « Google Health » (sans jamais effacer une valeur connue)
function santeEcrire(onglet, J) {
  var tz = Session.getScriptTimeZone(), ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(onglet) || ss.insertSheet(onglet);
  var tete = ['Date', 'VFC (ms)', 'SpO2 (%)', 'Respiration (rpm)', 'FC repos (bpm)', 'Sommeil (min)', 'Profond (min)', 'REM (min)', 'Léger (min)', 'Éveil (min)',
    'Pas', 'Calories dépensées (kcal)', 'Calories actives (kcal)', 'Zone active (min)', 'Brûle-graisses (min)', 'Cardio (min)', 'Intense (min)',
    'FC min (bpm)', 'FC moy (bpm)', 'FC max (bpm)', 'VO2 max', 'Calories mangées (kcal)', 'Protéines (g)', 'Glucides (g)', 'Lipides (g)', 'Température nuit (écart °C)'];
  var NC = tete.length;
  sh.getRange(1, 1, 1, NC).setValues([tete]);
  var n0 = sh.getLastRow(), lignes = {}, modifs = 0;
  if (n0 > 1) {
    sh.getRange(2, 1, n0 - 1, 1).getValues().forEach(function (v, i) {
      var x = v[0], k = x instanceof Date ? Utilities.formatDate(x, tz, 'yyyy-MM-dd') : String(x).slice(0, 10);
      lignes[k] = i + 2;
    });
  }
  function c(x) { return (x === undefined || x === null) ? '' : x; }
  Object.keys(J).sort().forEach(function (k) {
    var r = J[k], row = [k, c(r.vfc), c(r.spo2), c(r.resp), c(r.fcr), c(r.som), c(r.deep), c(r.rem), c(r.light), c(r.awake),
      c(r.pas), c(r.kout), c(r.kact), c(r.azm), c(r.azfb), c(r.azc), c(r.azp), c(r.hrmin), c(r.hravg), c(r.hrmax), c(r.vo2), c(r.kin), c(r.prot), c(r.gluc), c(r.lip), c(r.tdev)];
    var at = lignes[k];
    if (at) {
      var old = sh.getRange(at, 1, 1, NC).getValues()[0], diff = false;
      for (var q = 1; q < NC; q++) { if (row[q] === '') { row[q] = old[q]; } if (String(row[q]) !== String(old[q])) { diff = true; } }
      if (diff) { sh.getRange(at, 1, 1, NC).setValues([row]); modifs++; }
    } else {
      var at2 = sh.getLastRow() + 1;
      sh.getRange(at2, 1).setNumberFormat('@');
      sh.getRange(at2, 1, 1, NC).setValues([row]); lignes[k] = at2; modifs++;
    }
  });
  return modifs;
}
