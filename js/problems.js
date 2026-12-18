let filters = {},
  cards = false
const problemLink = p => btn(esc(p.title), 'view', p.id, 'link')
const badge = p => '<span class="c' + levels.indexOf(p.difficulty) + '">' + p.difficulty + '</span>'

function problemList(list, compact = false) {
  if (!list.length) return empty(db.problems.length ? 'No matching problems' :
    'Add your first problem to get started.')
  return '<div class="' + (!compact && cards ? 'tiles' : '') + '">' + list.map(p =>
    `<article class="problem ${cards&&!compact?'card':''}">
 <div class="grow">${problemLink(p)}<small>${esc(p.topic)} · ${p.platform}</small></div>${badge(p)}
 <span class="status s${statuses.indexOf(p.status)}">${p.status}</span>
 ${compact?'':'<small>'+p.priority+' priority<br>'+p.added+'</small><div class="flex">'+ib(12,'Toggle bookmark','star',p.id,p.star?'marked':'')+btn('Edit','edit',p.id)+'</div>'}</article>`
    ).join('') + '</div>'
}

function results() {
  let list = db.problems.filter(p => Object.entries(filters).every(([k, v]) => !v || k === 'sort' || (k ===
    'search' ? norm(p.title).includes(norm(v)) : k === 'star' ? p.star : p[k] === v)))
  list.reverse().sort((a, b) => filters.sort === 'Difficulty' ? levels.indexOf(a.difficulty) - levels.indexOf(
    b.difficulty) : filters.sort === 'Priority' ? priorities.indexOf(b.priority) - priorities.indexOf(a
    .priority) : filters.sort === 'Oldest' ? a.added.localeCompare(b.added) : b.added.localeCompare(a
    .added))
  return problemList(list)
}

function problems() {
  if (!allTopics().includes(filters.topic)) delete filters.topic
  return '<section><div id="filters" class="flex">' + field('Search', 'search', filters.search, 'search',
      'placeholder="Problem name"') + Object.entries({
      topic: allTopics(),
      difficulty: levels,
      status: statuses,
      platform: platforms,
      sort: ['Newest', 'Oldest', 'Difficulty', 'Priority']
    }).map(([k, a]) => field(k, k, filters[k], k === 'sort' ? a : ['All', ...a])).join('') + btn('Bookmarks',
      'bookmarks', '', filters.star ? 'primary' : '') + btn('Reset', 'resetFilters') + btn(icon(cards ? 1 :
      0) + (cards ? 'Table' : 'Cards'), 'layout') + '</div><div id="results">' + results() +
    '</div></section>'
}
root.addEventListener('input', e => {
  if (e.target.closest('#filters')) {
    filters[e.target.name] = e.target.value === 'All' && e.target.tagName === 'SELECT' ? '' : e.target
      .value;
    $('#results').innerHTML = results()
  }
})

function edit(id) {
  let p = find(id) || {
    added: today(),
    topic: allTopics().includes(filters.topic) ? filters.topic : 'Arrays',
    priority: 'Medium',
    confidence: 'Medium',
    history: [],
    solutions: [],
    step: 0,
    id: uid()
  }
  let s = p.solutions[0] || {}
  popup(id ? 'Edit problem' : 'Add problem', field('Problem title', 'title', p.title, 'text',
      'required maxlength="180"') + field('Problem URL', 'url', p.url, 'url', 'placeholder="https://"') +
    grid(field('Platform', 'platform', p.platform, platforms) + field('Topic', 'topic', p.topic,
    allTopics()) + field('Difficulty', 'difficulty', p.difficulty, levels) + field('Status', 'status', p
      .status, statuses) + field('Priority', 'priority', p.priority, priorities) + field('Date added',
      'added', p.added, 'date', 'required max="' + today() + '"') + field('Date solved', 'solved', p
      .solved, 'date', 'max="' + today() + '"') + field('Next revision', 'next', p.next, 'date')) +
    '<small>Solved problems default to today. Leave the first revision blank to schedule it automatically.</small>' +
    field('Personal notes', 'notes', p.notes, 'area') +
    '<label class="flex"><input name="star" type="checkbox" ' + (p.star ? 'checked' : '') +
    '> Bookmark</label><details><summary>Primary approach & C++ solution</summary>' + solutionFields(s) +
    '</details>', (data, form) => {
      let sol = extractSolution(data, s)
      data.title = data.title.trim()
      if (!data.title) return notify('Enter a problem title.')
      if (data.url && !safeURL(data.url)) return notify('Use a valid HTTP or HTTPS address.')
      if (db.problems.some(q => q.id !== id && ((data.url && q.url === data.url) || (q.platform === data
          .platform && norm(q.title) === norm(data.title))))) return notify('This problem already exists.')
      data.star = !!data.star
      if (data.status === 'Unsolved') {
        data.solved = '';
        if (p.status !== 'Unsolved' && data.next === p.next) data.next = ''
      } else if (data.status === 'Solved' && !data.solved) data.solved = today()
      if (!data.next && (!id || p.status !== data.status) && data.status !== 'Unsolved') data.next = data
        .status === 'Revisiting' ? today() : shift(db.intervals[0], data.solved)
      let updated = {
        ...p,
        ...data,
        solutions: [...p.solutions]
      }
      if (s.id || Object.values(sol).slice(2).some(x => x.trim()) || sol.name !== 'Primary') updated
        .solutions[0] = sol
      commit(d => {
        if (id) Object.assign(find(id, d), updated);
        else d.problems.push(updated)
      }, 'Problem saved')
    }, 'Save problem')
}

