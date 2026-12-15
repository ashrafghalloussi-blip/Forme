// @ts-nocheck
// ===== Forme : tableau de bord (Code.gs) =====
// Version du 27 nov. 2026 (soir) : eau notée dans Forme, respiration, SpO2 en %, glucides et lipides, pesées et profil enregistrés dans la feuille, sommeil sans doublons
var TZ = 'Europe/Paris';
var MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
var GROUPES = ['Pectoraux', 'Dos', 'Épaules', 'Biceps', 'Triceps', 'Quadriceps', 'Ischios', 'Mollets', 'Abdominaux'];

// ⬇️ Ton code secret : le même que dans les Réglages de Forme
// Ta clé secrète est rangée dans les propriétés du script (CLE_SECRETE), jamais dans le code.
var CLE_SECRETE = PropertiesService.getScriptProperties().getProperty('CLE_SECRETE') || '';

function doGet(e) {
  var param = (e && e.parameter) ? e.parameter : {};
  if (param.page === 'google' && typeof ghPage === 'function') { return ghPage(param); }
  if (param.page) {
    return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('Forme')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  var out;
  try {
    if (param.api) {
      if (!CLE_SECRETE || String(param.key || '') !== CLE_SECRETE) { out = { error: 'Code secret incorrect' }; }
      else if (param.api === 'dashboard') { out = getDashboardData(); }
      else if (param.api === 'list') { out = appListSheets(); }
      else if (param.api === 'sheet') { out = appSheetData(String(param.name || '')); }
      else if (param.api === 'save') { out = saveSaisie(param); }
      else if (param.api === 'profil') { out = saveProfil(param); }
      else if (param.api === 'gh') { out = (typeof ghStatut === 'function') ? ghStatut() : { configure: false }; }
      else if (param.api === 'hae') { out = (typeof haeEtat === 'function') ? haeEtat() : { testeur: false }; }
      else if (param.api === 'live') { out = (typeof ghDirect === 'function') ? ghDirect() : { ok: false }; }
      else if (param.api === 'majetat') { out = (typeof majEtat === 'function') ? majEtat() : { installe: false }; }
      else if (param.api === 'maj') { out = (typeof majFeuille === 'function') ? majFeuille() : { ok: false, message: 'Mise à jour pas installée.' }; }
      else { out = { error: 'Demande inconnue' }; }
    } else {
      out = widgetData();
    }
  } catch (err) {
    out = { error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Liste des onglets et lecture d'un onglet (pour l'onglet Données de l'appli)
function appListSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheets().filter(function (s) { return !s.isSheetHidden(); }).map(function (s) {
    return { name: s.getName(), rows: Math.max(0, s.getLastRow() - 1) };
  });
}
function appSheetData(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) { throw new Error('Onglet introuvable : ' + name); }
  var lr = sh.getLastRow(), lc = sh.getLastColumn();
  if (lr < 1 || lc < 1) { return { name: name, values: [] }; }
  return { name: name, values: sh.getRange(1, 1, Math.min(lr, 1500), Math.min(lc, 60)).getDisplayValues() };
}

// ===== Pesée rapide et mensurations : onglet Saisies (une ligne par jour) =====
var SAISIES_COLS = [
  ['w', 'Poids (kg)', /poids/],
  ['h', 'Taille (cm)', /^taille \(/],
  ['taille', 'Tour de taille (cm)', /tour de taille/],
  ['epaules', 'Tour d\'épaules (cm)', /épaules/],
  ['poitrine', 'Poitrine (cm)', /poitrine/],
  ['hanches', 'Hanches (cm)', /hanches/],
  ['bras', 'Bras (cm)', /bras/],
  ['cuisse', 'Cuisse (cm)', /cuisse/],
  ['mollet', 'Mollet (cm)', /mollet/],
  ['cou', 'Cou (cm)', /cou\b/],
  ['eau', 'Eau (L)', /^eau/],
  ['ressenti', 'Ressenti (1-5)', /^ressenti/],
  ['forme', 'Forme du jour', /^forme du jour/],
  ['f_vfc', 'Forme · VFC (pts)', /^forme · vfc/],
  ['f_som', 'Forme · sommeil (pts)', /^forme · sommeil/],
  ['f_fcr', 'Forme · FC repos (pts)', /^forme · fc/]
];
function saveSaisie(p) {
  var d = String(p.date || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { return { error: 'Date invalide' }; }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName('Saisies');
    if (!sh) { sh = ss.insertSheet('Saisies'); }
    if (sh.getLastRow() === 0) { sh.appendRow(['Date'].concat(SAISIES_COLS.map(function (c) { return c[1]; }))); }
    var head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
    var low = head.map(function (x) { return String(x).toLowerCase(); });
    var col = {};
    SAISIES_COLS.forEach(function (c) {
      if (p[c[0]] === undefined || p[c[0]] === '') { return; }
      var k = -1;
      for (var i = 1; i < low.length; i++) { if (c[2].test(low[i])) { k = i; break; } }
      if (k < 0) { head.push(c[1]); low.push(c[1].toLowerCase()); k = head.length - 1; sh.getRange(1, k + 1).setValue(c[1]); }
      col[c[0]] = k;
    });
    var rowNum = -1, n = sh.getLastRow();
    if (n > 1) {
      var dates = sh.getRange(2, 1, n - 1, 1).getValues();
      for (var r = 0; r < dates.length; r++) { if (key(dates[r][0]) === d || String(dates[r][0]).slice(0, 10) === d) { rowNum = r + 2; break; } }
    }
    var parts = d.split('-'), jour = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (rowNum < 0) { rowNum = n + 1; sh.getRange(rowNum, 1).setValue(jour).setNumberFormat('yyyy-mm-dd'); }
    var ecrits = 0;
    Object.keys(col).forEach(function (f) {
      var v = num(p[f]);
      if (v !== null && (v > 0 || (f === 'eau' && v >= 0))) { sh.getRange(rowNum, col[f] + 1).setValue(v); ecrits++; }
    });
    return { ok: true, date: d, valeurs: ecrits };
  } finally {
    lock.releaseLock();
  }
}

// ===== Profil (questions d'accueil de l'appli) : onglet Profil =====
function saveProfil(p) {
  var data;
  try { data = JSON.parse(String(p.data || '[]')); } catch (e) { return { error: 'Profil illisible' }; }
  if (!data.length) { return { error: 'Profil vide' }; }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Profil') || ss.insertSheet('Profil');
  var rowsOut = [['Clé', 'Question', 'Réponse']].concat(data.map(function (r) { return [String(r[0] || ''), String(r[1] || ''), String(r[2] == null ? '' : r[2])]; }));
  sh.clearContents();
  sh.getRange(1, 1, rowsOut.length, 3).setNumberFormat('@').setValues(rowsOut);
  // les cibles du profil remplacent celles de l'onglet Paramètres (utilisées par la Synthèse)
  var cib = {}; data.forEach(function (r) { cib[String(r[0] || '')] = num(r[2]); });
  var lien = { 'Objectif poids': cib.c_poids, 'Cible calories': cib.c_kcal, 'Cible protéines': cib.c_prot, 'Objectif hydratation': cib.c_eau, 'Seuil sommeil minimal': cib.c_sommeil };
  var pa = ss.getSheetByName('Paramètres');
  if (pa && pa.getLastRow() > 1) {
    var lab = pa.getRange(2, 1, pa.getLastRow() - 1, 1).getValues();
    lab.forEach(function (l, i) { var v = lien[String(l[0]).trim()]; if (v !== null && v !== undefined && isFinite(v)) { pa.getRange(i + 2, 2).setValue(v); } });
  }
  return { ok: true, lignes: data.length };
}

// Onglets « Google Health » (Fitbit) et « Apple Santé » (iPhone) : même format, lus ensemble
function santeLignes() {
  var a = rows('Google Health'), b = rows('Apple Santé');
  if (b.length > 1) { a = (a.length ? a : [b[0]]).concat(b.slice(1)); }
  return a;
}
function rows(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  return sh ? sh.getDataRange().getValues() : [];
}
function key(v) {
  if (v instanceof Date) { return Utilities.formatDate(v, TZ, 'yyyy-MM-dd'); }
  var t = String(v === null || v === undefined ? '' : v).trim();
  var fr = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (fr) { return fr[3] + '-' + ('0' + fr[2]).slice(-2) + '-' + ('0' + fr[1]).slice(-2); }
  var s = t.substring(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}
function num(v) {
  if (typeof v === 'number') { return isFinite(v) ? v : null; }
  if (typeof v === 'string') {
    var x = parseFloat(v.replace(/\s/g, '').replace(',', '.'));
    return isFinite(x) ? x : null;
  }
  return null;
}
function pos(v) {
  var x = num(v);
  return (x !== null && x > 0) ? x : null;
}
function avg(a) {
  var s = 0, n = 0;
  for (var i = 0; i < a.length; i++) {
    if (a[i] !== null && a[i] !== undefined) { s += a[i]; n++; }
  }
  return n ? s / n : null;
}
function sum(a) {
  var s = 0;
  for (var i = 0; i < a.length; i++) {
    if (a[i] !== null && a[i] !== undefined) { s += a[i]; }
  }
  return s;
}
function last(a) {
  for (var i = a.length - 1; i >= 0; i--) {
    if (a[i] !== null && a[i] !== undefined) { return a[i]; }
  }
  return null;
}

// ===== Sommeil : une nuit par jour, sans doublons =====
// Même règle que la synchronisation santé : par appareil, les morceaux qui se chevauchent
// (la montre réécrit la même nuit) ne comptent qu'une fois, une vraie sieste s'ajoute,
// puis on garde l'appareil qui a enregistré le plus de sommeil.
function sleepByDay() {
  var v = rows('Sleep'), res = {};
  if (v.length < 2) { return res; }
  var h = v[0].map(function (x) { return String(x).toLowerCase(); });
  function col(re, def) { for (var k = 0; k < h.length; k++) { if (re.test(h[k])) { return k; } } return def; }
  var cD = col(/^date/, 0), cS = col(/source|origine|package|^app/, -1), cDeb = col(/start|d[ée]but/, -1), cFin = col(/end|fin/, -1);
  var cL = col(/light|l[ée]ger/, 5), cP = col(/deep|profond/, 6), cR = col(/rem/, 7);
  function ms(x) {
    if (x instanceof Date) { return x.getTime(); }
    var t = Date.parse(String(x || '').trim().replace(' ', 'T'));
    return isNaN(t) ? null : t;
  }
  var ses = {};
  for (var i = 1; i < v.length; i++) {
    var d = key(v[i][cD]);
    if (!d) { continue; }
    var l = num(v[i][cL]) || 0, p = num(v[i][cP]) || 0, r = num(v[i][cR]) || 0, tot = l + p + r;
    if (tot <= 0) { continue; }
    var src = cS >= 0 ? String(v[i][cS] || 'inconnu') : 'appareil';
    ses[d] = ses[d] || {};
    (ses[d][src] = ses[d][src] || []).push({ deb: cDeb >= 0 ? ms(v[i][cDeb]) : null, fin: cFin >= 0 ? ms(v[i][cFin]) : null, tot: tot, deep: p, rem: r });
  }
  Object.keys(ses).forEach(function (d) {
    var best = null;
    Object.keys(ses[d]).forEach(function (src) {
      var list = ses[d][src].slice().sort(function (a, b) { return b.tot - a.tot; }), kept = [];
      list.forEach(function (x) {
        var over = kept.some(function (g) {
          if (x.deb === null || x.fin === null || g.deb === null || g.fin === null) { return true; }
          return x.deb < g.fin && x.fin > g.deb;
        });
        if (!over) { kept.push(x); }
      });
      var t = { tot: 0, deep: 0, rem: 0 };
      kept.forEach(function (x) { t.tot += x.tot; t.deep += x.deep; t.rem += x.rem; });
      if (!best || t.tot > best.tot) { best = t; }
    });
    if (best) { res[d] = { total: best.tot / 60, deep: best.deep / 60, rem: best.rem / 60 }; }
  });
  return res;
}

function buildDays() {
  var out = {};
  function get(d) {
    if (!out[d]) { out[d] = {}; }
    return out[d];
  }
  var sl = sleepByDay();
  for (var s in sl) {
    var o = get(s);
    o.sleep = sl[s].total; o.deep = sl[s].deep; o.rem = sl[s].rem;
  }
  // Sommeil lu directement chez Google Health (bracelet Fitbit) : il passe avant le reste
  var gh = santeLignes();
  for (var g = 1; g < gh.length; g++) {
    var dg = key(gh[g][0]), som = pos(gh[g][5]);
    if (dg && som) { var og = get(dg); og.sleep = som / 60; og.deep = (num(gh[g][6]) || 0) / 60; og.rem = (num(gh[g][7]) || 0) / 60; }
  }
  var r = rows('Récupération');
  for (var i = 1; i < r.length; i++) {
    var d = key(r[i][0]);
    if (!d) { continue; }
    var q = get(d);
    q.vfc = pos(r[i][6]); q.rhr = pos(r[i][7]); q.spo2 = pos(r[i][8]); q.weight = pos(r[i][10]);
    if (q.spo2 !== null && q.spo2 <= 1.5) { q.spo2 = q.spo2 * 100; } // 0,97 -> 97 %
    q.resp = pos(r[i][29]);
    q.steps = pos(r[i][17]); q.kcal = pos(r[i][18]); q.prot = pos(r[i][19]); q.carbs = pos(r[i][20]); q.fat = pos(r[i][21]);
    q.sodium = pos(r[i][22]); q.water = pos(r[i][23]);
    q.fibres = pos(r[i][24]); q.potassium = pos(r[i][25]); q.magnesium = pos(r[i][26]);
    q.iron = pos(r[i][27]); q.zinc = pos(r[i][28]);
  }
  // Bracelet via Google Health : dépense, zone active, FC du jour, VO2 max, température.
  // Pas : on garde le plus grand chiffre. Repas : seulement si Récupération n'a rien ce jour-là.
  for (var g2 = 1; g2 < gh.length; g2++) {
    var dh = key(gh[g2][0]);
    if (!dh) { continue; }
    var x = gh[g2], o2 = get(dh);
    var ps = pos(x[10]); if (ps !== null && (o2.steps === undefined || o2.steps === null || ps > o2.steps)) { o2.steps = ps; }
    o2.kout = pos(x[11]); o2.kact = pos(x[12]);
    o2.azm = num(x[13]);
    if (o2.azm !== null) { o2.azc = (num(x[15]) || 0) + (num(x[16]) || 0); }
    o2.hrmin = pos(x[17]); o2.hravg = pos(x[18]); o2.hrmax = pos(x[19]);
    o2.vo2 = pos(x[20]);
    o2.tdev = (x[25] === '' || x[25] === undefined) ? null : num(x[25]);
    var nut = [['kcal', 21], ['prot', 22], ['carbs', 23], ['fat', 24]];
    for (var t2 = 0; t2 < nut.length; t2++) {
      var cur = o2[nut[t2][0]];
      if (cur === undefined || cur === null) { o2[nut[t2][0]] = pos(x[nut[t2][1]]); }
    }
  }
  // Pesées tapées dans Forme (onglet Saisies) : elles passent avant tout le reste
  var sa = rows('Saisies');
  if (sa.length > 1) {
    var hs = sa[0].map(function (x) { return String(x).toLowerCase(); }), cw = -1, ce = -1;
    for (var c = 0; c < hs.length; c++) { if (cw < 0 && /poids/.test(hs[c])) { cw = c; } if (ce < 0 && /^eau/.test(hs[c])) { ce = c; } }
    for (var k = 1; k < sa.length; k++) {
      var dk = key(sa[k][0]);
      if (!dk) { continue; }
      var wv = cw >= 0 ? pos(sa[k][cw]) : null;
      if (wv !== null) { get(dk).weight = wv; }
      var ev = ce >= 0 ? num(sa[k][ce]) : null; // eau notée dans Forme : passe avant le reste
      if (ev !== null && sa[k][ce] !== '') { get(dk).water = ev; }
    }
  }
  var m = rows('Musculation');
  for (var j = 1; j < m.length; j++) {
    var dd = key(m[j][0]);
    if (!dd) { continue; }
    var z = get(dd);
    z.sets = (z.sets || 0) + (num(m[j][4]) || 0);
    z.stim = (z.stim || 0) + (num(m[j][9]) || 0);
    z.tonnage = (z.tonnage || 0) + (num(m[j][8]) || 0);
    z.cardio = (z.cardio || 0) + (num(m[j][10]) || 0);
    if (m[j][1]) { z.session = String(m[j][1]); }
  }
  return out;
}

function weekBlock(days) {
  var now = new Date();
  var u = Number(Utilities.formatDate(now, TZ, 'u'));
  var today = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
  var keys = [];
  for (var i = 0; i < 7; i++) {
    keys.push(Utilities.formatDate(new Date(now.getTime() + (i - (u - 1)) * 86400000), TZ, 'yyyy-MM-dd'));
  }
  var w = { keys: keys, today: u - 1 };
  var fields = ['sleep', 'deep', 'rem', 'rhr', 'vfc', 'spo2', 'weight', 'kcal', 'prot', 'carbs', 'fat', 'sodium', 'water', 'steps', 'resp', 'stim', 'tonnage',
    'kout', 'kact', 'azm', 'azc', 'hrmin', 'hravg', 'hrmax', 'vo2', 'tdev'];
  for (var f = 0; f < fields.length; f++) {
    w[fields[f]] = [];
    for (var j = 0; j < 7; j++) {
      var o = days[keys[j]] || {};
      var v = (o[fields[f]] === undefined) ? null : o[fields[f]];
      if ((fields[f] === 'stim' || fields[f] === 'tonnage') && v === null && keys[j] <= today) { v = 0; }
      w[fields[f]].push(v);
    }
  }
  var ms = {};
  var m = rows('Musculation');
  for (var r = 1; r < m.length; r++) {
    var d = key(m[r][0]);
    if (keys.indexOf(d) === -1) { continue; }
    var g = String(m[r][2] || '').trim();
    ms[g] = (ms[g] || 0) + (num(m[r][9]) || 0);
  }
  w.muscles = GROUPES.map(function (x) { return { n: x, s: ms[x] || 0 }; });
  return w;
}

function forceBlock() {
  var v = rows('Références & Force'), m = rows('Musculation'), lastp = {}, list = [], start = -1;
  for (var j = 1; j < m.length; j++) {
    var nm = String(m[j][3] || '').trim().toLowerCase();
    if (!nm) { continue; }
    var d = key(m[j][0]);
    if (!lastp[nm] || d >= lastp[nm].d) {
      lastp[nm] = { d: d, load: num(m[j][6]), reps: num(m[j][5]), rir: num(m[j][7]) };
    }
  }
  for (var i = 0; i < v.length; i++) {
    if (String(v[i][0]).indexOf('2. STANDARDS') === 0) { start = i + 2; break; }
  }
  if (start < 0) { return { list: [], global: null }; }
  for (var k = start; k < v.length; k++) {
    var a = String(v[k][0] || '');
    if (a.indexOf('INDICE GLOBAL') === 0) { break; }
    var name = String(v[k][1] || '').trim();
    if (!name) { continue; }
    var std = num(v[k][3]), rm = num(v[k][4]);
    list.push({
      g: a, n: name, std: std, rm: rm,
      pct: (std && rm) ? rm / std * 100 : null,
      lvl: String(v[k][7] || ''),
      last: lastp[name.toLowerCase()] || null
    });
  }
  var ps = list.filter(function (x) { return x.pct !== null; }).map(function (x) { return x.pct; });
  return { list: list, global: avg(ps) };
}

function sessionsBlock(days) {
  var ks = Object.keys(days).sort().reverse(), out = [];
  for (var i = 0; i < ks.length && out.length < 8; i++) {
    var o = days[ks[i]];
    if ((o.sets || 0) > 0 || (o.cardio || 0) > 0) {
      out.push({ d: ks[i], n: o.session || 'Séance', sets: o.sets || 0, stim: o.stim || 0, t: o.tonnage || 0, c: o.cardio || 0 });
    }
  }
  return out;
}

function weightsBlock(days) {
  var ks = Object.keys(days).sort(), out = [];
  for (var i = ks.length - 1; i >= 0 && out.length < 7; i--) {
    var w = days[ks[i]].weight;
    if (w !== null && w !== undefined) { out.push({ d: ks[i], v: w }); }
  }
  return out;
}

function aggBlock(days, test) {
  var fields = ['sleep', 'rhr', 'weight', 'kcal', 'prot', 'carbs', 'fat', 'sodium', 'water', 'steps', 'fibres', 'potassium', 'magnesium', 'iron', 'zinc', 'kout', 'azm', 'vfc', 'resp'];
  var ks = Object.keys(days).sort(), o = { n: 0, sessions: 0, sets: 0, stim: 0, tonnage: 0 }, acc = {};
  for (var f = 0; f < fields.length; f++) { acc[fields[f]] = []; }
  for (var i = 0; i < ks.length; i++) {
    if (!test(ks[i])) { continue; }
    var d = days[ks[i]];
    o.n++;
    if ((d.sets || 0) > 0) { o.sessions++; }
    o.sets += d.sets || 0;
    o.stim += d.stim || 0;
    o.tonnage += d.tonnage || 0;
    for (var g = 0; g < fields.length; g++) {
      if (d[fields[g]] !== undefined && d[fields[g]] !== null) { acc[fields[g]].push(d[fields[g]]); }
    }
  }
  for (var h = 0; h < fields.length; h++) { o[fields[h]] = avg(acc[fields[h]]); }
  o.weightLast = acc.weight.length ? acc.weight[acc.weight.length - 1] : null;
  return o;
}

function reportsBlock(days) {
  var now = new Date();
  var y = Utilities.formatDate(now, TZ, 'yyyy');
  var cur = Number(Utilities.formatDate(now, TZ, 'M'));
  var months = [];
  for (var m = 1; m <= 12; m++) {
    var p = y + '-' + (m < 10 ? '0' : '') + m + '-';
    var a = aggBlock(days, function (k) { return k.indexOf(p) === 0; });
    a.m = m;
    a.label = MOIS[m - 1];
    months.push(a);
  }
  var yr = aggBlock(days, function (k) { return k.indexOf(y + '-') === 0; });
  return { year: y, cur: cur, months: months, yearAgg: yr };
}

function targetsBlock() {
  var v = rows('Paramètres'), p = {};
  for (var i = 1; i < v.length; i++) {
    var k = String(v[i][0] || '').trim();
    if (k) { p[k] = num(v[i][1]); }
  }
  return {
    weight: p['Objectif poids'] || 74, kcal: p['Cible calories'] || 1900, prot: p['Cible protéines'] || 160,
    sodium: p['Plafond sodium'] || 4000, water: p['Objectif hydratation'] || 4, sleep: p['Seuil sommeil minimal'] || 7,
    fibres: p['Cible fibres'] || 35, potassium: p['Cible potassium'] || 3500, magnesium: p['Cible magnésium'] || 400,
    iron: p['Cible fer'] || 11, zinc: p['Cible zinc'] || 11
  };
}

// Séances des 14 derniers jours, par groupe musculaire (pour la récupération des muscles)
function mhistBlock() {
  var m = rows('Musculation'), lim = Utilities.formatDate(new Date(Date.now() - 14 * 86400000), TZ, 'yyyy-MM-dd'), acc = {};
  for (var r = 1; r < m.length; r++) {
    var d = key(m[r][0]), g = String(m[r][2] || '').trim();
    if (!d || d < lim || !g) { continue; }
    var k = d + '|' + g, o = acc[k] || (acc[k] = { d: d, g: g, sets: 0, stim: 0, rirS: 0, rirN: 0 });
    o.sets += num(m[r][4]) || 0; o.stim += num(m[r][9]) || 0;
    var rir = num(m[r][7]); if (rir !== null) { o.rirS += rir; o.rirN++; }
  }
  return Object.keys(acc).map(function (k) { var o = acc[k]; return { d: o.d, g: o.g, sets: o.sets, stim: o.stim, rir: o.rirN ? Math.round(o.rirS / o.rirN * 10) / 10 : null }; });
}

// Ressenti du matin et Forme du jour notés (pour calibrer le score sur toi)
function ressentisBlock() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Saisies'); if (!sh || sh.getLastRow() < 2) { return []; }
  var v = sh.getDataRange().getValues(), h = v[0].map(function (x) { return String(x).toLowerCase(); });
  var cr = h.indexOf('ressenti (1-5)'), cf = h.indexOf('forme du jour'); if (cr < 0) { return []; }
  var out = [];
  for (var i = 1; i < v.length; i++) { var r = num(v[i][cr]); if (r !== null && r > 0) { out.push({ d: key(v[i][0]), r: r, f: cf >= 0 ? num(v[i][cf]) : null }); } }
  return out.slice(-60);
}

// Les 7 derniers jours (glissants, aujourd'hui en dernier) pour la Forme du jour
function rollBlock(days) {
  var now = new Date(), r = { keys: [], today: 6 }, champs = ['sleep', 'vfc', 'rhr', 'resp', 'tdev', 'kcal', 'kout'];
  champs.forEach(function (c) { r[c] = []; });
  for (var i = 6; i >= 0; i--) {
    var k = Utilities.formatDate(new Date(now.getTime() - i * 86400000), TZ, 'yyyy-MM-dd'), o = days[k] || {};
    r.keys.push(k);
    champs.forEach(function (c) { r[c].push(o[c] === undefined ? null : o[c]); });
  }
  return r;
}

/* Forme du jour 2.0 — même calcul dans l'appli (base.js) et dans la feuille (Code.gs, widgets).
   w = semaine (tableaux lun→dim), ya = moyennes de l'année (référence personnelle). */
function formeCalcul(w, ya) {
  ya = ya || {};
  function nb(x) { return (x === null || x === undefined || x === '' || isNaN(x)) ? null : Number(x); }
  function lastI(a) { if (!a) { return -1; } for (var i = a.length - 1; i >= 0; i--) { if (nb(a[i]) !== null) { return i; } } return -1; }
  function moy(a) { var s = 0, n = 0; (a || []).forEach(function (v) { if (nb(v) !== null) { s += Number(v); n++; } }); return n ? s / n : null; }
  function borne(x) { return Math.max(0, Math.min(100, x)); }
  function lin(x, pts) { if (x <= pts[0][0]) { return pts[0][1]; } for (var i = 1; i < pts.length; i++) { if (x <= pts[i][0]) { var a = pts[i - 1], b = pts[i]; return a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); } } return pts[pts.length - 1][1]; }
  var parts = [], adj = [];
  // 1. VFC : moyenne des 7 derniers jours comparée à ta moyenne de fond (40 %) — une seule nuit bouge trop pour décider
  var iv = lastI(w.vfc), lv = iv >= 0 ? Number(w.vfc[iv]) : null, vb = nb(ya.vfc) || moy(w.vfc), vs = null;
  var v7l = (w.vfc || []).filter(function (x) { return nb(x) !== null; }).slice(-7), v7 = v7l.length ? moy(v7l) : null;
  if (v7 !== null && vb) { var r = v7 / vb; vs = borne(r >= 1 ? 70 + (r - 1) * 300 : 70 - (1 - r) * 500); parts.push({ k: 'vfc', poids: 40, score: vs, txt: 'VFC sur 7 j ' + Math.round(v7) + ' ms (nuit ' + Math.round(lv) + ') · ta moyenne ' + Math.round(vb) + ' ms (' + (r >= 1 ? '+' : '−') + Math.abs(Math.round((r - 1) * 100)) + ' %)' }); }
  // 2. Sommeil : dernière nuit (60 %) + 7 dernières nuits (40 %), moins la régularité (35 %)
  var COURBE = [[4, 0], [5, 20], [6, 40], [7, 65], [8, 85], [9, 100]];
  var nuits = (w.sleep || []).filter(function (v) { return nb(v) !== null && v > 0 && v <= 16; }).map(Number);
  var isl = lastI(w.sleep), ls = isl >= 0 ? Number(w.sleep[isl]) : null, ss = null;
  if (ls !== null && ls <= 12) {
    var s7 = nuits.slice(-7), m7 = moy(s7), sc = lin(ls, COURBE) * 0.6 + lin(m7, COURBE) * 0.4;
    var et = 0; if (s7.length >= 3) { var mm = m7; et = Math.sqrt(s7.reduce(function (t, v) { return t + (v - mm) * (v - mm); }, 0) / s7.length); }
    var pen = et > 2.5 ? 10 : et > 1.5 ? 5 : 0;
    ss = borne(sc - pen);
    var hm = function (h) { var m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + ('0' + (m % 60)).slice(-2); };
    parts.push({ k: 'sommeil', poids: 35, score: ss, txt: 'Nuit ' + hm(ls) + ' · moyenne ' + hm(m7) + (pen ? ' · nuits très inégales (−' + pen + ')' : '') });
  }
  // 3. FC repos comparée à ta moyenne (25 %)
  var ir = lastI(w.rhr), lr = ir >= 0 ? Number(w.rhr[ir]) : null, base = nb(ya.rhr) || moy(w.rhr), rs = null;
  if (lr !== null && base) { var dd = lr - base; rs = borne(dd <= 0 ? 70 + (-dd) * 8 : 70 - dd * 10); parts.push({ k: 'fcr', poids: 25, score: rs, txt: 'FC repos ' + Math.round(lr) + ' bpm · ta moyenne ' + Math.round(base) + ' bpm' }); }
  // Ce que Google ne voit pas : signaux d'alerte en plus
  var td = (w.tdev || []).filter(function (v) { return nb(v) !== null; }).map(Number);
  if (td.length >= 2 && td[td.length - 1] >= 0.5 && td[td.length - 2] >= 0.5) { adj.push([-10, 'Température de nuit au-dessus de ta base deux nuits de suite']); }
  var irp = lastI(w.resp);
  if (irp > 0) { var avant = moy((w.resp || []).slice(0, irp)); if (avant && Number(w.resp[irp]) - avant >= 1.5) { adj.push([-5, 'Respiration de nuit plus rapide que d’habitude']); } }
  var t = (w.today === undefined || w.today === null) ? 6 : w.today, hier = t - 1;
  if (hier >= 0 && w.kcal && w.kout && nb(w.kcal[hier]) !== null && nb(w.kout[hier]) !== null && w.kout[hier] - w.kcal[hier] > 1000) { adj.push([-5, 'Gros déficit calorique hier (plus de 1 000 kcal)']); }
  var v = null;
  if (parts.length && (vs !== null || ss !== null)) {
    var tp = 0, ts = 0; parts.forEach(function (p) { tp += p.poids; ts += p.score * p.poids; });
    var malus = Math.max(-20, adj.reduce(function (s, a) { return s + a[0]; }, 0));
    v = Math.round(borne(ts / tp + malus));
  }
  return {
    v: v, parts: parts, adj: adj, ls: ls, lr: lr, base: base, lv: lv, v7: v7, vb: vb, ss: ss, rs: rs, vs: vs,
    c: v === null ? 'nt' : v >= 65 ? 'ok' : v >= 30 ? 'nt' : 'ko',
    t: v === null ? 'Pas assez de données' : v >= 65 ? 'Prêt à pousser' : v >= 30 ? 'Séance normale' : 'Lève le pied'
  };
}

function getDashboardData() {
  var days = buildDays();
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Synthèse');
  return {
    updated: Utilities.formatDate(new Date(), TZ, 'HH:mm'),
    targets: targetsBlock(),
    week: weekBlock(days),
    weights: weightsBlock(days),
    force: forceBlock(),
    sessions: sessionsBlock(days),
    reports: reportsBlock(days),
    roll: rollBlock(days),
    mhist: mhistBlock(),
    ressentis: ressentisBlock(),
    status: { form: s ? String(s.getRange('H6').getValue()) : '' }
  };
}

// Donnees pour le widget KWGT (meme adresse qu'avant)
function widgetData() {
  var d = getDashboardData(), w = d.week, tg = d.targets;
  function f(x, n, u) {
    if (x === null || x === undefined) { return '—'; }
    var t = Number(x).toFixed(n).replace('.', ',');
    return u ? t + ' ' + u : t;
  }
  var lw = d.weights.length ? d.weights[0].v : null;
  var zero = w.muscles.filter(function (m) { return m.s === 0; }).map(function (m) { return m.n; });
  return Object.assign({
    sleep: f(avg(w.sleep), 1, 'h'),
    rhr: f(avg(w.rhr), 0, 'bpm'),
    vfc: f(avg(w.vfc), 0, 'ms'),
    sets: f(sum(w.stim), 0, ''),
    tonnage: f(sum(w.tonnage), 0, 'kg'),
    form: d.status.form || '—',
    weight: f(lw, 1, 'kg'),
    gap: lw === null ? '—' : f(lw - tg.weight, 1, 'kg'),
    kcal: f(avg(w.kcal), 0, 'kcal'),
    prot: f(avg(w.prot), 0, 'g'),
    sodium: f(avg(w.sodium), 0, 'mg'),
    water: f(avg(w.water), 1, 'L'),
    zeroCount: zero.length,
    zero: zero.length ? zero.join(', ') : 'Aucun'
  }, widgetJour(d));
}

// Chiffres du jour pour les widgets (même calcul que l'appli Forme)
function widgetJour(d) {
  var w = d.week, tg = d.targets || {}, t = w.today, site = 'https://ashrafghalloussi-blip.github.io/Forme/';
  function sep(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function hm(h) { if (h === null || h === undefined) { return '—'; } var m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + ('0' + (m % 60)).slice(-2); }
  // pas d'aujourd'hui
  var pas = (w.steps && w.steps[t] !== null && w.steps[t] !== undefined) ? w.steps[t] : 0, obj = tg.steps || 10000;
  var pct = Math.max(0, Math.min(100, Math.round(pas / obj * 100)));
  // dernière nuit
  var iN = -1; for (var i = w.sleep.length - 1; i >= 0; i--) { if (w.sleep[i] !== null && w.sleep[i] !== undefined) { iN = i; break; } }
  var som = iN >= 0 ? w.sleep[iN] : null, deep = iN >= 0 && w.deep ? w.deep[iN] : null, cible = tg.sleep || 7;
  // Forme du jour 2.0 (même calcul que l'appli)
  var F = formeCalcul(d.roll || w, (d.reports && d.reports.yearAgg) || {}), fv = F.v;
  var fc = fv === null ? '#8E939C' : fv >= 65 ? '#7FCFA3' : fv >= 30 ? '#F2B65A' : '#FF7A7A';
  return {
    pas_jour: sep(pas), pas_n: pas, pas_obj: 'sur ' + sep(obj), pas_pct: pct,
    pas_coul: pct >= 100 ? '#7FCFA3' : '#5B8CFF',
    som_nuit: hm(som), som_info: deep !== null && deep !== undefined ? 'profond ' + hm(deep) : 'dernière nuit',
    som_pct: som === null ? 0 : Math.max(0, Math.min(100, Math.round(som / cible * 100))),
    som_coul: som === null ? '#8E939C' : som >= cible ? '#7FCFA3' : som >= cible - 1 ? '#F2B65A' : '#FF7A7A',
    forme_note: fv === null ? '—' : String(fv), forme_pct: fv === null ? 0 : fv,
    forme_txt: F.t,
    forme_coul: fc,
    maj: Utilities.formatDate(new Date(), TZ, 'HH:mm'),
    lien_pas: site + '#voir=pas', lien_sommeil: site + '#voir=sommeil', lien_forme: site + '#voir=forme'
  };
}

// ===== Forme : enregistrement des séances + coach Gemini (à coller tout en bas de Code.gs) =====
// Version du 25 nov. 2026 (soir) : séances modifiables, Glow up

function doPost(e) {
  var out;
  try {
    var qs = (e && e.parameter) || {};
    if (qs.api === 'hae') { // envoi direct de l'appli iPhone « Health Auto Export »
      out = (!CLE_SECRETE || String(qs.key || '') !== CLE_SECRETE) ? { error: 'Code secret incorrect' }
        : (typeof haeRecevoir === 'function' ? haeRecevoir(JSON.parse((e.postData && e.postData.contents) || '{}')) : { error: 'Réception Apple Santé pas installée' });
      return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
    }
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!CLE_SECRETE || String(p.key || '') !== CLE_SECRETE) { out = { error: 'Code secret incorrect' }; }
    else if (p.action === 'seance') { out = saveSeance(p); }
    else if (p.action === 'coach') { out = coachRun(p); }
    else if (p.action === 'modifier') { out = modifierSeance(p); }
    else if (p.action === 'supprimer') { out = supprimerSeance(p); }
    else if (p.action === 'glow') { out = glowRun(p); }
    else if (FORME_ACTIONS[p.action]) { out = FORME_ACTIONS[p.action](p); }
    else { out = { error: 'Demande inconnue' }; }
  } catch (err) {
    out = { error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function appSaveSeance(p) {
  if (p.action === 'modifier') { return modifierSeance(p); }
  if (p.action === 'supprimer') { return supprimerSeance(p); }
  return saveSeance(p);
}
function appCoach(p) { return coachRun(p); }
function appGlow(p) { return glowRun(p); }
// Pour les futures fonctions : un nouveau fichier peut ajouter FORME_ACTIONS.nom = fonction;
var FORME_ACTIONS = FORME_ACTIONS || {};

function saveSeance(p) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var parts = String(p.date).split('-');
    var jour = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

    var s = ss.getSheetByName('Séries');
    if (!s) {
      s = ss.insertSheet('Séries');
      s.appendRow(['Date', 'Séance', 'Exercice', 'Groupe', 'Série', 'Charge (kg)', 'Répétitions', 'RIR', 'Repos (s)', '1RM estimé (kg)', 'Fatigue (1-5)', 'Identifiant']);
    }
    if (s.getLastRow() > 1) {
      var ids = s.getRange(2, 12, s.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) { if (String(ids[i][0]) === String(p.id)) { return { ok: true, doublon: true }; } }
    }

    var m = ss.getSheetByName('Musculation');
    if (!m) { throw new Error('Onglet Musculation introuvable'); }
    var nc = m.getLastColumn();
    var h = m.getRange(1, 1, 1, nc).getValues()[0].map(function (x) { return String(x).toLowerCase(); });
    function col(re) { for (var k = 0; k < h.length; k++) { if (re.test(h[k])) { return k; } } return -1; }
    var C = {
      date: col(/^date/), seance: col(/type de s/), groupe: col(/groupe/), exo: col(/exercice/),
      series: col(/s[ée]ries eff/), reps: col(/r[ée]p/), charge: col(/charge/), rir: col(/^rir/),
      tonnage: col(/tonnage/), stim: col(/stimul/), cardio: col(/cardio/), notes: col(/notes/)
    };
    if (C.seance < 0) { C.seance = col(/s[ée]ance/); }
    var dates = m.getRange(1, Math.max(1, C.date + 1), m.getMaxRows(), 1).getValues();
    var last = 1;
    for (var r = dates.length - 1; r >= 1; r--) { if (dates[r][0] !== '' && dates[r][0] !== null) { last = r + 1; break; } }

    var lignes = (p.rows || []).map(function (x) {
      var row = [];
      for (var k = 0; k < nc; k++) { row.push(''); }
      Object.keys(C).forEach(function (key) {
        if (C[key] < 0) { return; }
        if (key === 'date') { row[C[key]] = jour; }
        else if (x[key] !== undefined && x[key] !== null) { row[C[key]] = x[key]; }
      });
      return row;
    });
    if (lignes.length) {
      if (last + lignes.length > m.getMaxRows()) { m.insertRowsAfter(m.getMaxRows(), lignes.length); }
      m.getRange(last + 1, 1, lignes.length, nc).setValues(lignes);
    }

    var series = (p.sets || []).map(function (x) {
      return [jour, x.seance || p.seance || '', x.exo, x.groupe, x.n, x.c, x.r, x.i, x.p, x.e1, p.fatigue || '', p.id];
    });
    if (series.length) { s.getRange(s.getLastRow() + 1, 1, series.length, 12).setValues(series); }

    if (p.notes) {
      var n = ss.getSheetByName('Journal') || ss.insertSheet('Journal');
      if (n.getLastRow() === 0) { n.appendRow(['Date', 'Séance', 'Fatigue (1-5)', 'Notes']); }
      n.appendRow([jour, p.seance || '', p.fatigue || '', p.notes]);
    }
    return { ok: true, lignes: lignes.length, series: series.length };
  } finally {
    lock.releaseLock();
  }
}

// ===== Modifier ou supprimer une séance (repérée par sa date) =====
function jourTexte(v) {
  var tz = (typeof TZ !== 'undefined') ? TZ : Session.getScriptTimeZone();
  if (v instanceof Date) { return Utilities.formatDate(v, tz, 'yyyy-MM-dd'); }
  var t = String(v || '').trim(), m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) { return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2); }
  m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[0] : '';
}

function effacerJour(date) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), total = 0;
  ['Musculation', 'Séries', 'Journal'].forEach(function (nom) {
    var sh = ss.getSheetByName(nom);
    if (!sh || sh.getLastRow() < 2) { return; }
    var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (x) { return String(x).toLowerCase(); });
    var cd = 0;
    for (var k = 0; k < h.length; k++) { if (/^date/.test(h[k])) { cd = k; break; } }
    var v = sh.getRange(2, cd + 1, sh.getLastRow() - 1, 1).getValues();
    for (var r = v.length - 1; r >= 0; r--) {
      if (jourTexte(v[r][0]) !== date) { continue; }
      var fin = r;
      while (r - 1 >= 0 && jourTexte(v[r - 1][0]) === date) { r--; }
      sh.deleteRows(r + 2, fin - r + 1);
      total += fin - r + 1;
    }
  });
  return total;
}

