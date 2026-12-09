# Privacy and data

The app is **local-first**: there are no accounts, no cloud storage and no
server data uploaded anywhere. The full policy is in
[`PRIVACY.md`](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/PRIVACY.md).

## What is stored on your device

`app.db` (SQLite) in the app-data folder contains:

- Servers: name, absolute paths to the JAR and Java, RAM, JVM arguments,
  Minecraft version, colour and creation date.
- Preferences: language, theme, scale, notifications, folders and retention.
- Per-server settings, CPU/RAM samples, join/leave events with **player name**
  and timestamp, uptime and time played per player.
- Technical events and up to **100 errors** with message and stack trace. A
  stack trace may include local file paths.

Backups and Minecraft configuration files (`server.properties`, whitelist,
banlist, ops) live in the folders you choose. The app never uploads them.

Default retention:

| Data | Default |
| --- | --- |
| CPU/RAM samples | 30 days |
| Player events and totals | 730 days |
| Errors | 100 entries |

Samples and events retention can be changed in **Settings → Servers**.

## What is sent, and when

**By default nothing is sent.** The app ships with no analytics or crash
endpoint.

Data leaves your device only in these cases:

- If an `analyticsEndpoint` is configured manually, accepted technical events
  are sent over HTTPS: `app_launch`, `server_created`, `server_started`,
  `server_stopped`, `backup_created`, `backup_restored`, `server_downloaded`
  and `analytics_enabled`, with small values such as startup time, uptime,
  backup size, provider/version or backup filename.
- If a `crashEndpoint` is configured manually, crash reports are sent. There is
  no UI in the app to configure it.
- The app contacts **GitHub** for update checks and **Mojang, PaperMC,
  FabricMC or Forge** to download servers. Those services may see your IP
  address, but they do not receive your server or player data.

Player names, IPs, passwords and server data are never sent to the
analytics/crash endpoints.

## Telemetry consent

- Telemetry is **off by default**. A consent screen appears on first run.
- No event is recorded, stored or sent before you opt in.
- Declining deletes any locally stored analytics events.
- You can change your choice at any time in **Settings → Privacy & data**.
- With no endpoint configured, events stay in `app.db` (up to 500) and are
  never transmitted.

## Your controls

In **Settings → Privacy & data**:

- **Send anonymous data**: turn telemetry on or off.
- **Clear usage events**: delete stored events without changing the switch.
- **Export all data**: write servers, settings and statistics to a JSON file.
  Secrets such as the SMTP password are **redacted by default**; including them
  requires an explicit confirmation.
- **Import data**: replace the current data with a backup exported by this app.
  The file is validated, a copy is created first and oversized or malformed
  backups are rejected.

Deleting a server also deletes its statistics. Clear errors in **Settings →
Information → Errors**.

## Crash reports

Crash reports are always written **locally** so you can diagnose problems. They
are only sent if a separate `crashEndpoint` is configured, and the app provides
no UI for that setting. Clear them from **Settings → Information**.

## Moving to another machine

1. **Settings → Privacy & data → Export all data**.
2. Move the JSON file and your server folders.
3. On the new machine, install the app and use **Import data**.
4. Fix the server paths in each server's **Configuration** if the folders moved.
