const scheduled = () => db.problems.filter(p => p.next).sort((a, b) => a.next.localeCompare(b.next))
const historyList = p => p.history.slice().reverse().map(h => '<p class="notes">' + h.date + ' ' + h.time +
    ' · ' + h.confidence + ' confidence\n' + esc(h.note) + '</p>').join('') ||
  '<small>No revisions yet</small>'

function queue(list) {
  return list.map(p => row(problemLink(p) + '<small>' + p.next + ' · ' + p.confidence + ' confidence</small>',
    btn('Schedule', 'schedule', p.id) + btn('Review', 'review', p.id, 'accent'))).join('') || empty(
    'No revisions scheduled here')
}

function revision() {
  let all = scheduled()
  return panel('Overdue', queue(all.filter(p => p.next < today()))) + panel('Due today', queue(all.filter(p =>
    p.next === today()))) + panel('Upcoming', queue(all.filter(p => p.next > today()))) + panel(
    'Completed revisions', db.problems.filter(p => p.history.length).map(p => '<details><summary>' + esc(p
      .title) + ' (' + p.history.length + ')</summary>' + historyList(p) + btn('View problem', 'view', p
      .id) + '</details>').join('') || empty('Your review history will appear here.'))
}
Object.assign(actions, {
  review(id) {
    let p = find(id)
    popup('Review · ' + p.title, field('Confidence', 'confidence', p.confidence, priorities) + field(
      'Revision notes', 'note', '', 'area') + '<small>Next revision after review · ' + (db.intervals[p
      .step + 1] ? shift(db.intervals[p.step + 1]) : 'Schedule complete') + '</small>' + historyList(
      p), data => commit(d => {
      let q = find(id, d);
      q.confidence = data.confidence;
      q.history.push({
        ...data,
        id: uid(),
        date: today(),
        time: new Date().toTimeString().slice(0, 8)
      })
      q.step++;
      q.next = d.intervals[q.step] ? shift(d.intervals[q.step]) : ''
      if (!q.next && q.solved) q.status = 'Solved'
    }, 'Revision recorded'), 'Mark revised')
  },
  schedule(id) {
    let p = find(id)
    popup('Revision schedule', field('Next review (clear to pause)', 'next', p.next, 'date') + field(
      'Confidence', 'confidence', p.confidence, priorities) + btn('Restart intervals from today',
      'restart', id), data => commit(d => Object.assign(find(id, d), data)))
  },
  restart: id => confirmAction('Restart the schedule and keep history?', () => commit(d => Object.assign(
    find(id, d), {
      step: 0,
      next: shift(d.intervals[0])
    })))
})
