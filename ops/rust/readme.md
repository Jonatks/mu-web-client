# ops/rust

`mundo_rust.sh` levanta en la VM el servidor Rust (`Jonatks/mu-assets`, rama `mu-server-rs`) como mundo aparte:
contenedor `mu-rs`, solo en 127.0.0.1 (connect 44415, juego 55911, websocket 8191), con su propia SQLite en
`/opt/mu-rs/data`. No toca OpenMU, su base ni el proxy. El binario y `s19.bin` llegan compilados en la rama
`mu-rs-dist` de mu-assets, porque la VM (1 GB) no compila Rust. La accion `mundo_rust` del MCP lo corre:
sin args sube o reinicia, `MEDIR=1` mide con el bot `install/cli/medir.ts`, `MEMORIA=1` solo lee la memoria
y `UNDO=1` lo quita.
