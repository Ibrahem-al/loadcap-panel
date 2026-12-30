const root = document.getElementById('root')
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text, className: cls ?? '' })
let shown = ''

function link(text, url) {
  const button = el('button', text)
  button.onclick = () => window.orca.shell?.openExternal(url)
  return button
}

function view(q) {
  if (q.state === 'not-installed')
    return [el('p', 'This panel shows the queue of loadcap, which was not found on this computer.'), link('How to install loadcap', 'https://github.com/Ibrahem-al/loadcap#install')]
  if (q.state !== 'ok') return [el('p', 'loadcap gives no answer. Start it in a terminal:'), el('code', 'loadcap start')]
  if (!q.jobs.length) return [el('p', 'Nothing is running or waiting.'), el('p', 'Commands appear here when they start with:', 'quiet'), el('code', 'loadcap run -- npm test')]
  const others = Object.entries(q.counts).filter(([state, n]) => n && state !== 'running' && state !== 'queued').map(([state, n]) => `, ${n} ${state}`).join('')
  const list = el('ul', '')
  const place = job => (job.state === 'queued' ? 1000 + (job.position ?? 999) : 0)
  for (const job of [...q.jobs].sort((a, b) => place(a) - place(b))) {
    const item = el('li', '')
    item.append(el('div', job.label || 'without a name'), el('small', job.state === 'queued' ? `${job.position ? `number ${job.position} in the queue` : 'waiting'}${job.reason ? `, ${job.reason}` : ''}` : job.state))
    list.append(item)
  }
  return [el('strong', `${q.counts.running} running, ${q.counts.queued} waiting${others}`), list]
}

async function refresh() {
  let q
  try { q = await window.orca.plugin.request('queue', {}, { timeoutMs: 20000 }) } catch { q = { state: 'no-answer' } }
  const now = JSON.stringify(q)
  if (now !== shown) root.replaceChildren(...view(q))
  shown = now
  setTimeout(refresh, 3000)
}
refresh()
