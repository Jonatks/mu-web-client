#!/bin/sh
# En la VM: el servidor Rust como mundo aparte. No toca OpenMU, su base ni el proxy: escucha solo en 127.0.0.1
# (connect 44415, juego 55911, websocket 8191) y guarda en su propia SQLite en /opt/mu-rs/data.
# El binario y los datos vienen de la rama mu-rs-dist de mu-assets (compilados fuera: la VM no compila Rust).
# Al subir copia de OpenMU solo login y hash de cada cuenta (misma clave) y publica wss://rs.<host> en Caddy.
# Uso: sh mundo_rust.sh subir | medir <sha de mu-web-client> | memoria | restaurar <dia> | quitar
set -eu
HOST=155-181-133-84.sslip.io
CADDY=/opt/caddy/Caddyfile
DIR=/opt/mu-rs
NAME=mu-rs
PORTS="44415 55911 8191"
IMG=ubuntu:24.04

memoria() {
  echo "== memoria de la VM"; free -m
  for r in memory io cpu; do echo "$r: $(head -1 /proc/pressure/$r)"; done
  echo "== contenedores"; sudo docker stats --no-stream --format '{{.Name}} cpu={{.CPUPerc}} mem={{.MemUsage}}'
  P=$(sudo docker inspect -f '{{.State.Pid}}' $NAME 2>/dev/null || echo 0)
  if [ "$P" != 0 ]; then
    echo "== proceso mu-host (KB)"; sudo grep -E 'VmRSS|VmHWM|VmSwap|Threads' /proc/$P/status
  fi
  echo "== copias de la base"; sudo ls -l $DIR/data/copias 2>/dev/null || echo ninguna
  O=$(pgrep -f MUnique.OpenMU.Startup | head -1 || true)
  if [ -n "$O" ]; then
    echo "== proceso OpenMU, para comparar (KB)"; sudo grep -E 'VmRSS|VmHWM|VmSwap|Threads' /proc/$O/status
  fi
}

# El Caddyfile esta montado como archivo: se reescribe con tee (mismo inodo) para que el contenedor lo vea.
caddy_sin_ruta() {
  sudo sed '/^# mu-rs inicio/,/^# mu-rs fin/d' $CADDY > /tmp/Caddyfile.mu-rs
  sudo tee $CADDY < /tmp/Caddyfile.mu-rs >/dev/null
}

publicar() {
  sudo cp $CADDY "$CADDY.bak-mu-rs"
  caddy_sin_ruta
  printf '# mu-rs inicio\nrs.%s {\n  reverse_proxy 127.0.0.1:8191\n}\n# mu-rs fin\n' "$HOST" | sudo tee -a $CADDY >/dev/null
  if ! sudo docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
    echo "caddy no acepto la ruta: vuelvo el Caddyfile anterior"
    sudo tee $CADDY < "$CADDY.bak-mu-rs" >/dev/null
    sudo docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
    exit 1
  fi
  echo "publicado: wss://rs.$HOST (el certificado puede tardar un minuto la primera vez)"
}

# Con tiempo para guardar a quien este jugando (SIGTERM; `rm -f` lo cortaba en seco).
parar() {
  if sudo docker ps -a --format '{{.Names}}' | grep -qx $NAME; then
    sudo docker stop -t 25 $NAME >/dev/null
    sudo docker logs --tail 3 $NAME 2>&1
    sudo docker rm $NAME >/dev/null
  fi
}

arrancar() {
  sudo docker run -d --name $NAME --restart unless-stopped --network host --memory 192m \
    -e MALLOC_ARENA_MAX=2 -e MU_TRAZA=1 -v $DIR:/srv -w /srv $IMG \
    ./mu-host --datos s19.bin --base data/mu.db --host 127.0.0.1 --escuchar 127.0.0.1 \
    --puerto-connect 44415 --puerto-juego 55911 --puerto-ws 8191 >/dev/null
}

