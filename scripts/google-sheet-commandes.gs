/**
 * Google Apps Script : reçoit les commandes du site ZAYANE et les écrit dans la feuille.
 *
 * Installation :
 * 1. Ouvrir le Google Sheet > Extensions > Apps Script, coller ce fichier (remplace Code.gs).
 * 2. Mettre SECRET ci-dessous : la même valeur que le mot de passe de la page /zayane (ou SHEETS_SECRET). Obligatoire.
 * 3. Exécuter une fois la fonction `installer` (autoriser l'accès) : crée l'en-tête, la liste des statuts
 *    et le déclencheur qui colore la ligne quand on change le statut.
 * 4. Déployer > Nouveau déploiement > Application Web : exécuter en tant que « Moi »,
 *    accès « Tout le monde ». Copier l'URL /exec dans SHEETS_WEBHOOK_URL.
 * Les nouvelles commandes sont mises en forme (couleur, statuts) dans la minute qui suit, par le déclencheur `formater`.
 * Après toute modification du script : Déployer > Gérer les déploiements > Modifier > Nouvelle version.
 */
const SECRET = 'zayane26' // = mot de passe de /zayane ; ne jamais laisser vide
const SHEET = 'Commandes'
const HEADERS = [
  'Date',
  'N° commande',
  'Statut',
  'Nom',
  'Téléphone',
  'Ville et adresse',
  'Produits',
  'Quantité totale',
  'Total (DH)',
]
const STATUTS = {
  Nouvelle: '#FFF2CC',
  'En attente': '#FCE5CD',
  Confirmée: '#CFE2F3',
  Livrée: '#D9EAD3',
  Annulée: '#F4CCCC',
}
const STATUT_COL = 3
// Onglet des appareils abonnés aux notifications de /zayane : une ligne par appareil (adresse, abonnement).
const SHEET_SUBS = 'Notifications'

function subsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  return ss.getSheetByName(SHEET_SUBS) || ss.insertSheet(SHEET_SUBS)
}

function subsRows_(sh) {
  const n = sh.getLastRow()
  return n ? sh.getRange(1, 1, n, 2).getValues() : []
}

/** Ajoute, remplace ou supprime (sans abonnement) la ligne d'un appareil. */
function saveSubscription_(endpoint, subscription) {
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const sh = subsSheet_()
    const rows = subsRows_(sh)
    for (let k = rows.length - 1; k >= 0; k--) if (rows[k][0] === endpoint) sh.deleteRow(k + 1)
    if (subscription) sh.appendRow([endpoint, JSON.stringify(subscription)])
  } finally {
    lock.releaseLock()
  }
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  return ss.getSheetByName(SHEET) || ss.insertSheet(SHEET)
}

function installer() {
  const sh = sheet_()
  sh.getRange(1, 1, 1, HEADERS.length)
    .setValues([HEADERS])
    .setFontWeight('bold')
    .setBackground('#4B2918')
    .setFontColor('#FFFFFF')
  sh.setFrozenRows(1)
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(Object.keys(STATUTS), true)
    .setAllowInvalid(false)
    .build()
  sh.getRange(2, STATUT_COL, sh.getMaxRows() - 1, 1)
    .clearDataValidations()
    .setDataValidation(rule)
  sh.setColumnWidths(1, HEADERS.length, 130)
  sh.setColumnWidth(6, 280)
  sh.setColumnWidth(7, 320)
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('surModification')
    .forSpreadsheet(SpreadsheetApp.getActive())
    .onEdit()
    .create()
  // Mise en forme des nouvelles commandes « derrière » : le site n'attend que l'insertion de la ligne.
  ScriptApp.newTrigger('formater').timeBased().everyMinutes(1).create()
}

