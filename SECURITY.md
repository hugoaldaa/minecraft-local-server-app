# Security Policy

## Supported versions

Minecraft Local Server Manager is a rolling-release desktop app: only the
latest published version receives security fixes. Update from **Settings →
Updates** (AppImage) or install the newest release from the
[releases page](https://github.com/hugoaldaa/minecraft-local-server-app/releases/latest).

| Version | Supported          |
| ------- | ------------------ |
| 2.7.x   | :white_check_mark: |
| < 2.7   | :x:                |

Older versions may keep working, but they are not tested against new reports
and will not receive patches.

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Use GitHub's private vulnerability reporting:

<https://github.com/hugoaldaa/minecraft-local-server-app/security/advisories/new>

If the form is not available, open a minimal issue asking the maintainer for a
private channel, **without technical details**, and wait for a reply.

Include as much of the following as you can:

- Affected version (shown in **Settings → Information**) and platform
  (Windows 10/11, Linux distribution and architecture).
- A clear description of the issue and its impact.
- Steps to reproduce, or a proof of concept.
- Relevant logs, console output or stack traces, with personal data removed
  (player names, server paths, SMTP credentials, tokens).

### What to expect

- Acknowledgement within **3 business days**.
- Initial assessment and severity triage within **7 days**.
- Updates while the fix is being prepared, and credit in the release notes
  unless you prefer to stay anonymous.
- Coordinated disclosure: please give the project time to ship a fix before
  publishing details. A 90-day window is a reasonable default.
- This is a volunteer project: there is **no bug bounty**.

## Scope

### In scope

- The Electron main process, preload bridge and renderer (`main/`,
  `preload.js`, `src/`).
- The IPC trust boundary and payload/path validation (`main/validate.js`).
- The server installer and downloader (`main/downloader.js`, `main/http.js`),
  including URL allow-lists, redirect handling and checksum verification.
- Backups and restore (`main/backups.js`), including zip-slip protection.
- Data import/export and secret redaction.
- The auto-updater integration (`main/updater.js`).
- The CI/release pipeline and the published installers.

### Out of scope

- Minecraft server software, plugins, mods, datapacks and worlds: they are
  third-party code you choose to run, and the app does not sandbox them.
- The Java runtime, the operating system and third-party services (GitHub,
  Mojang, PaperMC, FabricMC, Forge).
- Issues that require an attacker to already have local administrator or
  physical access to the machine.
- The Windows installer being unsigned. This is a known limitation tracked in
  [`FIRMADO_SIGNPATH.md`](FIRMADO_SIGNPATH.md), not a vulnerability.
- Outdated versions, unofficial builds or modified binaries.
- Social engineering and denial-of-service against third-party services.

## Security model in short

- The renderer is untrusted: `contextIsolation` is on, `nodeIntegration` is
  off, the window runs sandboxed, and `preload.js` exposes a narrow API.
- Every IPC payload is validated again in the main process; file paths are
  checked against allow-lists and `..` is rejected.
- A strict Content Security Policy is set in `src/index.html`; dynamic HTML is
  built without raw `innerHTML`.
- Downloads are HTTPS-only, restricted to provider hosts, redirect-checked and
  size-limited. Paper builds are verified with SHA-256 when the provider
  publishes one.
- Backup restore extracts into a temporary folder and rejects unsafe paths
  (zip-slip) before replacing server files.
- The app is local-first: no accounts, no cloud storage and telemetry is
  **off by default**. Exported data redacts secrets unless you explicitly ask
  for them.
- CI runs lint, tests and `npm audit --omit=dev --audit-level=high`.

## Safe harbour

Security research carried out in good faith under this policy will not be
pursued legally. Please do not access other people's data, disrupt services or
publish details before a fix is available.
