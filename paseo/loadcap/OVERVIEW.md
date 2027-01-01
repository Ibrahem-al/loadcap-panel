When several agents build and test at the same time, a computer can run out of memory or cores. loadcap is a separate, free program that lets heavy commands from all workspaces take turns. This plugin shows its queue in Paseo: which builds and tests run, which wait, and what they wait for.

An icon in the sidebar footer carries the number of waiting commands. Press it for the list. The same list is available as a "Build queue" panel in the Explorer sidebar or as a workspace tab. It shows the queue of the host the plugin runs on, also when you look from a phone or from another computer.

**Setup.** [loadcap](https://github.com/Ibrahem-al/loadcap#install) must be installed and running on the host (macOS or Linux). Only commands that start with `loadcap run --` take turns and appear in the list. loadcap can add that prefix for Claude Code and Codex with a hook that you switch on yourself ([notes for Paseo](https://github.com/Ibrahem-al/loadcap/blob/main/docs/works-with.md#paseo)). Without loadcap the plugin only shows a link to its instructions.

**What it reads and sends.** The plugin runs `loadcap status --json` on the host, every 15 seconds for the icon and every 3 seconds while a list is open. It takes the label, state, place in the queue and reason for waiting from the answer. A label is usually the command itself, so the list shows commands from all projects on the host. This goes to your connected Paseo apps and nowhere else. The plugin writes nothing.

**Limits.** It is read-only: starting, pausing and stopping commands stays in loadcap. Only owners of the host can read the queue; collaborators see an error message instead of the list.

The plugin and loadcap are made by the same author, with the help of AI.
