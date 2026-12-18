const number = (label, k, n) => field(label, k, n, 'number', 'required min="1" max="9999"')

function settings() {
  return '<form id="preferences">' + panel('Profile & appearance', grid(field('Display name', 'name', db.name,
    'text', 'required maxlength="60"') + field('Theme', 'theme', db.theme, themes))) + panel(
    'Goals & revisions', grid(number('Daily problems', 'daily', db.daily) + number('Weekly problems',
      'weekly', db.weekly) + number('Daily reviews', 'reviews', db.reviews) + field(
      'Revision intervals in days, separated by commas', 'intervals', db.intervals.join(', '), 'text',
      'required')) +
    '<small>Intervals apply to newly scheduled reviews.</small><footer><button class="primary">Save settings</button></footer>'
    ) + '</form>' + panel('Topic goals · all time', db.targets.map((g, i) => row(esc(g.topic) + ' · ' + g
      .count, btn('Remove', 'dropTarget', i))).join('') || empty('Choose a topic to set a solve target.'),
    btn('Set target', 'target')) + panel('Manage data',
    '<p>Progress lives in this browser. Save a backup before switching devices.</p><div class="flex">' +
    btn('Export JSON', 'backup') + btn('Import JSON', 'restore') + btn('Export CSV', 'csv') + btn(
      'Reset all data', 'wipe', '', 'danger') + '</div>')
}
root.addEventListener('submit', e => {
  e.preventDefault()
  let values = Object.fromEntries(new FormData(e.target))
  let intervals = values.intervals.split(',').map(Number)
  commit(d => Object.assign(d, {
    ...values,
    intervals,
    daily: +values.daily,
    weekly: +values.weekly,
    reviews: +values.reviews
  }))
})
Object.assign(actions, {
  target() {
    popup('Topic goal', field('Topic', 'topic', '', allTopics()) + number('Total problems to solve',
      'count', 5), ({
      topic,
      count
    }) => commit(d => {
      d.targets = d.targets.filter(t => t.topic !== topic);
      d.targets.push({
        topic,
        count: +count
      })
    }))
  },
  dropTarget: i => confirmAction('Remove this goal?', () => commit(d => d.targets.splice(i, 1))),
  backup: () => download('LoopDSA-' + today() + '.json', broken ? raw : JSON.stringify(db, null, 2)),
  restore() {
    let input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json'
    input.onchange = async () => {
      try {
        let data = validate(JSON.parse(await input.files[0].text()))
        confirmAction('Replace all local data with this backup of ' + data.problems.length +
          ' problems?', () => commit(d => Object.assign(d, data), 'Imported', true))
      } catch {
        notify('Invalid backup. Your data is unchanged.')
      }
    }
    input.click()
  },
  wipe: () => confirmAction(
    'Erase all problems, goals, solutions and settings? Export first to keep a copy.', () => commit(
    d => {
      Object.keys(d).forEach(k => delete d[k]);
      Object.assign(d, fresh());
      filters = {}
    }, 'Tracker reset', true)),
  csv() {
    let keys =
      'id title url topic platform difficulty status priority added solved lastRevised next confidence notes star solutions history'
      .split(' ')

    function quote(v) {
      let s = typeof v === 'object' ? JSON.stringify(v) : String(v);
      return '"' + (/^\s*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'
    }
    download('problems.csv', '\ufeff' + [keys.join(','), ...db.problems.map(p => keys.map(k => quote(k ===
      'lastRevised' ? p.history.at(-1)?.date || '' : p[k])).join(','))].join('\r\n'))
  }
})
