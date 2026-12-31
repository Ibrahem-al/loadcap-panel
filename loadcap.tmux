#!/usr/bin/env bash
# tmux: puts the build queue where #{loadcap} stands in status-left or status-right, and opens it in a popup with prefix + Q.
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

for side in status-left status-right; do
  text=$(tmux show-option -gqv "$side")
  [[ $text == *'#{loadcap}'* ]] && tmux set-option -g "$side" "${text%%'#{loadcap}'*}#('$here/bin/queue-line')${text#*'#{loadcap}'}"
done

key=$(tmux show-option -gqv @loadcap-key)
tmux bind-key "${key:-Q}" display-popup -E -w 80% -h 60% "bash '$here/herdr/queue.sh'"
