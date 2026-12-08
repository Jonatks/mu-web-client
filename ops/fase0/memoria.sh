#!/bin/sh
# En la VM, solo lectura: quien usa la memoria y el swap, y cuanta presion hay ahora.
echo "== free"; free -m
echo "== swappiness: $(cat /proc/sys/vm/swappiness)  swaps:"; cat /proc/swaps
echo "== presion (PSI some avg10/60/300)"; for r in memory io cpu; do echo "$r: $(head -1 /proc/pressure/$r)"; done
echo "== vmstat 1x5 (si/so = swap)"; vmstat 1 5
echo "== procesos por RSS (KB)"; ps -eo pid,rss,vsz,pcpu,comm,args --sort=-rss | cut -c1-150 | head -22
echo "== swap por proceso (KB)"
for f in /proc/[0-9]*/smaps_rollup; do p=${f#/proc/}; p=${p%%/*}; s=$(sudo awk '/^Swap:/{print $2}' "$f" 2>/dev/null); [ -n "$s" ] && [ "$s" -gt 2000 ] && echo "$s $p $(cat /proc/$p/comm 2>/dev/null)"; done | sort -rn | head -12
echo "== contenedores"; sudo docker stats --no-stream --format '{{.Name}} cpu={{.CPUPerc}} mem={{.MemUsage}}'
echo "== servicios activos"; systemctl list-units --type=service --state=running --no-legend 2>/dev/null | awk '{print $1}' | head -40
echo "== disco: espera"; iostat -x 1 2 2>/dev/null | tail -8 || true
