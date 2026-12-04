#!/bin/sh
# En la VM: cambia max_connections de la base en el compose, guarda copia, recrea database y reinicia openmu.
# Uso: sh postgres_conexiones.sh <numero 20..200>     Volver: sh postgres_conexiones.sh 40
set -eu
N=${1:?numero de conexiones}
case "$N" in ''|*[!0-9]*) echo "numero invalido"; exit 1;; esac
[ "$N" -ge 20 ] && [ "$N" -le 200 ] || { echo "entre 20 y 200"; exit 1; }
C=/opt/openmu/docker-compose.yml
sudo cp "$C" "$C.$(date +%Y%m%d-%H%M%S).bak"
sudo sed -i "s/max_connections=[0-9]*/max_connections=$N/" "$C"
grep -q "max_connections=$N" "$C" || { echo "no se pudo cambiar el compose"; exit 1; }
F=$(sudo docker inspect database --format '{{index .Config.Labels "com.docker.compose.project.config_files"}}' | tr ',' '\n' | sed 's/^/-f /' | tr '\n' ' ')
(cd /opt/openmu && sudo docker compose $F up -d --no-deps --force-recreate database)
for i in $(seq 1 30); do sudo docker exec database pg_isready -U postgres >/dev/null 2>&1 && break; sleep 2; done
sudo docker exec database psql -U postgres -tAc "show max_connections"
sudo docker restart openmu >/dev/null
echo "listo: max_connections=$N, openmu reiniciado"
