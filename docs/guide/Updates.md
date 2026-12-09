# Updates

## Automatic checks

Packaged builds check for updates shortly after launch and then every **4
hours**. When a new version exists, a download icon appears in the title bar and
**Settings → Updates** shows the new version and its release notes.

The app **does not download or install anything by itself**. You decide when.

## Install an update

1. Open **Settings → Updates** (or click the download icon).
2. Press **Download** and wait for the progress bar.
3. Press **Install and restart** to apply it.

The app closes, installs the new version and starts again.

## Which builds can self-update?

| Build | In-app updates |
| --- | --- |
| Windows installer (`.exe`) | Yes |
| Linux AppImage | Yes |
| Debian / Ubuntu `.deb` | No: update with `sudo apt update && sudo apt upgrade` |
| Development build (`npm start`) | No: the check reports “only works in the installed app” |

## Manual installation

Download the newest installer from the
[releases page](https://github.com/hugoaldaa/minecraft-local-server-app/releases/latest)
and install it over the current version. Your servers, settings and statistics
stay in the app-data folder.

## Verifying an update

Every release publishes `SHA256SUMS` with the hashes of the installers. Verify
the file before running it, especially while the Windows build is not
code-signed:

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

```powershell
Get-FileHash .\Minecraft-Local-Server-Manager.exe -Algorithm SHA256
```

See [Installation → Verifying the download](Installation#verifying-the-download)
for the full procedure.

## Troubleshooting

- **“Not checked yet”**: press **Check for updates**. Some builds only check
  automatically when packaged.
- **Check fails**: verify your internet connection and try again. A failed
  automatic check is silent by design; a manual one shows an error.
- **Download fails**: retry the download. You can always install the release
  manually from the releases page.
- **Windows SmartScreen warning**: the installer is not code-signed yet. Verify
  the SHA-256 hash before running it.
