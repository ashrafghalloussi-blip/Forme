function syncHealthToRecuperation() {
  // Version du 27 nov. 2026 (soir) : eau notée dans Forme, VFC, SpO2 et respiration lues quel que soit le nom exact des colonnes,
  // lignes de titres répétées par l'export manuel ignorées, nuits réécrites par la montre comptées une seule fois
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const target = ss.getSheetByName('Récupération');
  if (!target) throw new Error('Onglet "Récupération" introuvable.');

  const tz = 'Europe/Paris';
  const toDateKey = (v) => {
    if (!v) return '';
    if (v instanceof Date) return Utilities.formatDate(v, tz, 'yyyy-MM-dd');
    const t = String(v).trim();
    const fr = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (fr) return fr[3] + '-' + ('0' + fr[2]).slice(-2) + '-' + ('0' + fr[1]).slice(-2);
    const iso = t.slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : ''; // une ligne de titres répétée (« Date ») est ignorée
  };
  const num = (v) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
    return isNaN(n) ? null : n;
  };
  const readSheet = (name) => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return [];
    const values = sh.getDataRange().getValues();
    const headers = values[0].map(h => String(h).trim());
    return values.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i]; });
      return obj;
    });
  };
  // trouve le nom exact d'une colonne à partir d'un motif (ex. /source/i)
  const findCol = (rows, re) => rows.length ? (Object.keys(rows[0]).find(h => re.test(h)) || null) : null;

  const byDate = {};
  const ensure = (d) => {
    if (!byDate[d]) byDate[d] = {};
    return byDate[d];
  };

  // 1. Sommeil (minutes -> heures)
  //    La montre réécrit parfois la même nuit plusieurs fois (même début, fin de plus en plus tard).
  //    On garde donc, par appareil, la version la plus complète de chaque nuit (les morceaux qui se
  //    chevauchent ne s'additionnent plus), on ajoute une vraie sieste séparée,
  //    puis on garde un seul appareil par jour (celui qui a enregistré le plus de sommeil).
  const sleepRows = readSheet('Sleep');
  const srcCol = findCol(sleepRows, /source|origine|package|^app/i);
  const debCol = findCol(sleepRows, /start|d[ée]but/i);
  const finCol = findCol(sleepRows, /end|fin/i);
  const cLight = findCol(sleepRows, /light|l[ée]ger/i) || 'Light Sleep (min)';
  const cDeep = findCol(sleepRows, /deep|profond/i) || 'Deep Sleep (min)';
  const cRem = findCol(sleepRows, /rem/i) || 'REM Sleep (min)';
  const cAwake = findCol(sleepRows, /awake|[ée]veil/i) || 'Awake (min)';
  const toMs = (v) => {
    if (v instanceof Date) return v.getTime();
    const t = Date.parse(String(v || '').trim().replace(' ', 'T'));
    return isNaN(t) ? null : t;
  };
  const sessions = {}; // sessions[date][source] = [ { deb, fin, light, deep, rem, awake, tot } ]
  sleepRows.forEach((r, idx) => {
    const d = toDateKey(r['Date']);
    if (!d) return;
    const src = srcCol ? String(r[srcCol] || 'inconnu') : 'appareil';
    const x = {
      deb: debCol ? toMs(r[debCol]) : null, fin: finCol ? toMs(r[finCol]) : null,
      light: num(r[cLight]) || 0, deep: num(r[cDeep]) || 0, rem: num(r[cRem]) || 0, awake: num(r[cAwake]) || 0
    };
    x.tot = x.light + x.deep + x.rem;
    if (x.tot <= 0) return;
    if (!sessions[d]) sessions[d] = {};
    (sessions[d][src] = sessions[d][src] || []).push(x);
  });
  Object.keys(sessions).forEach(d => {
    let best = null;
    Object.keys(sessions[d]).forEach(src => {
      const list = sessions[d][src].slice().sort((p, q) => q.tot - p.tot); // la plus longue d'abord
      const gardees = [];
      list.forEach(x => {
        const chevauche = gardees.some(g => {
          if (x.deb === null || x.fin === null || g.deb === null || g.fin === null) return true; // horaires inconnus : on ne cumule pas
          return x.deb < g.fin && x.fin > g.deb;
        });
        if (!chevauche) gardees.push(x);
      });
      const t = { light: 0, deep: 0, rem: 0, awake: 0, tot: 0 };
      gardees.forEach(x => { t.light += x.light; t.deep += x.deep; t.rem += x.rem; t.awake += x.awake; t.tot += x.tot; });
      if (!best || t.tot > best.tot) best = t;
    });
    if (!best) return;
    const rec = ensure(d);
    rec.lightMin = best.light;
    rec.deepMin = best.deep;
    rec.remMin = best.rem;
    rec.awakeMin = best.awake;
  });

  // 2. Constantes vitales (FC repos, VFC, SpO2, respiration, température)
  //    Les colonnes sont retrouvées par leur sens (ex. « variability » + « avg »), pas par leur nom exact.
  const vit = readSheet('Vitals');
  const vCol = (re) => findCol(vit, re);
  const cRhr = vCol(/resting heart rate.*avg/i), cHrv = vCol(/variab.*avg|hrv.*avg|rmssd/i);
  const cSpo = vCol(/oxygen.*avg|spo2.*avg/i), cResp = vCol(/respirat.*avg|breathing.*avg/i), cTemp = vCol(/body temp|temp[ée]rature/i);
  vit.forEach(r => {
    const d = toDateKey(r['Date']);
    if (!d) return;
    const rec = ensure(d);
    const rhr = cRhr ? num(r[cRhr]) : null;
    const hrv = cHrv ? num(r[cHrv]) : null;
    const spo2 = cSpo ? num(r[cSpo]) : null;
    const resp = cResp ? num(r[cResp]) : null;
    const temp = cTemp ? num(r[cTemp]) : null;
    if (rhr !== null) rec.rhr = Math.round(rhr * 10) / 10;
    if (hrv !== null) rec.hrv = Math.round(hrv * 10) / 10;
    if (spo2 !== null) rec.spo2 = spo2 > 1 ? spo2 / 100 : spo2;
    if (resp !== null) rec.resp = Math.round(resp * 10) / 10;
    if (temp !== null) rec.temp = temp;
  });

  // 2 bis. Google Health (lecture directe du bracelet Fitbit) : passe avant Santé Connect quand elle existe
  readSheet('Google Health').concat(readSheet('Apple Santé')).forEach(r => {
    const d = toDateKey(r['Date']);
    if (!d) return;
    const rec = ensure(d);
    const g = (re) => { const k = Object.keys(r).find(h => re.test(h)); return k ? num(r[k]) : null; };
    const hrv = g(/^vfc/i), sp = g(/spo2/i), resp = g(/respiration/i), fcr = g(/fc repos/i);
    const som = g(/^sommeil/i), deep = g(/^profond/i), rem = g(/^rem/i), light = g(/^l[ée]ger/i), awake = g(/^[ée]veil/i);
    if (hrv !== null) rec.hrv = Math.round(hrv * 10) / 10;
    if (sp !== null) rec.spo2 = sp > 1 ? sp / 100 : sp;
    if (resp !== null) rec.resp = Math.round(resp * 10) / 10;
    if (fcr !== null) rec.rhr = Math.round(fcr * 10) / 10;
    if (som !== null && som > 0) { rec.lightMin = light || Math.max(0, som - (deep || 0) - (rem || 0)); rec.deepMin = deep || 0; rec.remMin = rem || 0; rec.awakeMin = awake || 0; }
  });

  // 3. Poids (dernière pesée du jour, venant d'une balance connectée)
  readSheet('Body Measurements').forEach(r => {
    const rawDt = r['Date/Time'] || r['Date'];
    const d = toDateKey(rawDt);
    const w = num(r['Weight (kg)']);
    if (!d || w === null) return;
    const rec = ensure(d);
    const ts = rawDt instanceof Date ? rawDt.getTime() : String(rawDt);
    if (!rec.weightTs || ts >= rec.weightTs) {
      rec.weight = Math.round(w * 10) / 10;
      rec.weightTs = ts;
    }
  });

  // 3 bis. Poids tapé dans Forme (pesée rapide -> onglet Saisies). Il passe avant la balance connectée.
  const saisies = readSheet('Saisies');
  const sDate = findCol(saisies, /^date/i) || (saisies.length ? Object.keys(saisies[0])[0] : null);
  const sPoids = findCol(saisies, /poids/i);
  const sEau = findCol(saisies, /^eau/i);
  if (sDate && (sPoids || sEau)) {
    saisies.forEach(r => {
      const d = toDateKey(r[sDate]);
      if (!d) return;
      const w = sPoids ? num(r[sPoids]) : null;
      if (w !== null && w > 0) ensure(d).weight = Math.round(w * 10) / 10; // la dernière ligne du jour gagne
      const e = sEau ? num(r[sEau]) : null;
      if (e !== null && r[sEau] !== '') ensure(d).waterForme = Math.round(e * 100) / 100; // eau notée dans Forme
    });
  }

  // 4. Activité (maximum entre sources pour éviter le double comptage)
  readSheet('Activity').forEach(r => {
    const d = toDateKey(r['Date']);
    const steps = num(r['Steps']);
    if (!d || steps === null) return;
    const rec = ensure(d);
    if (rec.steps === undefined || steps > rec.steps) {
      rec.steps = Math.round(steps);
    }
  });

  // 5. Nutrition (conversion Sodium g -> mg)
  readSheet('Nutrition').forEach(r => {
    const d = toDateKey(r['Date']);
    if (!d) return;
    const rec = ensure(d);
    const kcal = num(r['Nutrition calories (kcal)']);
    const prot = num(r['Protein (g)']);
    const carbs = num(r['Carbs (g)']);
    const fat = num(r['Fat (g)']);
    const sodG = num(r['Sodium (g)']);
    if (kcal !== null) rec.kcal = Math.round((rec.kcal || 0) + kcal);
    if (prot !== null) rec.prot = Math.round(((rec.prot || 0) + prot) * 10) / 10;
    if (carbs !== null) rec.carbs = Math.round(((rec.carbs || 0) + carbs) * 10) / 10;
    if (fat !== null) rec.fat = Math.round(((rec.fat || 0) + fat) * 10) / 10;
    if (sodG !== null) rec.sodiumMg = Math.round((rec.sodiumMg || 0) + sodG * 1000);
  });

  // 6. Hydratation (si un onglet Hydration est créé)
  readSheet('Hydration').forEach(r => {
    const d = toDateKey(r['Date']);
    if (!d) return;
    const rec = ensure(d);
    const lit = num(r['Hydration (L)']) ?? num(r['Volume (L)']);
    const ml = num(r['Volume (ml)']);
    if (lit !== null) rec.hydrL = Math.round(((rec.hydrL || 0) + lit) * 10) / 10;
    else if (ml !== null) rec.hydrL = Math.round(((rec.hydrL || 0) + ml / 1000) * 10) / 10;
  });

  const dates = Object.keys(byDate).sort();
  if (!dates.length) return;

  const lastRow = target.getLastRow();
  const existingMap = {};
  if (lastRow >= 2) {
    const existingVals = target.getRange(2, 1, lastRow - 1, 24).getValues();
    existingVals.forEach((row, idx) => {
      const d = toDateKey(row[0]);
      if (d) existingMap[d] = { rowNum: idx + 2, vals: row };
    });
  }

  dates.forEach(d => {
    const rec = byDate[d];
    const existing = existingMap[d];
    let rowNum;
    let rowVals;

    if (existing) {
      rowNum = existing.rowNum;
      rowVals = existing.vals.slice();
    } else {
      rowNum = Math.max(2, target.getLastRow() + 1);
      rowVals = new Array(24).fill('');
      rowVals[0] = d;
      if (rowNum > 2) {
        target.getRange(2, 13, 1, 4).copyTo(target.getRange(rowNum, 13, 1, 4), SpreadsheetApp.CopyPasteType.PASTE_FORMULA, false);
      }
    }

    if (String(rowVals[16] || '').includes("Donnée d'exemple")) {
      rowVals[6] = '';
      rowVals[8] = '';
      rowVals[9] = '';
      rowVals[11] = '';
      rowVals[16] = '';
      rowVals[23] = '';
    }

    if (rec.lightMin !== undefined) {
      const totMin = rec.lightMin + rec.deepMin + rec.remMin;
      rowVals[1] = Math.round((totMin / 60) * 10) / 10;
      rowVals[2] = Math.round((rec.deepMin / 60) * 10) / 10;
      rowVals[3] = Math.round((rec.remMin / 60) * 10) / 10;
      rowVals[4] = Math.round((rec.lightMin / 60) * 10) / 10;
      rowVals[5] = Math.round(rec.awakeMin);
    }
    if (rec.hrv !== undefined) rowVals[6] = rec.hrv;
    if (rec.rhr !== undefined) rowVals[7] = rec.rhr;
    if (rec.spo2 !== undefined) rowVals[8] = rec.spo2;
    if (rec.temp !== undefined) rowVals[9] = rec.temp;
    if (rec.weight !== undefined) rowVals[10] = rec.weight;
    if (rec.steps !== undefined) rowVals[17] = rec.steps;
    if (rec.kcal !== undefined) rowVals[18] = rec.kcal;
    if (rec.prot !== undefined) rowVals[19] = rec.prot;
    if (rec.carbs !== undefined) rowVals[20] = rec.carbs;
    if (rec.fat !== undefined) rowVals[21] = rec.fat;
    if (rec.sodiumMg !== undefined) rowVals[22] = rec.sodiumMg;
    if (rec.waterForme !== undefined) rec.hydrL = rec.waterForme; // l'eau notée dans Forme passe avant le reste
    if (rec.hydrL !== undefined) rowVals[23] = rec.hydrL;

    target.getRange(rowNum, 1, 1, 12).setValues([rowVals.slice(0, 12)]);
    target.getRange(rowNum, 17, 1, 8).setValues([rowVals.slice(16, 24)]);
    target.getRange(rowNum, 2, 1, 4).setNumberFormat('0.0 "h"');
    target.getRange(rowNum, 9).setNumberFormat('0%');
    if (rec.resp !== undefined) target.getRange(rowNum, 30).setValue(rec.resp); // colonne AD : respiration
    if (!existing) existingMap[d] = { rowNum: rowNum, vals: rowVals };
  });

  // titre de la colonne AD (respiration), une seule fois
  if (!String(target.getRange(1, 30).getValue() || '').trim()) target.getRange(1, 30).setValue('Respiration (rpm)');

  const finalLast = target.getLastRow();
  if (finalLast >= 2) {
    const notes = target.getRange(2, 1, finalLast - 1, 17).getValues();
    for (let i = notes.length - 1; i >= 0; i--) {
      const a = String(notes[i][0] || '').trim();
      // lignes d'exemple, ou ligne « Date » créée par erreur lors d'un export manuel
      if (String(notes[i][16] || '').includes("Donnée d'exemple") || /^date$/i.test(a)) {
        target.deleteRow(i + 2);
      }
    }
  }
}
