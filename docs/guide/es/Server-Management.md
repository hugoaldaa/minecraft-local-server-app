# Gestión del servidor

Abre un servidor desde **Mis servidores** para acceder a sus pestañas: Consola,
Jugadores, Listas, Estadísticas, Copias de seguridad, Notificaciones, Horas
muertas, Propiedades y Configuración.

## Consola

- Muestra la salida del servidor en vivo y te permite escribir comandos de
  Minecraft.
- Guarda un historial de comandos que puedes recuperar.
- El arranque y la parada del servidor también se registran aquí.
- Si un servidor se arrancó **fuera de la app**, la tarjeta muestra **Externo** y
  la consola no está conectada. Detenlo desde su terminal o reinícialo desde la
  app para volver a gestionarlo.

## Jugadores

La pestaña **Jugadores** lista los jugadores conectados y acciones rápidas como
**expulsar**, **banear**, **op** y **modo de juego**. Las acciones se envían a
través de la consola del servidor, así que el servidor debe estar en marcha.

## Listas

La pestaña **Listas** edita la whitelist, la banlist y la lista de ops.

- Cuando el servidor está **en marcha**, los cambios se envían mediante comandos
  de consola para que Vanilla resuelva los UUID y los guarde él mismo.
- Cuando el servidor está **detenido**, la app edita los archivos de lista
  directamente y completa los UUID sin conexión cuando hace falta.
- Las entradas se identifican por nombre/UUID, no por su posición en la lista.

## Propiedades

**Propiedades** edita `server.properties` con un formulario. La app conserva los
comentarios, el orden de las claves y las claves desconocidas, y solo sustituye
los valores que cambias. Reinicia el servidor para aplicar los cambios.

Algunas propiedades útiles:

| Propiedad | Significado |
| --- | --- |
| `server-port` | Puerto en el que escucha el servidor (por defecto `25565`). |
| `motd` | Mensaje que se muestra en la lista multijugador. |
| `max-players` | Número máximo de jugadores. |
| `online-mode` | Verifica las cuentas con Mojang. Déjalo en `true` salvo que sepas por qué. |
| `view-distance` | Distancia de chunks que se envía a los clientes; afecta a la CPU y la RAM. |
| `difficulty` | `peaceful`, `easy`, `normal` o `hard`. |

## Configuración

**Configuración** cambia el propio servidor:

- Nombre, archivo JAR y ruta de Java.
- RAM mínima y máxima.
- Argumentos JVM adicionales.
- **Eliminar servidor**: lo quita de la app únicamente. **Los archivos del
  servidor no se borran.** Elimina la carpeta tú mismo si quieres recuperar el
  espacio.

Detén el servidor antes de eliminarlo de la app.

## Reinicios programados

Los reinicios programados están en la pestaña **Copias de seguridad** y se
configuran por servidor.

- Activa **Reiniciar automáticamente**.
- Elige cada **6 horas**, **12 horas** o **una vez al día**, con una hora para la
  opción diaria.
- Configura los avisos por chat en **Minutos de aviso** (por defecto `5, 1`,
  hasta 6 valores entre 1 y 120). Los avisos se envían al chat del servidor antes
  del mantenimiento.

Si coinciden una copia de seguridad y un reinicio, la app detiene el servidor,
crea la copia con el servidor apagado y lo vuelve a arrancar. Es el orden más
seguro para tu mundo.

## Horas muertas

**Horas muertas** define franjas horarias en las que el servidor debe estar
apagado (por ejemplo, de `02:00` a `08:00`).

- Añade hasta **8 franjas** por servidor.
- El servidor se apaga al empezar cada franja y se vuelve a arrancar cuando
  termina.
- Si hay jugadores conectados cuando empieza una franja, el servidor **espera a
  que se desconecte el último jugador** y entonces se apaga.
- La pestaña muestra la próxima franja y si está en curso o esperando jugadores.

El servidor debe seguir en marcha para que se apliquen las horas muertas; la app
no arranca un servidor solo para apagarlo.

## Comprobación de puertos y diagnóstico de caídas

- Antes de arrancar, la app comprueba si el puerto configurado ya está en uso y
  se niega a arrancar si otro proceso lo ocupa.
- Si un servidor se cae, la app intenta reiniciarlo hasta **3 veces** y ofrece un
  diagnóstico en lenguaje claro de las causas habituales: versión de Java
  incorrecta, puerto ocupado, memoria insuficiente o EULA no aceptado.
- Los detalles de la caída y los errores recientes se guardan en local y se ven
  en **Ajustes → Información → Errores**.

## Cerrar la app

Si hay servidores en marcha, al cerrar la app se pide confirmación y se detienen
primero para guardar los mundos correctamente. Si **Cerrar en lugar de minimizar**
está activado en **Ajustes → General**, el botón ✕ oculta la app en la bandeja
del sistema; usa **Salir** en el menú de la bandeja para cerrarla.
