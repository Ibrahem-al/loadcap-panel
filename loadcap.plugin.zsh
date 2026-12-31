# zsh: Ctrl-X, then Q puts `loadcap run --` in front of the command you have typed, or takes it away again.
# With an empty line it takes the last command. Another key: bindkey '^Xl' loadcap-queue
loadcap-queue() {
  emulate -L zsh -o extended_glob
  [[ -n $BUFFER ]] || BUFFER=${history[$((HISTCMD - 1))]}
  case $BUFFER in
    '') return ;;
    'loadcap run -- zsh -c '*) BUFFER=${(Q)BUFFER#'loadcap run -- zsh -c '} ;;
    'loadcap run -- '*) BUFFER=${BUFFER#'loadcap run -- '} ;;
    # "cd app && npm test", "CI=1 npm test": all of it belongs in the queue, which takes a shell
    *[$';&|\n']*|[[:alpha:]_][[:alnum:]_]#=*) BUFFER="loadcap run -- zsh -c ${(qq)BUFFER}" ;;
    *) BUFFER="loadcap run -- $BUFFER" ;;
  esac
  CURSOR=$#BUFFER
}
zle -N loadcap-queue
bindkey '^Xq' loadcap-queue
