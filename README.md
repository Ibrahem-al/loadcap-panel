# loadcap-panel

The queue of [loadcap](https://github.com/Ibrahem-al/loadcap) inside two apps that run several coding agents:

![Orca with three terminals. The panel on the right shows one test run at work and two commands waiting, with their place in the queue.](images/queue.png)

- **Orca:** a panel in the right sidebar. Open [its page](https://orca.dev/plugins/ibrahem-al/loadcap-panel) and choose "Open in Orca".
- **Herdr:** a popup. `herdr plugin install Ibrahem-al/loadcap-panel/herdr`, then open "Loadcap: show the build queue".

Both show which builds and tests run, which wait, and what they wait for. They only read `loadcap status`, change nothing
and send nothing anywhere.

You need loadcap itself (macOS and Linux, free): `brew install ibrahem-al/tap/loadcap && loadcap init` ([Linux](https://github.com/Ibrahem-al/loadcap#install)). Only commands
started with `loadcap run --` take turns and appear here. `loadcap agents install --claude --hooks` lets Claude Code do that by itself (`--codex` for Codex).

Orca asks before it loads the panel, because it runs a small program on your computer: [src/worker.mjs](src/worker.mjs), 32 lines, which calls
`loadcap status --json`. Tried in Orca 1.4.328 on Ubuntu 24.04 and in Herdr 0.9.5 on macOS.

Free under Apache-2.0, without a warranty. Not made by Orca or Herdr. Made with the help of AI.
[Problems and ideas](https://github.com/Ibrahem-al/loadcap-panel/issues)
