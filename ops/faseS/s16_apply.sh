#!/bin/bash
# Fase S16 en la VM: los Lucky Items de armadura (53 piezas), sus tickets y gemas, y los 11 sets (servidor y archivos de sets del cliente).
# Primero en openmu_probe (sin PROD); con PROD=1 solo en openmu, con copia de la base antes. Reversa: UNDO=1 (servidor) y RESTORE=1 (archivos de sets).
#   SHA=<commit de mu-web-client> bash s16_apply.sh
set -euo pipefail
SHA=${SHA:?commit de mu-web-client}
A=~/mu-assets/s19/server/faseS
GIT_SSH_COMMAND="ssh -i ~/.ssh/mu_assets -o IdentitiesOnly=yes" git -C ~/mu-assets pull -q
DBS=openmu_probe; [ "${PROD:-}" = 1 ] && { DBS=openmu; /usr/local/bin/mu-db-backup run; }
psql() { sudo docker exec -i database psql -U postgres -d "$1" -q -v ON_ERROR_STOP=1 "${@:2}"; }
for d in $DBS; do
  if [ "${UNDO:-}" = 1 ]; then
    psql $d -v undo=1 < $A/s16_lucky_sets.sql; psql $d < $A/s16_lucky_items_undo.sql; psql $d < $A/s16_lucky_tickets_undo.sql
  else
    psql $d < $A/s16_lucky_items.sql; psql $d < $A/s16_lucky_sets.sql; psql $d < $A/s16_lucky_tickets.sql
  fi
  echo "servidor $d listo"
done
# Cliente: los modelos van con copiar_assets_s19 (game-assets/Item); los sets en Data/Local, como s10_apply.sh.
W=/tmp/mus16; sudo rm -rf $W; mkdir -p $W/tools/clientData $W/src/controllers/terrain $W/src/core $W/ops/sets $W/ops/bloodangel $W/ops/faseS
R=https://raw.githubusercontent.com/Jonatks/mu-web-client/$SHA
for f in tools/clientData/setFiles.ts src/controllers/terrain/mapFileEncryption.ts src/core/binaryUtils.ts ops/sets/classic_ancient.ts \
  ops/bloodangel/client_sets.ts ops/bloodangel/gen_sets.ts ops/bloodangel/sets_s19.json ops/bloodangel/sets.sql ops/faseS/gen_mastery_sets.ts ops/faseS/gen_lucky_sets.ts; do
  curl -fsSL $R/$f -o $W/$f
done
cp $A/s16_lucky_sets.json $W/lucky_sets.json
C=/opt/openmu/web/client/Data/Local
sudo cp -a $C $W/Local
if [ "${RESTORE:-}" = 1 ]; then
  find $W/Local -name '*.bak16' | while read -r b; do o=${b%.bak16}; mv "$b" "$o"; [ -f "$o.gz" ] && gzip -9 -k -f "$o"; echo "restaurado $o"; done
elif [ "${UNDO:-}" != 1 ]; then
  sudo docker run --rm -v $W:/w -w /w oven/bun:1.4.2-slim bun ops/faseS/gen_lucky_sets.ts client /w/lucky_sets.json /w/Local
fi
sudo cp -a $W/Local/. $C/
echo "listo: reiniciar openmu para que lea los items y sets"
