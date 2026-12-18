function solutionFields(s) {
  return field('Approach name', 'method', s.name, 'text', 'placeholder="Brute force, Optimized…"') + field(
      'Solution approach', 'approach', s.approach, 'area') +
    '<label>C++ code</label><div class="editor"><pre id="lines"></pre><textarea aria-label="C++ code" wrap="off" spellcheck="false" name="code">' +
    esc(s.code) + '</textarea></div>' + grid(field('Time complexity', 'time', s.time) + field(
      'Space complexity', 'space', s.space)) + field('Dry run', 'dry', s.dry, 'area') + field(
      'Learning notes', 'learning', s.notes, 'area')
}

function extractSolution(data, s) {
  let sol = {
    id: s.id || uid(),
    name: data.method.trim() || 'Primary',
    notes: data.learning
  }
  delete data.method;
  delete data.learning
  for (let k of ['approach', 'code', 'time', 'space', 'dry']) {
    sol[k] = data[k];
    delete data[k]
  }
  return sol
}

function numberLines() {
  let code = $('[name=code]')
  if (!code) return
  let lines = $('#lines')
  code.oninput = () => lines.textContent = code.value.split('\n').map((_, i) => i + 1).join('\n')
  code.onscroll = () => lines.scrollTop = code.scrollTop
  code.oninput()
}
new MutationObserver(numberLines).observe(modal, {
  childList: true
})

function highlight(code) {
  return code.split('\n').map((line, i) => '<span class="num">' + (i + 1) + '</span>' + esc(line).replace(
      /\/\/.*|&quot;.*?&quot;|#include|\b(?:auto|int|void|vector|double|string|bool|if|else|return|using|namespace|for|while|const|class|public|long|char|struct|break|true|false|unsigned|\d+)\b/g,
      t => '<span class="c' + (t.startsWith('/') ? 0 : t.startsWith('&') ? 1 : 3) + '">' + t + '</span>'))
    .join('\n')
}
let snippets = []

function solutionCard(s, pid) {
  let index = snippets.indexOf(s);
  if (index < 0) index = snippets.push(s) - 1
  return '<details><summary>' + esc(s.name) + ' · ' + esc(s.time || 'C++') + '</summary><div class="notes">' +
    esc(s.approach) + '\nTime ' + esc(s.time || '—') + ' · Space ' + esc(s.space || '—') + '</div><pre>' +
    highlight(s.code) + '</pre><div class="flex">' + btn('Copy', 'copy', index) + btn('Download .cpp', 'cpp',
      index) + (pid ? btn('Edit', 'solution', pid + '~' + s.id) + btn('Delete', 'dropSolution', pid + '~' + s
      .id, 'danger') : '') + '</div><p class="notes">' + esc([s.dry, s.notes].filter(Boolean).join('\n')) +
    '</p></details>'
}

function solutions() {
  snippets = []
  return panel('My solutions', db.problems.map(p => row(problemLink(p), btn('+ Approach', 'solution', p.id)) +
    p.solutions.map(s => solutionCard(s, p.id)).join('')).join('') || empty(
    'Add a problem to save your own C++ approaches.')) + panel('Example programs', Object.entries(examples)
    .map(([name, code]) => solutionCard({
      name,
      code
    })).join(''))
}
Object.assign(actions, {
  solution(key) {
    let [id, sid] = key.split('~'), p = find(id), s = p.solutions.find(o => o.id === sid) || {}
    popup(p.title, solutionFields(s), data => {
      let sol = extractSolution(data, s)
      if (!sol.code.trim() && !sol.approach.trim()) return notify('Enter code or an approach.')
      commit(d => {
        let a = find(id, d).solutions;
        if (sid) a[a.findIndex(o => o.id === sid)] = sol;
        else a.push(sol)
      })
    })
  },
  dropSolution(key) {
    let [id, sid] = key.split('~');
    confirmAction('Delete this approach?', () => commit(d => {
      let p = find(id, d);
      p.solutions = p.solutions.filter(s => s.id !== sid)
    }))
  },
  cpp(i) {
    let s = snippets[i];
    download(s.name.replace(/[^a-z0-9_-]/gi, '_') + '.cpp', s.code)
  },
  async copy(i) {
    let code = snippets[i].code
    try {
      await navigator.clipboard.writeText(code);
      notify('Copied')
    } catch {
      popup('Select and copy code', field('C++', 'manual', code, 'area'));
      $('[name=manual]').select()
    }
  }
})
