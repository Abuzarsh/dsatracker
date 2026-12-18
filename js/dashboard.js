// Derive activity from one solve date per problem, avoiding duplicate counts on edit.
function activity() {
  let solved = {},
    reviews = {},
    week = shift(-((new Date().getDay() + 6) % 7)),
    month = today().slice(0, 7)
  for (let p of db.problems) {
    if (p.solved) solved[p.solved] = (solved[p.solved] || 0) + 1
    for (let h of p.history) reviews[h.date] = (reviews[h.date] || 0) + 1
  }
  let dates = Object.keys(solved).sort(),
    run = 0,
    best = 0,
    last = '',
    weekly = 0,
    monthly = 0,
    days = 0
  for (let date of dates) {
    run = last && shift(1, last) === date ? run + 1 : 1
    best = Math.max(run, best);
    last = date
    if (date >= week) weekly += solved[date]
    if (date.startsWith(month)) {
      monthly += solved[date];
      days++
    }
  }
  return {
    solved,
    reviews,
    weekly,
    monthly,
    days,
    best,
    current: last >= shift(-1) ? run : 0,
    active: dates.length,
    total: dates.reduce((n, d) => n + solved[d], 0),
    done: solved[today()] || 0
  }
}

function stats(entries) {
  return '<div class="stats">' + entries.map(([label, n, i, c, info]) =>
    '<section><div class="flex"><i class="c' + c + '">' + icon(i) + '</i>' + label + '</div><strong>' + n +
    '</strong><small>' + info + '</small></section>').join('') + '</div>'
}

function heat(a) {
  let cells = '',
    total = 0
  for (let i = -364; i <= 0; i++) {
    let d = shift(i),
      n = a.solved[d] || 0,
      r = a.reviews[d] || 0
    total += n
    cells += '<div class="day d' + Math.min(4, n) + '" title="' + d + ' · ' + n + ' solved · ' + r +
      ' revisions"></div>'
  }
  return panel('Consistency', '<div class="scroll"><div class="heat" style="--offset:' + ((new Date(shift(-
    364) + 'T12:00').getDay() + 6) % 7 + 1) + '">' + cells + '</div></div>' + row(total +
    ' solved in the last 365 days', 'Less ' + [0, 1, 2, 3, 4].map(i => '<div class="day d' + i +
      '"></div>').join('') + ' More'), '<a href="#consistency">365 days</a>')
}

function consistency() {
  let a = activity(),
    sum = 0
  for (let i = -364; i <= 0; i++) sum += a.solved[shift(i)] || 0
  return stats([
    ['Current streak', a.current, 17, 1, 'days'],
    ['Longest streak', a.best, 4, 3, 'days'],
    ['Active days', a.active, 14, 0, 'all time'],
    ['Daily average', (sum / 365).toFixed(2), 5, 3, 'last 365 days']
  ]) + heat(a) + panel('Calendar progress', row('This week · Mon–Sun', a.weekly + ' solved') + row(
    'This month', a.monthly + ' solved') + row('Monthly consistency', percent(a.days, new Date()
  .getDate()) + '% of days so far') + bar(percent(a.days, new Date().getDate())))
}

function weeklyChart(a) {
  let dates = Array.from({
      length: 7
    }, (_, i) => shift(i - 6)),
    max = Math.max(4, ...dates.map(d => a.solved[d] || 0))
  return panel('Weekly activity', '<div class="chart">' + Array.from({
      length: 5
    }, (_, i) => '<div class="axis" style="top:' + 25 * i + '%">' + Math.ceil(max / 4) * (4 - i) +
    '</div>').join('') + '<div class="bars">' + dates.map(d => '<div title="' + d + ' · ' + (a.solved[
      d] || 0) + ' solved"><b style="height:' + 100 * (a.solved[d] || 0) / (Math.ceil(max / 4) * 4) +
    '%"></b><small>' + new Date(d + 'T12:00').toLocaleDateString('en', {
      weekday: 'short'
    }) + '</small></div>').join('') + '</div>', '<small>Last 7 days</small>')
}

