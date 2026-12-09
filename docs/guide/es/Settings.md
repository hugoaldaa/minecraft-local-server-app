# Ajustes

Abre **Ajustes** con el icono de engranaje de la barra de título. Las preferencias
se guardan en la base de datos local `app.db`.

## General

- **Carpeta de servidores predeterminada**: dónde empieza el selector de carpetas
  cuando creas un servidor.
- **Cerrar en lugar de minimizar**: el botón ✕ oculta la app en la bandeja del
  sistema. Sal desde el menú de la bandeja.
- **Iniciar con el sistema**: abre la app al encender el equipo. Solo se registra
  en las compilaciones instaladas.
- **Notificaciones**: interruptores de escritorio para servidores, jugadores y
  copias de seguridad, más la configuración de correo. Consulta
  [Notificaciones](Notifications).

## Apariencia

- **Tema**: oscuro o claro.
- **Idioma**: Español o English. La app sigue el idioma del sistema en el primer
  arranque.
- **Tamaño de la interfaz**: 100 %, 125 % o 150 %.

## Copias de seguridad

- **Carpeta de copias de seguridad**: destino que usan los servidores sin carpeta
  propia.
- **Conservar solo las últimas copias**: sin límite, 5, 10, 20 o 50.
- **Nivel de compresión**: Rápida, Normal o Máxima.

Consulta [Copias de seguridad](Backups).

## Servidores

Valores predeterminados que se aplican a los servidores nuevos:

- **RAM predeterminada (MB)**.
- **Java predeterminado**: ruta que se usa cuando un servidor no tiene un Java
  propio.
- **Argumentos JVM predeterminados**: se aplican cuando un servidor no tiene
  ninguno.
- **Aceptar el EULA automáticamente**: crea `eula.txt` en el primer arranque en
  lugar de preguntar.

Ajustes del historial:

- **Retención de muestras (días)**: historial de CPU/RAM por servidor (30 por
  defecto).
- **Retención de eventos (días)**: eventos y totales de jugadores (730 por
  defecto).

## Privacidad y datos

- **Enviar datos anónimos**: interruptor de telemetría. Desactivado por defecto.
- **Borrar eventos de uso**: elimina los eventos guardados sin cambiar el
  interruptor.
- **Exportar todos los datos**: guarda servidores, ajustes y estadísticas en un
  archivo JSON. Los secretos como la contraseña SMTP se ocultan salvo que
  confirmes explícitamente que quieres incluirlos.
- **Importar datos**: sustituye los datos actuales por una copia exportada por
  esta app. El archivo se valida y primero se crea una copia de los datos
  actuales.
- **Ver política de privacidad**: abre el resumen dentro de la app de
  [`PRIVACY.md`](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/PRIVACY.md).

## Información

- **Versión instalada**, **Java** y **plataforma**.
- **Buscar actualizaciones** y el panel **Actualizaciones**.
- **Errores**: los últimos informes de error locales y **Borrar errores**.

Consulta [Actualizaciones](Updates) y [Privacidad y datos](Privacy-and-Data).

## Dónde viven los ajustes

Todas las preferencias son filas de `app.db`:

| Plataforma | Ubicación |
| --- | --- |
| Windows | `%APPDATA%\minecraft-local-server-app\app.db` |
| Linux | `~/.config/minecraft-local-server-app/app.db` |

Usa **Exportar todos los datos** antes de cambiar de equipo y después **Importar
datos** en el nuevo.
