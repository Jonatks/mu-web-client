#!/bin/sh
# En la VM: fija DB_MAX_POOL (conexiones por grupo de Npgsql) en el compose de openmu, guarda copia y recrea openmu.
# Uso: sh pool_openmu.sh <numero 4..20>     Volver: sh pool_openmu.sh quitar   (vuelve al 6 del codigo)
set -eu
N=${1:?numero o quitar}
C=/opt/openmu/docker-compose.yml
sudo cp "$C" "$C.$(date +%Y%m%d-%H%M%S).bak"
sudo sed -i '/^ *DB_MAX_POOL:/d' "$C"
if [ "$N" != "quitar" ]; then
  case "$N" in ''|*[!0-9]*) echo "numero invalido"; exit 1;; esac
  [ "$N" -ge 4 ] && [ "$N" -le 20 ] || { echo "entre 4 y 20"; exit 1; }
  sudo sed -i "s/^\( *\)DOTNET_GCConserveMemory:\(.*\)$/\1DOTNET_GCConserveMemory:\2\n\1DB_MAX_POOL: \"$N\"/" "$C"
  grep -q "DB_MAX_POOL: \"$N\"" "$C" || { echo "no se pudo cambiar el compose"; exit 1; }
fi
F=$(sudo docker inspect openmu --format '{{index .Config.Labels "com.docker.compose.project.config_files"}}' | tr ',' '\n' | sed 's/^/-f /' | tr '\n' ' ')
(cd /opt/openmu && sudo docker compose $F up -d --no-deps --force-recreate openmu)
sudo docker exec openmu printenv DB_MAX_POOL || echo "DB_MAX_POOL sin fijar (6 del codigo)"
sudo docker exec database psql -U postgres -tAc "show max_connections"
echo "listo"