case "${1:?subir|medir|memoria|restaurar|quitar}" in
subir)
  # mu-assets es un clon parcial: el archive tambien baja blobs, asi que la llave va para los dos.
  export GIT_SSH_COMMAND="ssh -i $HOME/.ssh/mu_assets -o IdentitiesOnly=yes"
  git -C ~/mu-assets fetch -q origin mu-rs-dist
  T=$(mktemp -d)
  git -C ~/mu-assets archive FETCH_HEAD | tar x -C "$T"
  (cd "$T" && sha256sum -c SHA256SUMS)
  sudo mkdir -p $DIR/data
  parar
  for p in $PORTS; do
    if ss -ltn | awk '{print $4}' | grep -q ":$p\$"; then echo "el puerto $p ya esta en uso"; exit 1; fi
  done
  sudo install -m 755 "$T/mu-host" $DIR/mu-host
  sudo install -m 644 "$T/s19.bin" $DIR/s19.bin
  sudo install -m 644 "$T/VERSION" $DIR/VERSION
  rm -rf "$T"
  arrancar
  sleep 3
  echo "== cuentas de OpenMU (solo login y hash, nada se imprime)"
  sudo docker exec database psql -U postgres -d openmu -At -F "$(printf '\t')" \
    -c 'select "LoginName", "PasswordHash" from data."Account"' \
    | sudo docker exec -i $NAME ./mu-host --base data/mu.db --importar-cuentas -
  publicar
  echo "version $(cat $DIR/VERSION)"
  sudo docker ps --filter name=$NAME --format '{{.Names}} {{.Status}}'
  sudo docker logs $NAME 2>&1 | tail -5
  memoria
  ;;
medir)
  SHA=${2:?sha de mu-web-client}
  PW=$(openssl rand -hex 4)
  # La cuenta zbotmed vive solo en la SQLite del mundo Rust; la clave no se imprime ni sale de la VM.
  sudo docker exec -e MU_CLAVE="$PW" $NAME ./mu-host --base data/mu.db --crear-cuenta zbotmed >/dev/null 2>&1 || true
  D=$(mktemp -d)
  curl -fsSL "https://codeload.github.com/Jonatks/mu-web-client/tar.gz/$SHA" | tar xz -C "$D" --strip-components=1
  sudo docker run --rm -v "$D":/app -w /app oven/bun:1 sh -c "bun install --cwd install >/dev/null 2>&1; bun install >/dev/null 2>&1"
  echo "== antes"; memoria
  echo "== bot contra el servidor Rust, por la ruta publica wss://rs.$HOST (Caddy)"
  sudo docker run --rm --network host -e MU_BOT_PASS="$PW" -e MU_BOT_WARP=2 -v "$D":/app -w /app oven/bun:1 \
    bun install/cli/medir.ts "wss://rs.$HOST/?host=127.0.0.1&port=55911" zbotmed || true
  echo "== despues"; memoria
  echo "== paquetes que el servidor Rust aun no contesta"
  sudo docker logs $NAME 2>&1 | grep 'sin manejar' | sort | uniq -c | sort -rn | head -15
  sudo rm -rf "$D"
  ;;
memoria)
  memoria
  ;;
restaurar)
  # 20270101 es mu-20270101.db y antes_de_v7 es mu-antes-de-v7.db: solo nombres de esa carpeta, nunca una ruta.
  echo "${2:?copia (memoria las lista)}" | grep -Eqx '[A-Za-z0-9_]+' || { echo "nombre no valido: $2"; exit 1; }
  C="mu-$(echo "$2" | tr _ -).db"
  sudo test -f "$DIR/data/copias/$C" || { echo "no existe la copia $C"; exit 1; }
  parar
  R=0
  sudo docker run --rm -v $DIR:/srv -w /srv $IMG ./mu-host --base data/mu.db --restaurar "data/copias/$C" || R=$?
  # El mundo vuelve aunque la copia no sirva: entonces la base sigue como estaba.
  arrancar
  sleep 3
  sudo docker logs $NAME 2>&1 | tail -5
  exit $R
  ;;
quitar)
  if sudo grep -q '^# mu-rs inicio' $CADDY; then
    caddy_sin_ruta
    sudo docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
    echo "ruta wss://rs.$HOST quitada"
  fi
  parar
  echo "mu-rs quitado; los datos quedan en $DIR/data"
  ;;
esac
