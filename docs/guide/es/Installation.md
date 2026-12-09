# Instalación

## Requisitos

- **Sistema operativo:** Windows 10 o superior de 64 bits, o una distribución de
  Linux de 64 bits.
- **Java (JRE):** necesario para ejecutar servidores de Minecraft. La app puede
  arrancar sin Java, pero los servidores no funcionarán hasta que instales un
  JRE compatible.

| Versión de Minecraft | Java mínimo |
| --- | --- |
| 1.16.5 y anteriores | Java 8 |
| 1.17 – 1.20.4 | Java 17 |
| 1.20.5 y posteriores | Java 21 |

Puedes usar un Java distinto por servidor desde **Configuración → Ruta de Java**.
Si la dejas vacía, la app usa el Java predeterminado configurado en **Ajustes →
Servidores** o el que esté disponible en tu `PATH`.

## Windows

1. Descarga `Minecraft-Local-Server-Manager.exe` desde la
   [última versión](https://github.com/hugoaldaa/minecraft-local-server-app/releases/latest).
2. Ejecuta el instalador y elige la carpeta de instalación si quieres.
3. Abre **Minecraft Manager** desde el menú Inicio o el acceso directo del
   escritorio.

El instalador **aún no está firmado digitalmente**, así que Windows SmartScreen
puede mostrar un aviso. Puedes verificar la descarga antes de ejecutarla (consulta
[Verificar la descarga](#verificar-la-descarga)) y leer las notas de firma en
[`FIRMADO_SIGNPATH.md`](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/FIRMADO_SIGNPATH.md).

## Linux

### AppImage (recomendado)

```bash
chmod +x Minecraft-Local-Server-Manager.AppImage
./Minecraft-Local-Server-Manager.AppImage
```

El AppImage es autocontenido. En el primer arranque se registra como aplicación
instalada, así que aparece en el menú de aplicaciones con su propio icono. También
puede actualizarse desde dentro de la app.

### Debian / Ubuntu (.deb)

```bash
sudo apt install ./Minecraft-Local-Server-Manager.deb
```

Las actualizaciones del `.deb` llegan desde tu gestor de paquetes, no desde la
app.

## Dónde guarda los datos la app

| Plataforma | Carpeta |
| --- | --- |
| Windows | `%APPDATA%\minecraft-local-server-app` |
| Linux | `~/.config/minecraft-local-server-app` |

Esa carpeta contiene `app.db` (SQLite) con tus servidores, ajustes y
estadísticas, además de la copia `app.db.bak` que se crea al migrar desde una
versión anterior. **Los mundos de los servidores, `server.properties` y las
copias de seguridad viven en las carpetas que tú elijas**, no en esta carpeta de
datos de la app.

Desinstalar la app no borra tus servidores ni tus copias de seguridad. Para
eliminarlo todo, borra también la carpeta de datos de la app y las carpetas de
servidores que hayas creado.

## Verificar la descarga

Cada versión publica un archivo `SHA256SUMS` con el hash de cada instalador.
Mientras se prepara la versión también existen archivos por plataforma
(`SHA256SUMS-win.txt`, `SHA256SUMS-linux.txt`).

En Linux, coloca `SHA256SUMS` junto al archivo que has descargado y ejecuta:

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

En Windows, compara el hash que imprime PowerShell con la línea del `.exe` en
`SHA256SUMS`:

```powershell
Get-Content SHA256SUMS | Select-String '\.exe'
Get-FileHash .\Minecraft-Local-Server-Manager.exe -Algorithm SHA256
```

Los dos hashes deben coincidir exactamente. Esto es especialmente importante
mientras el instalador de Windows no esté firmado digitalmente.

## Primer arranque

En el primer inicio la app puede mostrar una pantalla de consentimiento sobre los
datos de uso anónimos opcionales. La telemetría está **desactivada por defecto** y
si la rechazas se borran los eventos guardados en local. Puedes cambiar tu
elección más adelante en **Ajustes → Privacidad y datos**.

Después llegarás a **Mis servidores**. Continúa con
[Inicio rápido](Quick-Start).