function view(id) {
  let p = find(id)
  popup(p.title, '<p>' + esc(p.topic) + ' · ' + p.platform + ' · ' + badge(p) + ' · ' + p.status + ' · ' + p
    .priority + ' priority</p>' + (p.url ? '<a target="_blank" rel="noopener noreferrer" href="' + esc(p
      .url) + '">Open problem ↗</a>' : '') + '<p>Added ' + p.added + ' · Solved ' + (p.solved || '—') +
    '<br>Last revised ' + (p.history.at(-1)?.date || '—') + ' · Next ' + (p.next || '—') + ' · ' + p
    .confidence + ' confidence</p><div class="notes">' + esc(p.notes) + '</div><div class="flex">' + btn(
      'Edit', 'edit', id) + btn('Review', 'review', id) + btn('Schedule', 'schedule', id) + btn('Delete',
      'remove', id, 'danger') + '</div><h3>Revision history</h3>' + historyList(p) +
    '<h3>C++ solutions</h3>' + btn('+ Approach', 'solution', id) + p.solutions.map(s => solutionCard(s, id))
    .join(''))
}

function topicPage() {
  return '<div class="tiles">' + allTopics().map((t, i) => {
    let list = db.problems.filter(p => p.topic === t),
      n = list.filter(p => p.solved).length,
      r = percent(n, list.length)
    return '<section>' + row(icon(i % 2 ? 6 : 2), i >= topics.length ? btn('Rename', 'topic', i) + btn(
        'Delete', 'deleteTopic', i) : '') + btn(esc(t), 'openTopic', i, 'link') + row(n + ' solved · ' + (
        list.length - n) + ' pending', r + '%') + bar(r) + '<small>' + list.length +
      ' problems</small></section>'
  }).join('') + '</div>'
}
Object.assign(actions, {
  edit,
  view,
  layout() {
    cards = !cards;
    render()
  },
  bookmarks() {
    filters.star = !filters.star;
    render()
  },
  resetFilters() {
    filters = {};
    render()
  },
  star: id => commit(d => {
    let p = find(id, d);
    p.star = !p.star
  }),
  remove: id => confirmAction('Delete this problem, its solutions and revision history?', () => commit(
    d => d.problems = d.problems.filter(p => p.id !== id), 'Deleted')),
  openTopic(i) {
    filters = {
      topic: allTopics()[i]
    };
    location.hash = 'problems'
  },
  topic(i) {
    let old = allTopics()[i]
    popup(old ? 'Rename topic' : 'New topic', field('Topic', 'topic', old, 'text',
      'required maxlength="70"'), ({
      topic
    }) => {
      topic = topic.trim()
      if (!topic || norm(topic) === 'all' || allTopics().some(t => norm(t) === norm(topic)))
      return notify('Choose a unique topic name.')
      commit(d => {
        if (old) {
          d.custom[i - topics.length] = topic;
          for (let item of [...d.problems, ...d.targets])
            if (item.topic === old) item.topic = topic
        } else d.custom.push(topic);
        filters = {}
      })
    })
  },
  deleteTopic(i) {
    let t = allTopics()[i];
    if ([...db.problems, ...db.targets].some(p => p.topic === t)) return notify(
      'Move associated problems and remove topic goals first.')
    confirmAction('Delete ' + t + '?', () => commit(d => {
      d.custom.splice(i - topics.length, 1);
      filters = {}
    }))
  }
})
