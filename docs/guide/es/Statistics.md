# Estadísticas

La pestaña **Estadísticas** muestra qué ha pasado en cada servidor a lo largo del
tiempo. Todo se guarda en local en `app.db`; no se sube nada.

## Qué se mide

| Métrica | Detalle |
| --- | --- |
| Horas en línea | Tiempo total de actividad, más la sesión actual. |
| Pico de CPU | Mayor uso de CPU de los procesos del servidor y cuándo ocurrió. |
| Pico de RAM | Mayor uso de memoria y cuándo ocurrió. |
| Jugadores por día | Conexiones por día y cuántos jugadores distintos entraron. |
| Momentos de más actividad | Momentos con más jugadores conectados a la vez. |
| Totales por jugador | Tiempo jugado, días activos y última conexión de cada jugador. |

La CPU y la RAM se muestrean cada 2 segundos y se guardan periódicamente (cada
15 segundos aproximadamente). Los eventos de entrada y salida de jugadores se
extraen del registro del servidor (`logs/latest.log`) con sus marcas de tiempo.

## Filtros de periodo

Usa el selector de periodo para limitar las gráficas y las tablas de jugadores:

- Todo
- Últimos 7 días
- Últimos 14 días
- Últimos 30 días
- Últimos 90 días
- Últimos 6 meses
- Último año

El periodo de las gráficas y el de los jugadores se pueden elegir por separado.

## Retención

Dos ajustes controlan cuánto historial se conserva:

- **Ajustes → Servidores → Retención de muestras (días)**: muestras de CPU/RAM.
  Por defecto, **30 días**.
- **Ajustes → Servidores → Retención de eventos (días)**: eventos y totales de
  jugadores. Por defecto, **730 días**.

La limpieza se ejecuta automáticamente. Los valores bajos mantienen la base de
datos pequeña; los altos conservan un historial más largo.

## Exportar

La pestaña puede exportar los datos como **CSV** o **JSON**:

- **CSV** es cómodo para hojas de cálculo.
- **JSON** conserva toda la estructura para copias de seguridad o análisis
  posteriores.

Eliminar un servidor también borra sus estadísticas. Exporta antes si quieres
conservar el historial.

## Consejos

- Las estadísticas solo existen para el tiempo en que el servidor estuvo
  arrancado **desde la app**. Los servidores arrancados externamente se detectan,
  pero la app no gestiona su consola ni sus registros.
- Un servidor que está parado durante días mostrará huecos en las gráficas; es
  lo esperado.
- Si una gráfica parece vacía, revisa el periodo seleccionado y si el servidor ha
  estado en marcha desde que instalaste la app.
