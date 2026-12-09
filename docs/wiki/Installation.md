# Installation

## Requirements

- **OS:** 64-bit Windows 10 or newer, or a 64-bit Linux distribution.
- **Java (JRE):** needed to run Minecraft servers. The app can start without
  Java, but servers will not run until a compatible JRE is installed.

| Minecraft version | Minimum Java |
| --- | --- |
| 1.16.5 and older | Java 8 |
| 1.17 – 1.20.4 | Java 17 |
| 1.20.5 and newer | Java 21 |

You can use a different Java per server from **Configuration → Java path**. If
you leave it empty, the app uses the default Java configured in **Settings →
Servers** or the one available on your `PATH`.

## Windows

1. Download `Minecraft-Local-Server-Manager.exe` from the
   [latest release](https://github.com/hugoaldaa/minecraft-local-server-app/releases/latest).
2. Run the installer and choose the installation folder if you want.
3. Launch **Minecraft Manager** from the Start menu or the desktop shortcut.

The installer is **not code-signed yet**, so Windows SmartScreen may show a
warning. You can verify the download before running it (see
[Verifying the download](#verifying-the-download)) and read the signing notes in
[`FIRMADO_SIGNPATH.md`](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/FIRMADO_SIGNPATH.md).

## Linux

### AppImage (recommended)

```bash
chmod +x Minecraft-Local-Server-Manager.AppImage
./Minecraft-Local-Server-Manager.AppImage
```

The AppImage is self-contained. On first run it registers itself as an installed
app, so it appears in the application menu with its own icon. It can also update
itself from inside the app.

### Debian / Ubuntu (.deb)

```bash
sudo apt install ./Minecraft-Local-Server-Manager.deb
```

Updates for the `.deb` come from your package manager, not from the app.

## Where the app stores data

| Platform | Folder |
| --- | --- |
| Windows | `%APPDATA%\minecraft-local-server-app` |
| Linux | `~/.config/minecraft-local-server-app` |

That folder contains `app.db` (SQLite) with your servers, settings and
statistics, plus the `app.db.bak` copy created when migrating from an older
version. **Server worlds, `server.properties` and backups live in the folders you
choose**, not in this app-data folder.

Uninstalling the app does not delete your servers or backups. To remove
everything, also delete the app-data folder and the server folders you created.

## Verifying the download

Every release publishes a `SHA256SUMS` file with the hash of each installer.
There are also per-platform files (`SHA256SUMS-win.txt`,
`SHA256SUMS-linux.txt`) while the release is being assembled.

On Linux, put `SHA256SUMS` next to the file you downloaded and run:

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

On Windows, compare the hash printed by PowerShell with the `.exe` line in
`SHA256SUMS`:

```powershell
Get-Content SHA256SUMS | Select-String '\.exe'
Get-FileHash .\Minecraft-Local-Server-Manager.exe -Algorithm SHA256
```

Both hashes must match exactly. This matters especially while the Windows
installer is not code-signed.

## First run

On first launch the app may show a consent screen about optional anonymous
usage data. Telemetry is **off by default** and declining deletes any locally
stored events. You can change your choice later in **Settings → Privacy &
data**.

After that you land on **My servers**. Continue with
[Quick start](Quick-Start).
