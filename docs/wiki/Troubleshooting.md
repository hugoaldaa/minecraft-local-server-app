# Troubleshooting

## The server does not start

Check, in this order:

1. **Java**: the version must match the Minecraft version — Java 8 for 1.16.5
   and older, Java 17 for 1.17–1.20.4, Java 21 for 1.20.5 and newer. Install the
   right JRE and, if needed, set its path in **Configuration → Java path**.
2. **EULA**: Vanilla and Paper refuse to start until `eula.txt` exists. Accept
   the prompt on first start, or enable **Settings → Servers → Accept the EULA
   automatically**.
3. **Port in use**: another server or program already owns the port. Change
   `server-port` in **Properties** or stop the other process. The app checks
   this before starting and refuses with a clear message.
4. **Memory**: if the server crashes immediately with an out-of-memory error,
   raise **Max RAM** in **Configuration** (and make sure the machine has enough
   free memory).
5. **JAR path**: the file may have been moved or deleted. Update it in
   **Configuration**.

The app writes a plain-language diagnosis for common crashes and tries up to 3
automatic restarts.

## The server card says “External”

The JAR was started outside the app, so the app can see the process but cannot
attach to its console. Stop it from its terminal, then start it from the app.

## The console does not show anything

- Make sure the server is **Online**, not still starting.
- If it is **External**, the console is intentionally disconnected.
- Some servers take a while to print the first lines; watch the **Console** tab.

## The first start asks about the EULA every time

Accept it once, or enable **Settings → Servers → Accept the EULA automatically**.
If the server folder is read-only, the app cannot create `eula.txt`.

## Players cannot connect

- Use `localhost` or `127.0.0.1` on the same machine.
- On a LAN, use the host's local IP and allow the port in the firewall.
- Check `server-port`, `online-mode` and `white-list` in **Properties**.
- A whitelist that is enabled but empty blocks everyone.

## A backup restore failed

- Stop the server first: restore overwrites the current files.
- The app rejects archives with unsafe paths (zip-slip) and keeps the current
  files if extraction fails.
- If the ZIP is corrupt, try another backup. Backups live in the folder shown in
  **Backups** / **Settings → Backups**.

## Desktop notifications do not appear

- Check the global switches in **Settings → General → Notifications**.
- Check your OS notification settings and do-not-disturb mode.
- On Linux, the desktop environment needs a notification daemon (the `.deb`
  depends on `libnotify4`).

## The email test fails

- Verify the SMTP host and port: usually `587` with STARTTLS or `465` with
  SSL/TLS.
- Enable **Secure SSL/TLS** for `465`, disable it for `587`.
- Many providers require an **app-specific password**.
- Some networks and providers block SMTP; try another network.

## Updates

- “Automatic checks only work in the installed app”: run the packaged build, not
  `npm start`.
- The `.deb` does not self-update; use your package manager.
- You can always install the latest release manually from the
  [releases page](https://github.com/hugoaldaa/minecraft-local-server-app/releases/latest).
- The Windows installer is not code-signed yet; verify the SHA-256 hash before
  running it.

## Where are the logs?

- **Console** tab: live server output.
- **Settings → Information → Errors**: the app's recent crash reports.
- The server folder: `logs/latest.log` is the Minecraft server log.
- App data folder:
  - Windows: `%APPDATA%\minecraft-local-server-app`
  - Linux: `~/.config/minecraft-local-server-app`

## Reset the app without losing servers

Use **Settings → Privacy & data → Export all data** first. To start from a clean
database, close the app and rename `app.db` (and its `-wal`/`-shm` files) in the
app-data folder. The app will create a new one on next launch. Your server
folders and backups are not touched, but the app will no longer list them until
you add them again.

## Still stuck?

Open an issue at
<https://github.com/hugoaldaa/minecraft-local-server-app/issues> with:

- App version (**Settings → Information**).
- OS and version, and the Java version.
- Steps to reproduce, expected result and actual result.
- Relevant console output or error text, **with personal data removed**.

For security problems, follow the
[security policy](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/SECURITY.md)
instead of opening a public issue.
