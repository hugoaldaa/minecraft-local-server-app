# Quick start

This page creates your first server from scratch in a few minutes.

## 1. Install Java

Install a JRE compatible with the Minecraft version you want to play:

- Java 8 for 1.16.5 and older.
- Java 17 for 1.17–1.20.4.
- Java 21 for 1.20.5 and newer.

The app detects the Java version and warns you before installing a server if
the selected version needs a newer Java.

## 2. Add a server

1. Open the app and press **+ Add server**.
2. Choose **Download server** to let the app install it for you, or **I already
   have the .jar** to use an existing file.

## 3. Download a server (recommended)

In the **Download server** tab:

1. Pick a **variant**: Vanilla, Paper, Fabric or Forge.
2. Pick a **version** from the list.
3. Choose the **install folder**. The app shows the exact path it will create.
4. Press **Download and install**.

Downloads show progress and can be cancelled. Paper builds are verified with
SHA-256 when PaperMC publishes a checksum. Forge 1.17 and newer runs the
official installer and then starts the server through its generated args files.

> **Java warning:** if the selected version needs a newer Java than the one
> detected, the dialog shows a warning such as “This version needs Java 21 or
> newer (you have 17)”. Install the newer Java before starting the server.

## 4. Finish the server configuration

Fill in:

- **Name**: how the server appears in the app.
- **Min RAM / Max RAM** in MB. A common starting point is 1024–4096 MB.
- **Java path** (optional): leave empty to use the default.
- **Additional JVM arguments** (optional).

Press **Save settings**. The server appears in **My servers**.

## 5. Start it

1. Press **Start** on the server card.
2. The first start of a Vanilla/Paper server asks you to accept the Minecraft
   EULA. Accepting creates `eula.txt` in the server folder. You can make this
   automatic in **Settings → Servers → Accept the EULA automatically**.
3. Watch startup in the **Console** tab. When the server is ready, it shows
   **Online** and the console prints the usual “Done” line.

## 6. Join the server

Connect from Minecraft using `localhost` (or `127.0.0.1`) as the server
address. The default port is `25565` unless you changed `server-port` in
`server.properties`.

If you want friends on your network to join, allow the port in your firewall
and give them your local IP address. The app checks whether the port is already
in use before starting a server.

## 7. Stop it safely

Press **Stop** and wait for the server to shut down. The app asks before
closing if servers are still running, and stops them first.

## Next steps

- Configure automatic backups: [Backups and restores](Backups).
- Learn the console, players and lists: [Server management](Server-Management).
- Schedule restarts or dead hours: [Server management](Server-Management#scheduled-restarts)
  and [Server management](Server-Management#dead-hours).
- Protect your data: [Privacy and data](Privacy-and-Data).
