# Privacidad y datos

La app es **local-first**: no hay cuentas, ni almacenamiento en la nube, ni datos
de servidores subidos a ningún sitio. La política completa está en
[`PRIVACY.md`](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/PRIVACY.md).

## Qué se guarda en tu dispositivo

`app.db` (SQLite) en la carpeta de datos de la app contiene:

- Servidores: nombre, rutas absolutas al JAR y a Java, RAM, argumentos JVM,
  versión de Minecraft, color y fecha de creación.
- Preferencias: idioma, tema, escala, notificaciones, carpetas y retención.
- Ajustes por servidor, muestras de CPU/RAM, eventos de entrada y salida con
  **nombre de jugador** y marca de tiempo, tiempo en línea y tiempo jugado por
  jugador.
- Eventos técnicos y hasta **100 errores** con mensaje y traza de pila. Una traza
  puede incluir rutas de archivos locales.

Las copias de seguridad y los archivos de configuración de Minecraft
(`server.properties`, whitelist, banlist, ops) viven en las carpetas que elijas.
La app nunca los sube.

Retención predeterminada:

| Dato | Valor por defecto |
| --- | --- |
| Muestras de CPU/RAM | 30 días |
| Eventos y totales de jugadores | 730 días |
| Errores | 100 entradas |

La retención de muestras y eventos se puede cambiar en **Ajustes → Servidores**.

## Qué se envía y cuándo

**Por defecto no se envía nada.** La app no incluye analítica ni un endpoint de
caídas.

Los datos salen de tu dispositivo solo en estos casos:

- Si se configura manualmente un `analyticsEndpoint`, se envían por HTTPS los
  eventos técnicos aceptados: `app_launch`, `server_created`, `server_started`,
  `server_stopped`, `backup_created`, `backup_restored`, `server_downloaded` y
  `analytics_enabled`, con valores pequeños como tiempo de arranque, tiempo en
  línea, tamaño de la copia, proveedor/versión o nombre del archivo de copia.
- Si se configura manualmente un `crashEndpoint`, se envían informes de caídas.
  La app no tiene interfaz para configurarlo.
- La app contacta con **GitHub** para comprobar actualizaciones y con **Mojang,
  PaperMC, FabricMC o Forge** para descargar servidores. Esos servicios pueden ver
  tu dirección IP, pero no reciben tus datos de servidores ni de jugadores.

Los nombres de jugadores, las IP, las contraseñas y los datos de los servidores
nunca se envían a los endpoints de analítica o de caídas.

## Consentimiento de telemetría

- La telemetría está **desactivada por defecto**. En el primer arranque aparece
  una pantalla de consentimiento.
- No se registra, guarda ni envía ningún evento antes de que la aceptes.
- Si la rechazas, se borran los eventos de analítica guardados en local.
- Puedes cambiar tu elección en cualquier momento en **Ajustes → Privacidad y
  datos**.
- Sin un endpoint configurado, los eventos se quedan en `app.db` (hasta 500) y
  nunca se transmiten.

## Tus controles

En **Ajustes → Privacidad y datos**:

- **Enviar datos anónimos**: activa o desactiva la telemetría.
- **Borrar eventos de uso**: elimina los eventos guardados sin cambiar el
  interruptor.
- **Exportar todos los datos**: escribe servidores, ajustes y estadísticas en un
  archivo JSON. Los secretos como la contraseña SMTP se **ocultan por defecto**;
  incluirlos requiere una confirmación explícita.
- **Importar datos**: sustituye los datos actuales por una copia exportada por
  esta app. El archivo se valida, primero se crea una copia y se rechazan las
  copias demasiado grandes o mal formadas.

Eliminar un servidor también borra sus estadísticas. Borra los errores en
**Ajustes → Información → Errores**.

## Informes de caídas

Los informes de caídas siempre se escriben **en local** para que puedas
diagnosticar problemas. Solo se envían si hay configurado un `crashEndpoint`
aparte, y la app no ofrece interfaz para ese ajuste. Bórralos desde **Ajustes →
Información**.

## Cambiar de equipo

1. **Ajustes → Privacidad y datos → Exportar todos los datos**.
2. Mueve el archivo JSON y tus carpetas de servidores.
3. En el equipo nuevo, instala la app y usa **Importar datos**.
4. Corrige las rutas de los servidores en la **Configuración** de cada uno si las
   carpetas se han movido.
