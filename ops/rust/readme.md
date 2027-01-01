# ops/rust

`mundo_rust.sh` levanta en la VM el servidor Rust (`Jonatks/mu-assets`, rama `mu-server-rs`) como mundo aparte:
contenedor `mu-rs`, solo en 127.0.0.1 (connect 44415, juego 55911, websocket 8191), con su propia SQLite en
`/opt/mu-rs/data`. No toca OpenMU, su base ni el proxy. Al subir copia de OpenMU el login y el hash de cada
cuenta (se entra con la misma clave) y publica `wss://rs.<host>` en Caddy; `UNDO=1` quita la ruta y el contenedor. El binario y `s19.bin` llegan compilados en la rama
`mu-rs-dist` de mu-assets, porque la VM (1 GB) no compila Rust. La accion `mundo_rust` del MCP lo corre:
sin args sube o reinicia, `MEDIR=1` mide con el bot `install/cli/medir.ts`, `MEMORIA=1` solo lee la memoria
y lista las copias de la base, `RESTAURAR=20270101` vuelve a la copia de ese dia (pide confirmar) y `UNDO=1` lo quita.

El servidor copia su base una vez al dia en `/opt/mu-rs/data/copias` y deja las siete ultimas.
