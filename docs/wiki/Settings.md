# Settings

Open **Settings** with the gear icon in the title bar. Preferences are stored in
the local `app.db` database.

## General

- **Default server folder**: where the folder picker starts when you create a
  server.
- **Close instead of minimizing**: the ✕ button hides the app to the system
  tray. Quit from the tray menu.
- **Start with the system**: launch the app when the computer starts. This only
  registers for installed builds.
- **Notifications**: desktop switches for servers, players and backups, plus
  the email configuration. See [Notifications](Notifications).

## Appearance

- **Theme**: dark or light.
- **Language**: Español or English. The app follows the system language on first
  run.
- **Interface size**: 100 %, 125 % or 150 %.

## Backups

- **Backup folder**: destination used by servers without their own folder.
- **Keep only the latest backups**: unlimited, 5, 10, 20 or 50.
- **Compression level**: Fast, Normal or Maximum.

See [Backups and restores](Backups).

## Servers

Defaults applied to new servers:

- **Default RAM (MB)**.
- **Default Java**: path used when a server has no Java of its own.
- **Default JVM arguments**: applied when a server has none.
- **Accept the EULA automatically**: creates `eula.txt` on the first start
  instead of asking.

History settings:

- **Samples retention (days)**: CPU/RAM history per server (default 30).
- **Events retention (days)**: player events and totals (default 730).

## Privacy & data

- **Send anonymous data**: telemetry switch. Off by default.
- **Clear usage events**: deletes stored events without changing the switch.
- **Export all data**: saves servers, settings and statistics to a JSON file.
  Secrets such as the SMTP password are redacted unless you explicitly confirm
  including them.
- **Import data**: replaces the current data with a backup exported by this app.
  The file is validated and a copy of the current data is created first.
- **View privacy policy**: opens the in-app summary of
  [`PRIVACY.md`](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/PRIVACY.md).

## Information

- **Installed version**, **Java** and **platform**.
- **Check for updates** and the **Updates** panel.
- **Errors**: the latest local error reports and **Clear errors**.

See [Updates](Updates) and [Privacy and data](Privacy-and-Data).

## Where settings live

All preferences are rows in `app.db`:

| Platform | Location |
| --- | --- |
| Windows | `%APPDATA%\minecraft-local-server-app\app.db` |
| Linux | `~/.config/minecraft-local-server-app/app.db` |

Use **Export all data** before moving to another machine, then **Import data**
on the new one.
