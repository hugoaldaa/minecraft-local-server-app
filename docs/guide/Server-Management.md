# Server management

Open a server from **My servers** to reach its tabs: Console, Players, Lists,
Statistics, Backups, Notifications, Dead hours, Properties and Configuration.

## Console

- Shows the live server output and lets you type Minecraft commands.
- Keeps a command history you can recall.
- Starting and stopping a server is also logged here.
- If a server was started **outside the app**, the card shows **External** and
  the console is not connected. Stop it from its terminal or restart it from the
  app to manage it again.

## Players

The **Players** tab lists connected players and quick actions such as **kick**,
**ban**, **op** and **gamemode**. Actions are sent through the server console, so
the server must be running.

## Lists

The **Lists** tab edits the whitelist, banlist and ops list.

- When the server is **running**, changes go through console commands so
  Vanilla resolves UUIDs and persists them itself.
- When the server is **stopped**, the app edits the list files directly and
  completes offline UUIDs when needed.
- Entries are identified by name/UUID, not by their position in the list.

## Properties

**Properties** edits `server.properties` with a form. The app preserves
comments, key order and unknown keys, and only replaces the values you change.
Restart the server to apply changes.

Some useful properties:

| Property | Meaning |
| --- | --- |
| `server-port` | Port the server listens on (default `25565`). |
| `motd` | Message shown in the multiplayer list. |
| `max-players` | Maximum number of players. |
| `online-mode` | Verify accounts with Mojang. Keep it `true` unless you know why. |
| `view-distance` | Chunk distance sent to clients; affects CPU and RAM. |
| `difficulty` | `peaceful`, `easy`, `normal` or `hard`. |

## Configuration

**Configuration** changes the server itself:

- Name, JAR file and Java path.
- Minimum and maximum RAM.
- Additional JVM arguments.
- **Delete server**: removes it from the app only. **The server files are not
  deleted.** Delete the folder yourself if you want to reclaim the space.

Stop the server before deleting it from the app.

## Scheduled restarts

Scheduled restarts live in the **Backups** tab and are per server.

- Enable **Restart automatically**.
- Choose every **6 hours**, **12 hours** or **once a day**, with a time for the
  daily option.
- Configure chat warnings in **Warning minutes** (default `5, 1`, up to 6
  values between 1 and 120). Warnings are sent to the server chat before the
  maintenance.

If a backup and a restart are due at the same time, the app stops the server,
creates the backup with the server offline and starts it again. This is the
safest order for your world.

## Dead hours

**Dead hours** defines time windows when the server should be off (for example
`02:00`–`08:00`).

- Add up to **8 windows** per server.
- The server shuts down at the start of each window and starts again when it
  ends.
- If players are connected when a window starts, the server **waits until the
  last player disconnects** and then shuts down.
- The tab shows the next window and whether it is in progress or waiting for
  players.

The server still needs to be running for dead hours to apply; the app does not
start a server just to shut it down.

## Port checks and crash diagnosis

- Before starting, the app checks whether the configured port is already in
  use and refuses to start if another process owns it.
- If a server crashes, the app tries to restart it up to **3 times** and gives a
  plain-language diagnosis of common causes: wrong Java version, port in use,
  not enough memory or a missing EULA acceptance.
- Crash details and recent errors are kept locally and visible in **Settings →
  Information → Errors**.

## Closing the app

If servers are running, closing the app asks for confirmation and stops them
first so the worlds are saved cleanly. If **Close instead of minimizing** is
enabled in **Settings → General**, the ✕ button hides the app to the system tray
instead; use **Quit** from the tray menu to exit.
