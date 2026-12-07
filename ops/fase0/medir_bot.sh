#!/bin/sh
# En la VM: mide los tiempos de respuesta del servidor con la cuenta temporal zbotmed y el cliente de red del juego.
# La clave se genera aqui, no se imprime ni sale de la VM. Uso: sh medir_bot.sh <sha> [borrar]
set -eu
SHA=${1:?sha}
DB="sudo docker exec -i database psql -U postgres -d openmu -v ON_ERROR_STOP=1"
if [ "${2:-}" = "borrar" ]; then
  echo "delete from data.\"Account\" where \"LoginName\"='zbotmed';" | $DB
  echo "cuenta zbotmed borrada"
  exit 0
fi
PW=$(openssl rand -hex 4)
HASH=$(sudo docker run --rm -e PW="$PW" oven/bun:1 bun -e 'console.log(await Bun.password.hash(process.env.PW,{algorithm:"bcrypt",cost:10}))')
sudo docker run --rm -e PW="$PW" -e H="$HASH" oven/bun:1 bun -e 'console.log("hash verificado:", await Bun.password.verify(process.env.PW, process.env.H))'
$DB -v h="$HASH" <<'SQL'
update data."Account" set "PasswordHash"=:'h' where "LoginName"='zbotmed';
SQL
D=$(mktemp -d)
curl -fsSL "https://codeload.github.com/Jonatks/mu-web-client/tar.gz/$SHA" | tar xz -C "$D" --strip-components=1
PORT=${PUERTO:-45901}
# La instalacion de paquetes va antes y aparte: no debe pesar en lo que se mide.
sudo docker run --rm -v "$D":/app -w /app oven/bun:1 sh -c "bun install --cwd install >/dev/null 2>&1; bun install >/dev/null 2>&1"
sleep 5
echo "== memoria y disco antes (PSI: some avg10/60/300 en %, vmstat: si/so = swap)"
for r in memory io cpu; do echo "$r: $(head -1 /proc/pressure/$r)"; done
vmstat 1 3
sudo docker stats --no-stream --format '{{.Name}} cpu={{.CPUPerc}} mem={{.MemUsage}}'
echo "== bot"
sudo docker run --rm --network host -e MU_BOT_PASS="$PW" -e MU_BOT_WARP="${WARP:-2}" -v "$D":/app -w /app oven/bun:1 \
  bun install/cli/medir.ts "ws://127.0.0.1:8090/?host=127.0.0.1&port=$PORT" zbotmed
echo "== despues"
for r in memory io cpu; do echo "$r: $(head -1 /proc/pressure/$r)"; done
vmstat 1 3
sudo rm -rf "$D"
