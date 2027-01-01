#!/usr/bin/env bash
# Shows `loadcap status` every two seconds. Any key closes it.
PATH="$PATH:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/home/linuxbrew/.linuxbrew/bin"
while :; do
  if command -v loadcap >/dev/null; then text=$(loadcap status 2>&1)
  else text='loadcap was not found. How to install it: https://github.com/Ibrahem-al/loadcap#install'; fi
  printf '\033[H\033[2J%s\n\nAny key closes this.' "$text"
  read -rsn1 -t2 && exit 0
done