function supprimerSeance(p) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var n = effacerJour(String(p.date));
    return { ok: true, lignesEffacees: n };
  } finally {
    lock.releaseLock();
  }
}

function modifierSeance(p) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var n;
  try { n = effacerJour(String(p.orig || p.date)); }
  finally { lock.releaseLock(); }
  var r = saveSeance(p);
  r.lignesEffacees = n;
  return r;
}

// ===== Coach Gemini =====
// La clé se range dans : Paramètres du projet (roue dentée) > Propriétés du script > GEMINI_KEY
// Si un modèle n'existe plus, le suivant de la liste est essayé automatiquement.
var GEMINI_MODELES = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];

function coachRun(p) {
  p = p || {};
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ctx = {};
  try { ctx.tableauDeBord = getDashboardData(); } catch (e) { ctx.tableauDeBord = 'indisponible'; }
  try { var pr = ss.getSheetByName('Profil'); if (pr) { ctx.profil = pr.getDataRange().getDisplayValues(); } } catch (e) {}
  try {
    var se = ss.getSheetByName('Séries');
    if (se && se.getLastRow() > 1) { var k = Math.min(150, se.getLastRow() - 1); ctx.dernieresSeries = se.getRange(se.getLastRow() - k + 1, 1, k, 11).getDisplayValues(); }
  } catch (e) {}
  try {
    var jo = ss.getSheetByName('Journal');
    if (jo && jo.getLastRow() > 1) { var kj = Math.min(10, jo.getLastRow() - 1); ctx.journal = jo.getRange(jo.getLastRow() - kj + 1, 1, kj, 4).getDisplayValues(); }
  } catch (e) {}
  try {
    var co = ss.getSheetByName('Coach');
    if (co && co.getLastRow() > 1) { var kc = Math.min(3, co.getLastRow() - 1); ctx.derniersConseils = co.getRange(co.getLastRow() - kc + 1, 1, kc, 3).getDisplayValues(); }
  } catch (e) {}

  var prenom = String(p.prenom || '').trim() || 'toi';
  var consigne =
    'Tu es le coach personnel de musculation, de récupération et de nutrition de ' + prenom + ', dans son appli Forme. ' +
    'Tu parles français, tu le tutoies, ton ton est chaleureux, direct et motivant, sans en faire trop. ' +
    'Tu t’appuies uniquement sur les données fournies (profil, parcours de poids, tableau de bord, séries, journal). Si une donnée manque, tu ne l’inventes pas. ' +
    'Réponds en 130 mots maximum, en texte simple, sans titres, sans listes à puces, sans astérisques ni markdown, en trois courts paragraphes : ' +
    '1) ce qui va bien, avec des chiffres précis ; 2) un seul point d’attention s’il y en a un (sommeil, récupération, protéines, fatigue, RIR, rythme de perte de poids) ; ' +
    '3) un conseil concret et réaliste pour la prochaine séance ou la semaine (par exemple une charge ou un nombre de répétitions à viser sur un exercice précis). ' +
    'Repères des données de la semaine (tableauDeBord.week, une valeur par jour du lundi au dimanche) : kcal = calories mangées, kout = calories dépensées mesurées par le bracelet, ' +
    'kact = calories dépensées en bougeant, azm = minutes en zone active (repère : 150 par semaine), azc = dont minutes en cardio ou intense, hrmin/hravg/hrmax = fréquence cardiaque du jour, ' +
    'rhr = FC repos, vfc = variabilité cardiaque en ms, spo2 = oxygène en %, resp = respiration la nuit, vo2 = VO2 max, tdev = écart de température de la nuit par rapport à sa base en °C, steps = pas. ' +
    'Le bilan calories mangées moins dépensées indique le déficit réel : sers-t’en pour juger le rythme de sèche, et signale un déficit de plus de 1000 kcal par jour comme trop fort. ' +
    'Une VFC qui baisse, une FC repos qui monte ou une température de nuit nettement plus haute que d’habitude (plus de 0,5 °C) sont des signes de fatigue ou d’infection débutante : propose alors d’alléger. ' +
    'Le jour en cours n’est pas fini : ne juge pas ses totaux comme une journée complète. ' +
    'Sois prudent pour la santé : pas de régime extrême, pas de déficit calorique agressif, pas de conseil médical. En cas de douleur ou de symptôme inhabituel, recommande de consulter un professionnel.';
  var demande = p.kind === 'seance'
    ? 'Je viens de terminer cette séance : ' + JSON.stringify(p.seance || {}) + '. Donne-moi ton retour.'
    : 'Fais-moi le bilan de ma semaine et dis-moi sur quoi me concentrer.';
  var contexte = JSON.stringify(ctx);
  if (contexte.length > 40000) { contexte = contexte.slice(0, 40000); }

  var g = geminiAsk(consigne, 'Mes données (JSON) : ' + contexte + '\n\n' + demande, false);
  var texte = g.texte, erreur = g.erreur;
  if (texte === null) { return { error: erreur || 'Le coach n’a pas pu répondre.' }; }

  var c = ss.getSheetByName('Coach') || ss.insertSheet('Coach');
  if (c.getLastRow() === 0) { c.appendRow(['Date', 'Type', 'Message']); }
  c.appendRow([new Date(), p.kind === 'seance' ? 'Séance' : 'Bilan', texte]);
  return { ok: true, text: texte };
}

