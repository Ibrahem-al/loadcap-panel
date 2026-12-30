// Runs one read-only command for the panel: `loadcap status --json`. Nothing else, and nothing leaves this computer.
import { execFile } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'

// A desktop app can start with a shorter PATH than a terminal has.
const programs = ['loadcap', join(homedir(), '.local/bin/loadcap'), '/opt/homebrew/bin/loadcap', '/usr/local/bin/loadcap', '/home/linuxbrew/.linuxbrew/bin/loadcap']

function run(program) {
  return new Promise(resolve => {
    execFile(program, ['status', '--json'], { timeout: 8000, encoding: 'utf8' }, (error, stdout) =>
      resolve(error && error.code === 'ENOENT' ? null : stdout || ''))
  })
}

export async function queue() {
  for (const program of programs) {
    const out = await run(program)
    if (out === null) continue
    try {
      const { snapshot_status, counts, jobs } = JSON.parse(out)
      // Without a fresh answer there are no jobs: that must not look like an empty queue.
      if (snapshot_status === 'fresh' && jobs) return { state: 'ok', counts, jobs }
    } catch {}
    return { state: 'no-answer' }
  }
  return { state: 'not-installed' }
}

export default function activate(orca) {
  orca.panels.handle('queue', queue)
}
