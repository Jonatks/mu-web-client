#!/bin/sh
# En la VM: vm.swappiness persistente. Uso: sh swappiness.sh <0..100>    Volver al de fabrica: sh swappiness.sh volver
set -eu
F=/etc/sysctl.d/99-mu-swappiness.conf
echo "antes: $(cat /proc/sys/vm/swappiness)"
if [ "${1:?valor o volver}" = "volver" ]; then
  sudo rm -f "$F"; sudo sysctl -w vm.swappiness=60 >/dev/null
else
  case "$1" in ''|*[!0-9]*) echo "numero invalido"; exit 1;; esac
  [ "$1" -le 100 ] || { echo "entre 0 y 100"; exit 1; }
  echo "vm.swappiness=$1" | sudo tee "$F" >/dev/null; sudo sysctl -w vm.swappiness="$1" >/dev/null
fi
echo "ahora: $(cat /proc/sys/vm/swappiness)"
for r in memory io; do echo "$r: $(head -1 /proc/pressure/$r)"; done
free -m
