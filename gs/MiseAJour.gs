// =====================================================================
// Forme · Mise à jour de la feuille en un bouton
// Version du 28 nov. 2026
//
// Le nouveau code est déposé sur GitHub (dossier gs/ du site Forme).
// Quand tu touches « Mettre à jour la feuille » dans l'appli, ce fichier :
//   1. télécharge le code depuis ton site Forme et vérifie qu'il est complet (empreinte SHA-256),
//   2. remplace Code, GoogleHealth et Récupération (les autres fichiers ne sont jamais touchés),
//   3. crée une nouvelle version et met à jour ton déploiement (le lien /exec ne change pas).
// Le code ne vient QUE de ton site Forme, et seulement quand TOI tu le demandes.
// En cas de souci : lance majRevenir() pour revenir à la version d'avant.
// =====================================================================

var MAJ_SITE = 'https://ashrafghalloussi-blip.github.io/Forme/';
var MAJ_API = 'https://script.googleapis.com/v1/projects/';

function majProps() { return PropertiesService.getScriptProperties(); }
function majSans(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

function majAppel(methode, chemin, corps) {
  var o = { method: methode, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true };
  if (corps) { o.contentType = 'application/json'; o.payload = JSON.stringify(corps); }
  var r = UrlFetchApp.fetch(MAJ_API + ScriptApp.getScriptId() + chemin, o), c = r.getResponseCode(), t = r.getContentText();
  if (c >= 200 && c < 300) { return JSON.parse(t || '{}'); }
  var m = t; try { m = JSON.parse(t).error.message; } catch (x) {}
  if (/has not been used|is disabled|SERVICE_DISABLED/i.test(m)) { throw new Error('API_COUPEE : active « API Google Apps Script » sur script.google.com/home/usersettings, attends 2 minutes et réessaie. (' + m.slice(0, 120) + ')'); }
  if (c === 403 && /scope|insufficient/i.test(m)) { throw new Error('AUTORISATION : relance majInstaller() dans l’éditeur et accepte l’autorisation.'); }
  throw new Error('Apps Script a refusé (' + c + ') : ' + m.slice(0, 300));
}

// Lit la liste des fichiers publiés sur ton site (gs/version.json)
function majCatalogue() {
  var r = UrlFetchApp.fetch(MAJ_SITE + 'gs/version.json?t=' + Date.now(), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) { throw new Error('Impossible de lire gs/version.json sur ton site (' + r.getResponseCode() + ').'); }
  return JSON.parse(r.getContentText());
}

function majEmpreinte(txt) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, txt, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function majTelecharger(f, version) {
  for (var essai = 0; essai < 2; essai++) {
    var u = MAJ_SITE + f.chemin + '?v=' + encodeURIComponent(version) + (essai ? '&t=' + Date.now() : '');
    var r = UrlFetchApp.fetch(u, { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) {
      var t = r.getContentText('UTF-8');
      if (majEmpreinte(t) === f.sha256) { return t; }
    }
    Utilities.sleep(1500);
  }
  throw new Error('Le fichier ' + f.chemin + ' n’est pas encore à jour sur ton site. Réessaie dans 2 minutes.');
}

// Retrouve le fichier du projet qui correspond (même nom, accents et majuscules ignorés)
function majTrouver(fichiers, f) {
  var noms = [f.nom].concat(f.autresNoms || []).map(majSans);
  for (var i = 0; i < fichiers.length; i++) {
    if (fichiers[i].type === 'SERVER_JS' && noms.indexOf(majSans(fichiers[i].name)) >= 0) { return i; }
  }
  // sinon : le fichier qui contient déjà sa fonction principale
  if (f.contient) {
    for (var j = 0; j < fichiers.length; j++) {
      if (fichiers[j].type === 'SERVER_JS' && fichiers[j].source.indexOf('function ' + f.contient + '(') >= 0) { return j; }
    }
  }
  return -1;
}

// Où en est la feuille (pour l'appli)
function majEtat() {
  var p = majProps();
  return { installe: true, version: p.getProperty('MAJ_VERSION') || '', le: p.getProperty('MAJ_LE') || '', numero: Number(p.getProperty('MAJ_NUMERO') || 0) };
}

// La mise à jour elle-même
function majFeuille() {
  var verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) { return { ok: false, message: 'Une mise à jour est déjà en cours.' }; }
  try {
    var p = majProps(), cat = majCatalogue();
    if (p.getProperty('MAJ_VERSION') === cat.version) { return { ok: true, dejaAJour: true, version: cat.version }; }
    var proj = majAppel('get', '/content');
    var fichiers = proj.files || [], changes = [];
    cat.fichiers.forEach(function (f) {
      var src = majTelecharger(f, cat.version), i = majTrouver(fichiers, f);
      if (i < 0) {
        if (!f.nouveau) { throw new Error('Je ne trouve pas le fichier « ' + f.nom + ' » dans ton projet Apps Script. Rien n’a été modifié.'); }
        fichiers.push({ name: f.nom, type: 'SERVER_JS', source: src }); changes.push(f.nom + ' (nouveau)');
      } else if (fichiers[i].source !== src) {
        fichiers[i].source = src; changes.push(fichiers[i].name);
      }
    });
    if (changes.length) { majAppel('put', '/content', { files: fichiers.map(function (x) { return { name: x.name, type: x.type, source: x.source }; }) }); }
    var v = majAppel('post', '/versions', { description: 'Forme ' + cat.version });
    var deps = (majAppel('get', '/deployments').deployments || []).filter(function (d) {
      var c = d.deploymentConfig || {};
      return c.versionNumber && (d.entryPoints || []).some(function (e) { return e.entryPointType === 'WEB_APP'; });
    });
    deps.forEach(function (d) {
      majAppel('put', '/deployments/' + d.deploymentId, { deploymentConfig: {
        scriptId: ScriptApp.getScriptId(), versionNumber: v.versionNumber, manifestFileName: 'appsscript',
        description: 'Forme ' + cat.version } });
    });
    p.setProperty('MAJ_PRECEDENT', p.getProperty('MAJ_NUMERO') || '');
    p.setProperty('MAJ_VERSION', cat.version);
    p.setProperty('MAJ_NUMERO', String(v.versionNumber));
    p.setProperty('MAJ_LE', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'd MMM yyyy, HH:mm'));
    return { ok: true, version: cat.version, note: cat.note || '', fichiers: changes, deploiements: deps.length, numero: v.versionNumber };
  } catch (x) {
    return { ok: false, message: String(x.message || x) };
  } finally {
    verrou.releaseLock();
  }
}

