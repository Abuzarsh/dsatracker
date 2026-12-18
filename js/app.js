const pages = {
  dashboard,
  problems,
  topics: topicPage,
  revision,
  goals,
  consistency,
  solutions,
  settings
}
const labels = ['Dashboard', 'All Problems', 'DSA Topics', 'Revision', 'Daily Goals', 'Consistency',
  'C++ Solutions', 'Settings'
]
const system = matchMedia('(prefers-color-scheme: light)')
const mobile = matchMedia('(max-width: 820px)')

function render() {
  let route = location.hash.slice(1)
  if (!Object.hasOwn(pages, route)) route = 'dashboard'
  if (route !== 'problems') filters = {}
  let title = labels[Object.keys(pages).indexOf(route)]
  document.title = title + ' · LoopDSA'
  document.body.classList.toggle('light', db.theme === 'Light' || db.theme === 'System' && system.matches)
  let due = scheduled().filter(p => p.next <= today()).length
  sidebar.innerHTML = '<div class="brand"><i>' + icon(2) + '</i><b>Loop<span>DSA</span></b></div><nav>' +
    Object.keys(pages).map((key, i) => (i === 0 ? '<small>WORKSPACE</small>' : i === 4 ?
        '<small>PRACTICE</small>' : '') + '<a aria-label="' + labels[i] + '" title="' + labels[i] +
      '" href="#' + key + '" class="' + (key === route ? 'active' : '') + '">' + icon(i) + '<span>' + labels[
        i] + '</span>' + (i === 3 && due ? '<em>' + due + '</em>' : '') + '</a>').join('') +
    '</nav><div class="local"><span>●</span> Local storage</div>'
  topbar.innerHTML = '<div class="flex">' + ib(9, 'Toggle navigation', 'menu') +
    '<span class="crumb">Workspace　/</span> ' + title + '</div><div class="flex"><span class="date">' + icon(
      14) + new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }) + '</span>' + ib(document.body.classList.contains('light') ? 13 : 18, 'Switch theme', 'theme') +
    '<a class="avatar" href="#settings" title="' + esc(db.name) + '">' + esc(Array.from(db.name.trim())[0]
      .toUpperCase()) + '</a></div>'
  let button = route === 'topics' ? btn(icon(8) + ' New topic', 'topic', '', 'primary') : ['dashboard',
    'problems', 'solutions'
  ].includes(route) ? btn(icon(8) + ' Add problem', 'edit', '', 'primary') : ''
  snippets = [];
  root.innerHTML = (broken ?
    '<p class="danger">Unable to load local data. Export the original in Settings before resetting or importing.</p>' :
    '') + row('<h1>' + title + '</h1>', button) + pages[route]()
}

function closeMenu() {
  document.body.classList.remove('open')
}
actions.menu = () => document.body.classList.toggle(mobile.matches ? 'open' : 'collapsed')
actions.theme = () => commit(d => d.theme = document.body.classList.contains('light') ? 'Dark' : 'Light',
  'Theme updated')
document.addEventListener('click', e => {
  let button = e.target.closest('[data-act]')
  if (button) actions[button.dataset.act](button.dataset.id)
  if (e.target.closest('nav a,#shade')) closeMenu()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu()
})
window.onhashchange = () => {
  modal.close();
  render();
  window.scrollTo(0, 0)
}
system.onchange = render
let dateRendered = today()
setInterval(() => {
  if (today() !== dateRendered && !modal.open) {
    dateRendered = today();
    render()
  }
}, 30000)
render()
