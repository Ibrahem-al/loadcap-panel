# loadcap-panel

The queue of [loadcap](https://github.com/Ibrahem-al/loadcap) where you already look: in Orca, Herdr and Paseo, which run several coding agents, and in
[tmux](#tmux), [WezTerm](#wezterm) and [Neovim](#neovim). For [zsh](#zsh) there is a key that puts the command you typed in the queue.

![Orca with three terminals. The panel on the right shows one test run at work and two commands waiting, with their place in the queue.](images/queue.png)

- **Orca:** a panel in the right sidebar. Open [its page](https://orca.dev/plugins/ibrahem-al/loadcap-panel) and choose "Open in Orca".
- **Herdr:** a popup. `herdr plugin install Ibrahem-al/loadcap-panel/herdr`, then open "Loadcap: show the build queue".
- **Paseo:** an icon with the number of waiting commands, and a panel. [Its page](https://paseo.sh/plugins/ibrahem-al/loadcap), or `paseo plugin add github:Ibrahem-al/loadcap-panel:paseo/loadcap` ([picture](paseo/loadcap/assets/queue.png)).

All three show which builds and tests run, which wait, and what they wait for. Like the parts for tmux, WezTerm and Neovim they only read
`loadcap status`, change nothing and send nothing anywhere.

You need loadcap itself (macOS and Linux, free): `brew install ibrahem-al/tap/loadcap && loadcap init` ([Linux](https://github.com/Ibrahem-al/loadcap#install)). Only commands
started with `loadcap run --` take turns and appear here. `loadcap agents install --claude --hooks` lets Claude Code do that by itself (`--codex` for Codex).

Orca asks before it loads the panel, because it runs a small program on your computer: [src/worker.mjs](src/worker.mjs), 32 lines, which calls
`loadcap status --json`. Tried in Orca 1.4.328 on Ubuntu 24.04, in Herdr 0.9.5 on macOS, and in the browser app of Paseo on macOS (0.22.2 and 0.23.2;
0.23.3 with loadcap 0.8.0).

Paseo asks too: the plugin runs the same command on the computer where Paseo's daemon runs ([server/queue.ts](paseo/loadcap/server/queue.ts), 44 lines), and
your connected Paseo apps show the answer. [What it reads and sends](paseo/loadcap/OVERVIEW.md).

## tmux

`loadcap: 2 running, 1 waiting` in the status line, and nothing while the queue is empty. Prefix, then `Q` opens the whole queue in a popup.
With [TPM](https://github.com/tmux-plugins/tpm), in `~/.tmux.conf`:

```tmux
set -g @plugin 'Ibrahem-al/loadcap-panel'
set -g status-right-length 80
set -g status-right '#{loadcap}  %H:%M'   # your own status-right, with #{loadcap} where the text should stand
# set -g @loadcap-key 'L'                 # another key than Q
```

Press prefix, then `I` to install. The popup needs tmux 3.2 or newer. tmux looks again after each `status-interval` (15 seconds unless you changed it).

## zsh

Type a command, press Ctrl-X and then `q`: `npm test` becomes `loadcap run -- npm test`. Press it again to take that away. On an empty line it
takes the last command. `cd app && npm test` becomes `loadcap run -- zsh -c 'cd app && npm test'`, so that all of it waits for its turn. Aliases don't work
behind `loadcap run --`.

| With | Add |
|---|---|
| zgenom | `zgenom load Ibrahem-al/loadcap-panel` |
| antidote | `Ibrahem-al/loadcap-panel` in `~/.zsh_plugins.txt` |
| Oh My Zsh | `git clone https://github.com/Ibrahem-al/loadcap-panel ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/loadcap`, then `loadcap` in `plugins=(...)` |
| no manager | `source /path/to/loadcap-panel/loadcap.plugin.zsh` in `~/.zshrc` |

Another key: `bindkey '^Xl' loadcap-queue`, after the plugin.

## WezTerm

The same short text at the right of the tab bar, in `~/.wezterm.lua`:

```lua
local queue = wezterm.plugin.require 'https://github.com/Ibrahem-al/loadcap-panel'
queue.apply_to_config(config)
```

If you already show something there, leave out the second line and put `queue.text()` into your own `update-status` event.

## Neovim

A text for the status line, for Neovim 0.10 or newer. With lazy.nvim:

```lua
{ "Ibrahem-al/loadcap-panel", lazy = true }
```

Then, without a status line plugin:

```lua
vim.o.statusline = "%f %m%=%{v:lua.require'loadcap'.line()} %l:%c "
```

With lualine: `lualine_x = { function() return require("loadcap").line() end }`.

## What was tried

With loadcap 0.5.1 on macOS: tmux 3.8, zsh 5.9, Neovim 0.13.0 and WezTerm 20240203. In WezTerm the text was read from its configuration by a
server without a window; nobody has looked at it in the tab bar yet. With loadcap 0.8.0 on macOS: only the text for tmux
and the program behind Orca's panel, each called on its own. Not tried: the plugin managers named here, lualine, and Linux for these four.

## License

Free under Apache-2.0, without a warranty. Not made by Orca, Herdr, Paseo or the other programs named here. Made with the help of AI.
[Problems and ideas](https://github.com/Ibrahem-al/loadcap-panel/issues)
