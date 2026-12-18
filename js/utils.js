const $ = s => document.querySelector(s),
  esc = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", "&#39;")
const paths = [
  'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  'M9 5h12M9 12h12M9 19h12M3 4l1 1 2-2M3 11l1 1 2-2M3 18l1 1 2-2',
  'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l4 2',
  'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 12h.1',
  'M4 20v-6M10 20V5M16 20V9M22 20V2',
  'M7 7l-5 5 5 5M17 7l5 5-5 5M14 3l-4 18',
  'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',
  'M12 5v14M5 12h14', 'M4 5h16M4 12h16M4 19h16',
  'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  'M6 3h12v18l-6-4-6 4z',
  'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z',
  'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  'M6 6l12 12M18 6L6 18',
  'M5 12h14M14 7l5 5-5 5',
  'M12 2c1 6-7 8-4 12-2 0-3-1-3-2-4 13 18 13 14 0-1-4-4-7-7-10z',
  'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1'
]
const icon = i => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[i] + '"/></svg>'
const btn = (label, action, id = '', cls = '') =>
  `<button type="button" class="${cls}" data-act="${action}" data-id="${id}">${label}</button>`
const ib = (i, title, action, id = '', cls = '') =>
  `<button type="button" title="${title}" aria-label="${title}" class="plain ${cls}" data-act="${action}" data-id="${id}">${icon(i)}</button>`
const row = (a, b = '') => `<div class="row"><div>${a}</div><div class="flex">${b}</div></div>`
const panel = (title, body, extra = '') => `<section>${row('<h2>'+title+'</h2>',extra)}${body}</section>`
const empty = t => '<div class="empty">' + icon(2) + esc(t) + '</div>'
const opts = (arr, v) => arr.map(t => `<option ${v===t?'selected':''}>${esc(t)}</option>`).join('')
const field = (label, k, v = '', type = 'text', attrs = '') =>
  `<label>${label}${Array.isArray(type)?`<select name="${k}" ${attrs}>${opts(type,v)}</select>`:type==='area'?`<textarea name="${k}" ${attrs}>${esc(v)}</textarea>`:`<input type="${type}" name="${k}" value="${esc(v)}" ${attrs}>`}</label>`
const grid = s => '<div class="grid">' + s + '</div>'
const bar = n => `<div class="track"><div style="width:${Math.min(100,n)}%"></div></div>`
const percent = (a, b) => b ? Math.round(100 * a / b) : 0
let timer

function notify(msg) {
  clearTimeout(timer);
  let t = modal.open ? $('#error') : $('#toast');
  t.textContent = msg;
  timer = setTimeout(() => t.textContent = '', 4700)
}

function popup(title, body, save, label = 'Save') {
  modal.innerHTML = row('<h2>' + esc(title) + '</h2>', ib(15, 'Close', 'close')) + '<form>' + body +
    '<div id="error" role="alert"></div>' + (save ? '<footer>' + btn('Cancel', 'close') +
      '<button class="primary">' + label + '</button></footer>' : '') + '</form>'
  modal.querySelector('form').onsubmit = e => {
    e.preventDefault();
    save?.(Object.fromEntries(new FormData(e.target)), e.target)
  }
  modal.showModal();
  modal.scrollTop = 0
}

function confirmAction(msg, fn) {
  popup('Please confirm', '<p>' + esc(msg) + '</p>', fn, 'Confirm')
}

function download(name, data) {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], {
    type: 'application/octet-stream'
  }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
const find = (id, d = db) => d.problems.find(p => p.id === id),
  allTopics = () => topics.concat(db.custom)
const actions = {
  close: () => modal.close()
}
