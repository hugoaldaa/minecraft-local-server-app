# Installer return codes

Minecraft Local Server Manager for Windows is built with
[electron-builder](https://www.electron.build/) using the **NSIS** target. This
page documents the exit codes returned by the installer so the Microsoft Store
can map installation outcomes correctly.

## Silent install

The Microsoft Store runs the installer in silent mode with:

```text
Minecraft-Local-Server-Manager.exe /S
```

`/S` is the standard NSIS silent switch (capital `S`). The installer does not
show a user interface in this mode. A UAC prompt is not expected because the
installer is per-user (`perMachine: false`).

## Return codes

| Exit code | Meaning |
| --- | --- |
| `0` | Installation completed successfully. |
| `2` | Installation aborted or failed. This is the generic failure code used by the NSIS installer (for example, the application package could not be extracted, a running instance could not be closed, or the previous version could not be uninstalled). |

The installer does **not** return distinct exit codes for individual failure
causes such as low disk space, network problems, or a required reboot. All
non-success outcomes are reported as `2`.

## Installation handling in Partner Center

Recommended mapping for the Store's **Installer handling** section:

| Scenario | Return code |
| --- | --- |
| Installation successful | `0` |
| Installation cancelled by user | `2` |
| Application already exists | `2` |
| Installation already in progress | `2` |
| Disk space is full | `2` |
| Reboot required | `2` |
| Network failure | `2` |
| Package rejected during installation | `2` |

Because the installer does not distinguish between these causes, the Store will
show the generic failure message for every non-zero result. The installer is an
offline package: it does not download files during setup.