function difficulty() {
  let n = db.problems.length,
    counts = levels.map(t => db.problems.filter(p => p.difficulty === t).length),
    x = percent(counts[0], n),
    y = percent(counts[0] + counts[1], n)
  return panel('Difficulty split', '<div class="split"><div class="ring" style="' + (n ? '' :
      'background:var(--surface);') + '--x:' + x + '%;--y:' + y + '%"><div><strong>' + n +
    '</strong><small>Problems</small></div></div><div class="grow">' + levels.map((t, i) => row(
      '<span class="c' + i + '">●</span> ' + t, counts[i])).join('') + '</div></div>')
}

function progress(t, n, target) {
  return row(esc(t), n + ' / ' + target) + bar(percent(n, target))
}

function dashboard() {
  let a = activity(),
    n = db.problems.length,
    scheduledList = scheduled(),
    due = scheduledList.filter(p => p.next <= today()).length
  let topicsUsed = allTopics().filter(t => db.problems.some(p => p.topic === t))
  return '<div class="hero"><div><div class="flex">' + icon(4) + ' TODAY’S GOAL</div><h2>' + a.done +
    ' <span>/ ' + db.daily + '</span> problems solved</h2>' + bar(percent(a.done, db.daily)) + '<small>' + (a
      .done >= db.daily ? 'Daily target reached!' : a.done ? 'Keep going, ' + (db.daily - a.done) +
      ' left today.' : 'Start with one problem today.') + '</small></div><div class="streak">' + icon(17) +
    ' ' + a.current + ' day streak<small>Best · ' + a.best + ' days</small></div></div>' +
    stats([
      ['Total problems', n, 2, 3, topicsUsed.length + ' active topics'],
      ['Solved', a.total, 10, 0, percent(a.total, n) + '% completion'],
      ['Unsolved', db.problems.filter(p => p.status === 'Unsolved').length, 11, 4, 'To practice'],
      ['Revision', scheduledList.length, 3, 1, due + ' due · ' + db.problems.filter(p => p.status ===
        'Revisiting').length + ' revisiting']
    ]) +
    '<div class="columns">' + weeklyChart(a) + difficulty() + '</div>' + grid(panel('Recent problems',
      problemList(db.problems.slice().reverse().sort((p, q) => q.added.localeCompare(p.added)).slice(0, 5),
        true), '<a href="#problems">View all →</a>') + panel('Revision queue', queue(scheduledList.slice(0,
      4)), '<a href="#revision">View all →</a>')) + heat(a) + panel('Topic progress', topicsUsed.map(t => {
      let l = db.problems.filter(p => p.topic === t);
      return progress(t, l.filter(p => p.solved).length, l.length)
    }).join('') || empty('Add problems to see topic progress.'), '<a href="#topics">All topics →</a>')
}

function goals() {
  let a = activity(),
    list = [
      ['Problems today', a.done, db.daily],
      ['Reviews today', a.reviews[today()] || 0, db.reviews],
      ['Problems this week', a.weekly, db.weekly], ...db.targets.map(g => [g.topic + ' · all time', db
        .problems.filter(p => p.solved && p.topic === g.topic).length, g.count
      ])
    ]
  let complete = list.filter(([, n, t]) => n >= t).length
  return panel(complete === list.length ? 'Every goal reached!' : complete + ' of ' + list.length +
    ' goals reached', list.map(([label, n, t]) => progress(label + (n >= t ? ' ✓ Completed' : ' · Pending'),
      n, t)).join('') + '<p>' + percent(a.weekly, db.weekly) + '% of this week’s target · ' + (a.weekly >=
      db.weekly ? 'Weekly goal reached!' : (db.weekly - a.weekly) + ' more to go.') + '</p>',
    '<a href="#settings">Edit goals →</a>') + weeklyChart(a)
}
