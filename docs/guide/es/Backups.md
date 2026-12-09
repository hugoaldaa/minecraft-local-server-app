# Copias de seguridad y restauración

Las copias de seguridad son archivos ZIP del mundo del servidor. Se guardan en la
carpeta que configures y nunca se suben a ningún sitio.

## Crear una copia manualmente

1. Abre el servidor y ve a **Copias de seguridad**.
2. Pulsa **Crear copia ahora**.
3. Espera a que termine el progreso. El nuevo ZIP aparece en la lista.

Antes de archivar un servidor en marcha, la app pide a Minecraft que vuelque el
mundo (`save-off`, `save-all flush` y después `save-on`) para que la copia sea
consistente.

## Copias automáticas

En la pestaña **Copias de seguridad**, activa **Copia automática** y elige:

- **Cada hora**
- **Cada 6 horas**
- **Cada 12 horas**
- **Una vez al día**, con una hora

La programación es por servidor. Los cambios se guardan al momento y la tarea se
reprograma.

### Dónde se guardan las copias

El destino se configura en **Ajustes → Copias de seguridad → Carpeta de copias de
seguridad**. La usan todos los servidores que no tengan su propia carpeta. La
pestaña Copias de seguridad muestra la carpeta actual y puede abrirla en tu
gestor de archivos.

### Retención

**Ajustes → Copias de seguridad → Conservar solo las últimas copias** controla
cuántos ZIP automáticos se conservan: sin límite, 5, 10, 20 o 50. Las copias
antiguas se eliminan después de crear una nueva.

La limpieza solo afecta a los archivos ZIP generados por la app (nombres como
`backup-2026-12-09T18-30-00.zip`); no borra otros archivos del mismo tipo que
haya en la carpeta.

### Compresión

**Ajustes → Copias de seguridad → Nivel de compresión** ofrece **Rápida**,
**Normal** y **Máxima**. Más compresión significa un archivo más pequeño pero una
copia más lenta.

## Restaurar una copia

1. Detén el servidor si está en marcha.
2. En **Copias de seguridad**, pulsa **Restaurar copia** en el ZIP que quieras.
3. Confirma el aviso: restaurar **sobrescribe los archivos actuales del
   servidor**.

La restauración extrae primero en una carpeta temporal de «seguridad» y rechaza
los archivos con rutas inseguras (zip-slip) antes de sustituir nada. Si la
restauración falla, se conservan los archivos actuales del servidor.

## Reinicios programados y avisos de mantenimiento

La misma pestaña también programa reinicios. Consulta
[Gestión del servidor → Reinicios programados](Server-Management#reinicios-programados).

Cuando se acerca una copia o un reinicio, la app envía avisos al chat del servidor
en los minutos configurados (por defecto 5 y 1). Los jugadores ven un recordatorio
para guardar su progreso.

## Buenas prácticas

- Mantén al menos una copia **fuera** de la carpeta del servidor (otro disco o una
  carpeta en la nube que controles).
- Prueba una restauración sobre una copia del mundo antes de necesitarla en una
  emergencia.
- Si usas un mundo grande, prefiere compresión **Rápida** y un intervalo más largo
  antes que una copia que tarde demasiado.
- Recuerda que eliminar un servidor de la app **no** borra sus copias de
  seguridad; siguen en la carpeta de copias.