// Appel commun à Gemini : essaie les modèles de la liste, renvoie { texte, erreur }
function geminiAsk(consigne, message, json) {
  var cle = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  if (!cle) { return { texte: null, erreur: 'Clé Gemini manquante : ajoute GEMINI_KEY dans les propriétés du script.' }; }
  var conf = { temperature: 0.6, maxOutputTokens: 2048 };
  if (json) { conf.responseMimeType = 'application/json'; }
  var corps = { systemInstruction: { parts: [{ text: consigne }] }, contents: [{ role: 'user', parts: [{ text: message }] }], generationConfig: conf };
  var texte = null, erreur = '';
  for (var i = 0; i < GEMINI_MODELES.length && texte === null; i++) {
    var rep = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODELES[i] + ':generateContent', {
      method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': cle },
      payload: JSON.stringify(corps), muteHttpExceptions: true
    });
    var code = rep.getResponseCode(), txt = rep.getContentText();
    if (code === 200) {
      try {
        var j = JSON.parse(txt), pa = (((j.candidates || [])[0] || {}).content || {}).parts || [];
        texte = pa.filter(function (x) { return x.text && !x.thought; }).map(function (x) { return x.text; }).join('').trim();
        if (!texte) { texte = null; erreur = 'Réponse vide'; }
      } catch (e) { erreur = 'Réponse illisible'; }
    } else if (code === 404 || (code === 400 && /not found|not supported|invalid model/i.test(txt))) {
      erreur = 'Modèle Gemini introuvable';
    } else if (code >= 500) {
      erreur = 'Gemini est surchargé pour le moment, réessaie dans un instant.'; Utilities.sleep(1500);
    } else if (code === 429) {
      erreur = 'Trop de demandes pour le moment, réessaie un peu plus tard.'; break;
    } else if (code === 400 && /API key/i.test(txt)) {
      erreur = 'Clé Gemini refusée : vérifie GEMINI_KEY.'; break;
    } else {
      erreur = 'Erreur Gemini ' + code; break;
    }
  }
  return { texte: texte, erreur: erreur };
}