/** Mise en forme des dernières commandes (couleur, liste des statuts, retour à la ligne). Exécutée par le déclencheur. */
function formater() {
  const props = PropertiesService.getScriptProperties()
  if (!props.getProperty('aFormater')) return
  props.deleteProperty('aFormater')
  const sh = sheet_()
  const n = Math.min(sh.getLastRow() - 1, 20)
  if (n < 1) return
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(Object.keys(STATUTS), true)
    .setAllowInvalid(false)
    .build()
  sh.getRange(2, 1, n, HEADERS.length).setVerticalAlignment('top')
  sh.getRange(2, 7, n, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
  sh.getRange(2, STATUT_COL, n, 1).clearDataValidations().setDataValidation(rule)
  const statuts = sh.getRange(2, STATUT_COL, n, 1).getValues()
  for (let i = 0; i < n; i++)
    sh.getRange(2 + i, 1, 1, HEADERS.length).setBackground(STATUTS[statuts[i][0]] || null)
}

/** Colore toute la ligne selon le statut. */
function colorer_(sh, row) {
  const statut = sh.getRange(row, STATUT_COL).getValue()
  sh.getRange(row, 1, 1, HEADERS.length).setBackground(STATUTS[statut] || null)
}

function surModification(e) {
  const r = e.range
  const sh = r.getSheet()
  if (sh.getName() !== SHEET || r.getColumn() > STATUT_COL || r.getLastColumn() < STATUT_COL) return
  for (let row = Math.max(r.getRow(), 2); row <= r.getLastRow(); row++) colorer_(sh, row)
}

/** Lecture des commandes pour la page /zayane (GET ?action=list&secret=...). */
function doGet(e) {
  try {
    const p = (e && e.parameter) || {}
    if (!SECRET || SECRET === 'CHANGEZ-MOI')
      return json_({
        ok: false,
        error:
          'SECRET non défini dans le script (remplacez CHANGEZ-MOI par votre mot de passe, puis redéployez une nouvelle version)',
      })
    if (p.secret !== SECRET)
      return json_({ ok: false, error: 'la clé du script est différente du mot de passe du site' })
    if (p.action === 'siteNotice') {
      const saved = PropertiesService.getScriptProperties().getProperty('SITE_NOTICE')
      const notice = saved ? JSON.parse(saved) : null
      return json_({ ok: true, notice: notice && notice.expires > Date.now() ? notice : null })
    }
    if (p.action === 'subs')
      return json_({ ok: true, subscriptions: subsRows_(subsSheet_()).map((r) => JSON.parse(r[1])) })
    if (p.action !== 'list') return json_({ ok: true })
    const sh = sheet_()
    const n = sh.getLastRow() - 1
    const rows = n > 0 ? sh.getRange(2, 1, n, HEADERS.length).getDisplayValues() : []
    const orders = rows
      .filter((r) => r[1])
      .map((r) => ({
        date: r[0],
        id: r[1],
        statut: r[2],
        name: r[3],
        phone: r[4],
        address: r[5],
        produits: r[6],
        qte: Number(r[7]) || 0,
        total: Number(String(r[8]).replace(/\s/g, '')) || 0,
      }))
    return json_({ ok: true, orders: orders })
  } catch (err) {
    return json_({ ok: false, error: String(err) })
  }
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents)
    if (!SECRET || SECRET === 'CHANGEZ-MOI')
      return json_({ ok: false, error: 'SECRET non défini dans le script' })
    if (d.secret !== SECRET)
      return json_({ ok: false, error: 'la clé du script est différente du mot de passe du site' })
    if (d.action === 'siteNotice') {
      const props = PropertiesService.getScriptProperties()
      if (d.notice === null) props.deleteProperty('SITE_NOTICE')
      else {
        const notice = d.notice
        if (!notice || typeof notice.id !== 'string' || !notice.id ||
            typeof notice.message !== 'string' || !notice.message.trim() || notice.message.length > 160 ||
            typeof notice.slug !== 'string' ||
            !Number.isSafeInteger(notice.expires) || notice.expires <= Date.now()) {
          return json_({ ok: false, error: 'Notification invalide ou expir?e.' })
        }
        props.setProperty('SITE_NOTICE', JSON.stringify(notice))
      }
      return json_({ ok: true, notice: d.notice })
    }
    if (d.action === 'subscribe') {
      saveSubscription_(d.subscription.endpoint, d.subscription)
      return json_({ ok: true })
    }
    if (d.action === 'unsubscribe') {
      saveSubscription_(d.endpoint, null)
      return json_({ ok: true })
    }
    const sh = sheet_()
    if (sh.getLastRow() < 1) installer()
    // Changement de statut depuis la page d'administration du site.
    if (d.action === 'status') {
      const ids = sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues()
      for (let k = 0; k < ids.length; k++) {
        if (String(ids[k][0]) === String(d.id)) {
          sh.getRange(k + 2, STATUT_COL).setValue(d.statut)
          colorer_(sh, k + 2)
          return json_({ ok: true })
        }
      }
      return json_({ ok: false, error: 'commande introuvable' })
    }
    const produits = d.items
      .map((i) => i.qty + ' × ' + i.produit + ' (' + i.prix + ' DH)')
      .join('\n')
    const qte = d.items.reduce((s, i) => s + i.qty, 0)
    const date = Utilities.formatDate(new Date(d.date), 'Africa/Casablanca', 'dd/MM/yyyy HH:mm')
    // La commande la plus récente en premier : insertion juste sous l'en-tête. Rien d'autre ici (rapidité) :
    // la mise en forme est faite ensuite par `formater`. L'apostrophe force le texte (garde le 0 du téléphone, bloque les formules).
    const t = (v) => "'" + String(v)
    sh.insertRowBefore(2)
    sh.getRange(2, 1, 1, HEADERS.length).setValues([
      [t(date), t(d.id), 'Nouvelle', t(d.name), t(d.phone), t(d.address), produits, qte, d.total],
    ])
    PropertiesService.getScriptProperties().setProperty('aFormater', '1')
    return json_({ ok: true })
  } catch (err) {
    return json_({ ok: false, error: String(err) })
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(
    ContentService.MimeType.JSON,
  )
}
