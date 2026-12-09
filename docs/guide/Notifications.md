# Notifications

The app can notify you on the desktop and by email about what happens to your
servers.

## Desktop notifications

Global switches live in **Settings → General → Notifications**:

- **Servers**: started, stopped, crashed or restarted.
- **Players**: a player joins or leaves.
- **Backups**: a backup is created.

Each server also has a **Notifications** tab with its recent history. You can
clear that history without affecting the global settings.

On Linux, desktop notifications need a notification daemon. The `.deb` package
declares `libnotify4`; most desktop environments already provide one.

## Email notifications

Email is configured in **Settings → General → Notifications → Email
notifications**.

1. Enable **Send by email**.
2. Fill in the SMTP settings:
   - **SMTP server** and **SMTP port**. Common values are `587` with STARTTLS
     or `465` with SSL/TLS.
   - **Secure SSL/TLS**: enable for port `465`, disable for `587`.
   - **SMTP user** and **SMTP password**. Many providers require an
     **app-specific password** instead of your normal account password.
   - **From** and **To**. Separate multiple recipients with commas.
3. Choose which events are emailed: servers, players and/or backups.
4. Press **Save settings**.
5. Press **Send test** to verify the configuration.

If the test fails, check the host, port, TLS option and credentials. Some
providers block SMTP from unknown apps or require an app password.

### Security note

The SMTP password is stored in your local `app.db`, next to the rest of the app
data. It is not uploaded anywhere. Treat a copy of that file as sensitive, and
use an app-specific password you can revoke.

Exports created from **Settings → Privacy & data → Export all data** redact
secrets such as the SMTP password by default. Including them requires an
explicit confirmation.

## Events you will see

- Server started, stopped, crashed or restarted.
- A player joined or left (if enabled).
- A backup was created.
- Dead-hours start and end (shown in the server history).
