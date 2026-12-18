const topics =
  'C++ Fundamentals|Time and Space Complexity|Arrays|Strings|Subarrays|Subsequences|Sorting|Searching|Binary Search|Recursion|Backtracking|Hashing|Two Pointers|Sliding Window|Linked Lists|Stacks|Queues|Trees|Binary Search Trees|Heaps|Graphs|Greedy Algorithms|Dynamic Programming|Tries|Bit Manipulation'
  .split('|')
const levels = ['Easy', 'Medium', 'Hard'],
  statuses = ['Unsolved', 'Solved', 'Revisiting'],
  priorities = ['Low', 'Medium', 'High'],
  platforms = ['LeetCode', 'GeeksforGeeks', 'Codeforces', 'HackerRank', 'Custom'],
  themes = ['Dark', 'Light', 'System']
const key = 'loopDSA.v1',
  fresh = () => ({
    version: 1,
    name: 'Coder',
    theme: 'Dark',
    daily: 3,
    weekly: 15,
    reviews: 2,
    intervals: [1, 3, 7, 15, 30],
    custom: [],
    targets: [],
    problems: []
  })
const local = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(
  2, '0')].join('-')
const today = () => local(new Date())

function shift(n, date = today()) {
  let d = new Date(date + 'T12:00');
  d.setDate(d.getDate() + n);
  return local(d)
}
const validDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && shift(0, s) === s
const uid = () => crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2)

function safeURL(s) {
  try {
    return /^https?:\/\//i.test(s) && !!new URL(s).hostname
  } catch {
    return false
  }
}
const norm = s => s.trim().toLowerCase()

function validate(d) {
  if (JSON.stringify(d).includes('"__proto__":')) throw Error('Unsupported record')
  const ids = new Set(),
    names = new Set(),
    all = topics.concat(d.custom)

  function check(b) {
    if (!b) throw Error('Invalid data. Check fields, dates and duplicates.')
  }

  function strings(o, fields) {
    check(fields.split(' ').every(k => typeof o[k] === 'string'))
  }

  function unique(o) {
    check(typeof o.id === 'string' && /^[\w-]+$/.test(o.id) && !ids.has(o.id));
    ids.add(o.id)
  }
  const positive = n => Number.isInteger(n) && n > 0 && n <= 9999
  check(d.version === 1 && d.name.trim() && themes.includes(d.theme) && Array.isArray(d.custom) && Array
    .isArray(d.targets) && Array.isArray(d.problems) && Array.isArray(d.intervals) && d.intervals.length &&
    [d.daily, d.weekly, d.reviews, ...d.intervals].every(positive))
  check(all.every(t => t.trim()) && new Set(all.map(norm)).size === all.length)
  check(d.targets.every(g => all.includes(g.topic) && positive(g.count)) && new Set(d.targets.map(g => g
    .topic)).size === d.targets.length)
  for (let p of d.problems) {
    unique(p);
    strings(p, 'title url added solved next notes confidence')
    let k = p.platform + '|' + norm(p.title)
    check(p.title.trim() && !names.has(k) && (!p.url || safeURL(p.url) && !names.has(p.url)))
    names.add(k);
    if (p.url) names.add(p.url)
    check(platforms.includes(p.platform) && levels.includes(p.difficulty) && statuses.includes(p.status) &&
      priorities.includes(p.priority) && all.includes(p.topic) && priorities.includes(p.confidence) &&
      typeof p.star === 'boolean')
    check(validDate(p.added) && p.added <= today() && (p.solved ? validDate(p.solved) && p.solved <= today() :
      true) && (!p.next || validDate(p.next)) && (p.status !== 'Solved' || p.solved) && (p.status !==
      'Unsolved' || !p.solved))
    check(Array.isArray(p.history) && Array.isArray(p.solutions) && Number.isInteger(p.step) && p.step >= 0 &&
      p.step <= p.history.length)
    for (let h of p.history) {
      unique(h);
      strings(h, 'note time');
      check(validDate(h.date) && h.date <= today() && /^\d\d:\d\d:\d\d$/.test(h.time) && priorities.includes(h
        .confidence))
    }
    for (let s of p.solutions) {
      unique(s);
      strings(s, 'name code time space dry notes approach');
      check(s.name.trim())
    }
  }
  return d
}
let db = fresh(),
  raw = null,
  broken = false
try {
  raw = localStorage.getItem(key);
  if (raw !== null) db = validate(JSON.parse(raw))
} catch {
  broken = true
}
// Commit only after validation and a successful write. Protect other tabs.
function commit(change, message = 'Saved', replace = false) {
  try {
    if (broken && !replace) throw Error('Recover or reset damaged storage in Settings first.')
    if (localStorage.getItem(key) !== raw) throw Error('Data changed in another tab. Reload before saving.')
    let draft = JSON.parse(JSON.stringify(db))
    change(draft)
    let data = JSON.stringify(validate(draft))
    localStorage.setItem(key, data)
    raw = data;
    db = draft;
    broken = false;
    modal.close();
    render();
    notify(message)
  } catch (e) {
    notify(e.name === 'QuotaExceededError' ? 'Storage full. Export a backup and free space.' : e.message)
  }
}
