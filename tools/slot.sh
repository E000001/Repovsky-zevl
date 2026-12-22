#!/bin/bash
# Pustí příkaz, až bude volné jedno ze 4 míst sdílených všemi kopiemi hry (stroj má 4 jádra).
D=/tmp/claude-0/s/461771422872/scratchpad/sloty; mkdir -p $D
while :; do for i in 1 2 3 4; do exec 9>$D/$i; if flock -n 9; then "$@"; exit $?; fi; done; sleep 1; done
