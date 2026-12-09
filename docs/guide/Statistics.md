# Statistics

The **Statistics** tab shows what happened on each server over time. Everything
is stored locally in `app.db`; nothing is uploaded.

## What is measured

| Metric | Detail |
| --- | --- |
| Hours online | Total uptime, plus the current session. |
| CPU peak | Highest CPU usage of the server processes and when it happened. |
| RAM peak | Highest memory usage and when it happened. |
| Players per day | Connections per day and how many different players joined. |
| Busiest moments | Moments with the most players online at the same time. |
| Player totals | Time played, active days and last seen per player. |

CPU and RAM are sampled every 2 seconds and persisted periodically (about every
15 seconds). Player join/leave events are parsed from the server log
(`logs/latest.log`) with their timestamps.

## Period filters

Use the period selector to limit the charts and player tables:

- All
- Last 7 days
- Last 14 days
- Last 30 days
- Last 90 days
- Last 6 months
- Last year

The chart period and the players period can be chosen independently.

## Retention

Two settings control how much history is kept:

- **Settings → Servers → Samples retention (days)**: CPU/RAM samples. Default
  **30 days**.
- **Settings → Servers → Events retention (days)**: player events and totals.
  Default **730 days**.

Pruning runs automatically. Lower values keep the database small; higher values
keep a longer history.

## Export

The tab can export the data as **CSV** or **JSON**:

- **CSV** is convenient for spreadsheets.
- **JSON** keeps the full structure for backups or further analysis.

Deleting a server also deletes its statistics. Export first if you want to keep
the history.

## Tips

- Statistics only exist for time the server was started **through the app**.
  Servers started externally are detected, but their console and logs are not
  managed by the app.
- A server that is stopped for days will show gaps in the charts; that is
  expected.
- If a chart looks empty, check the selected period and whether the server has
  run since the app was installed.