// ===== Glow up : routine de soin personnalisée (conseils beauté, pas médicaux) =====
function glowRun(p) {
  p = p || {};
  var ss = SpreadsheetApp.getActiveSpreadsheet(), profil = [];
  try { var pr = ss.getSheetByName('Profil'); if (pr) { profil = pr.getDataRange().getDisplayValues(); } } catch (e) {}
  var consigne =
    'Tu es un conseiller en soin de la peau dans l’appli Forme. Tu donnes des conseils beauté et cosmétiques, jamais médicaux. ' +
    'Tu parles français et tu tutoies. Tu proposes une routine simple et réaliste, adaptée au bilan, au budget et aux préférences (parfum). ' +
    'Tu cites des types de produits et des ingrédients cosmétiques courants (nettoyant doux, niacinamide, acide salicylique, céramides, urée, crème solaire…), jamais de marques, jamais de médicaments ni de traitements sur ordonnance. ' +
    'Si le bilan évoque quelque chose qui relève d’un médecin (acné sévère ou douloureuse, plaques qui s’étendent, grain de beauté qui change), dis-le simplement dans les conseils. ' +
    'Réponds uniquement en JSON, sans texte autour, avec exactement cette forme : ' +
    '{"resume":"2 phrases maximum","matin":[{"t":"nom court de l’étape","d":"conseil en une ou deux phrases"}],"soir":[{"t":"…","d":"…"}],"hebdo":[{"t":"…","d":"…"}],"conseils":["…"]}. ' +
    'Au plus 5 étapes le matin, 4 le soir, 3 par semaine et 4 conseils.';
  var message = 'Zone : ' + (p.zone || 'visage') + '. Bilan : ' + JSON.stringify(p.bilan || {}) + '. Profil : ' + JSON.stringify(profil).slice(0, 4000) + '. Prénom : ' + (p.prenom || '');
  var g = geminiAsk(consigne, message, true);
  if (g.texte === null) { return { error: g.erreur || 'L’IA n’a pas pu répondre.' }; }
  var t = g.texte.replace(/^```(json)?/i, '').replace(/```$/, '').trim(), r;
  try { r = JSON.parse(t); } catch (e) { return { error: 'Réponse de l’IA illisible, réessaie.' }; }
  return { ok: true, routine: r };
}

// À lancer une fois à la main (bouton Exécuter) : donne l'autorisation et teste le coach.
function testCoach() {
  var r = coachRun({ kind: 'semaine', prenom: 'Gino' });
  Logger.log(r.error ? 'Erreur : ' + r.error : r.text);
}