// À lancer UNE fois dans l'éditeur (menu des fonctions > majInstaller > Exécuter)
function majInstaller() {
  var p = majProps();
  // ta clé secrète passe dans les propriétés du script : elle ne sera plus jamais écrite dans le code
  if (!p.getProperty('CLE_SECRETE') && typeof CLE_SECRETE !== 'undefined' && CLE_SECRETE) {
    p.setProperty('CLE_SECRETE', String(CLE_SECRETE));
  }
  if (!p.getProperty('CLE_SECRETE')) { throw new Error('Clé secrète introuvable : dis-le à Claude avant d’aller plus loin.'); }
  var proj = majAppel('get', '/content'); // vérifie l'accès
  (proj.files || []).forEach(function (f) {
    if ((f.source || '').indexOf('function majFeuille(') >= 0) { return; } // ce fichier-ci ne compte pas
    var x = /\b(GmailApp|MailApp|DriveApp|CalendarApp|DocumentApp|FormApp)\b/.exec(f.source || '');
    if (x) { Logger.log('⚠️ Le fichier « ' + f.name + ' » utilise ' + x[1] + ' : dis-le à Claude, il faudra ajouter une autorisation.'); }
  });
  var r = majFeuille();
  Logger.log(JSON.stringify(r, null, 2));
  if (!r.ok) { throw new Error(r.message); }
  Logger.log('✅ C’est installé. Les prochaines mises à jour se feront depuis l’appli : Réglages > Feuille Google.');
}

// En cas de problème : revient au code de la mise à jour précédente
function majRevenir() {
  var p = majProps(), n = Number(p.getProperty('MAJ_PRECEDENT') || 0);
  if (!n) { throw new Error('Pas de version précédente enregistrée.'); }
  var anc = majAppel('get', '/content?versionNumber=' + n);
  majAppel('put', '/content', { files: anc.files.map(function (x) { return { name: x.name, type: x.type, source: x.source }; }) });
  var deps = (majAppel('get', '/deployments').deployments || []).filter(function (d) {
    return (d.deploymentConfig || {}).versionNumber && (d.entryPoints || []).some(function (e) { return e.entryPointType === 'WEB_APP'; });
  });
  deps.forEach(function (d) {
    majAppel('put', '/deployments/' + d.deploymentId, { deploymentConfig: { scriptId: ScriptApp.getScriptId(), versionNumber: n, manifestFileName: 'appsscript', description: 'Retour à la version ' + n } });
  });
  p.setProperty('MAJ_VERSION', 'retour-' + n); p.setProperty('MAJ_NUMERO', String(n));
  Logger.log('Revenu à la version ' + n + '.');
}
