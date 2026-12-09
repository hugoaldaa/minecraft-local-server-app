# Solución de problemas

## El servidor no arranca

Comprueba, en este orden:

1. **Java**: la versión debe coincidir con la de Minecraft — Java 8 para 1.16.5
   y anteriores, Java 17 para 1.17–1.20.4 y Java 21 para 1.20.5 y posteriores.
   Instala el JRE correcto y, si hace falta, indica su ruta en **Configuración →
   Ruta de Java**.
2. **EULA**: Vanilla y Paper se niegan a arrancar hasta que existe `eula.txt`.
   Acepta el aviso en el primer arranque o activa **Ajustes → Servidores →
   Aceptar el EULA automáticamente**.
3. **Puerto ocupado**: otro servidor o programa ya usa el puerto. Cambia
   `server-port` en **Propiedades** o detén el otro proceso. La app lo comprueba
   antes de arrancar y se niega con un mensaje claro.
4. **Memoria**: si el servidor se cae inmediatamente con un error de memoria,
   sube la **RAM máxima** en **Configuración** (y asegúrate de que el equipo tiene
   memoria libre suficiente).
5. **Ruta del JAR**: puede que el archivo se haya movido o borrado. Actualízala en
   **Configuración**.

La app escribe un diagnóstico en lenguaje claro para las caídas habituales e
intenta hasta 3 reinicios automáticos.

## La tarjeta del servidor dice «Externo»

El JAR se arrancó fuera de la app, así que la app ve el proceso pero no puede
conectarse a su consola. Detenlo desde su terminal y arráncalo desde la app.

## La consola no muestra nada

- Asegúrate de que el servidor está **En línea**, no arrancando todavía.
- Si está **Externo**, la consola está desconectada a propósito.
- Algunos servidores tardan en imprimir las primeras líneas; mira la pestaña
  **Consola**.

## El primer arranque pregunta por el EULA cada vez

Acéptalo una vez o activa **Ajustes → Servidores → Aceptar el EULA
automáticamente**. Si la carpeta del servidor es de solo lectura, la app no puede
crear `eula.txt`.

## Los jugadores no pueden conectarse

- Usa `localhost` o `127.0.0.1` en el mismo equipo.
- En una red local, usa la IP local del host y permite el puerto en el
  cortafuegos.
- Revisa `server-port`, `online-mode` y `white-list` en **Propiedades**.
- Una whitelist activada pero vacía bloquea a todo el mundo.

## Falló una restauración de copia

- Detén primero el servidor: restaurar sobrescribe los archivos actuales.
- La app rechaza los archivos con rutas inseguras (zip-slip) y conserva los
  archivos actuales si la extracción falla.
- Si el ZIP está dañado, prueba otra copia. Las copias están en la carpeta que se
  muestra en **Copias de seguridad** / **Ajustes → Copias de seguridad**.

## No aparecen las notificaciones de escritorio

- Revisa los interruptores globales en **Ajustes → General → Notificaciones**.
- Revisa los ajustes de notificaciones de tu sistema y el modo No molestar.
- En Linux, el entorno de escritorio necesita un servicio de notificaciones (el
  `.deb` depende de `libnotify4`).

## Falla la prueba de correo

- Verifica el host y el puerto SMTP: normalmente `587` con STARTTLS o `465` con
  SSL/TLS.
- Activa **SSL/TLS seguro** para `465` y desactívalo para `587`.
- Muchos proveedores exigen una **contraseña específica de la aplicación**.
- Algunas redes y proveedores bloquean el SMTP; prueba otra red.

## Actualizaciones

- «Las comprobaciones automáticas solo funcionan en la app instalada»: ejecuta la
  compilación empaquetada, no `npm start`.
- El `.deb` no se actualiza solo; usa tu gestor de paquetes.
- Siempre puedes instalar la última versión manualmente desde la
  [página de versiones](https://github.com/hugoaldaa/minecraft-local-server-app/releases/latest).
- El instalador de Windows aún no está firmado digitalmente; verifica el hash
  SHA-256 antes de ejecutarlo.

## ¿Dónde están los registros?

- Pestaña **Consola**: salida del servidor en vivo.
- **Ajustes → Información → Errores**: informes de caídas recientes de la app.
- Carpeta del servidor: `logs/latest.log` es el registro del servidor de
  Minecraft.
- Carpeta de datos de la app:
  - Windows: `%APPDATA%\minecraft-local-server-app`
  - Linux: `~/.config/minecraft-local-server-app`

## Reiniciar la app sin perder los servidores

Usa primero **Ajustes → Privacidad y datos → Exportar todos los datos**. Para
empezar con una base de datos limpia, cierra la app y renombra `app.db` (y sus
archivos `-wal`/`-shm`) en la carpeta de datos. La app creará una nueva en el
siguiente arranque. Las carpetas de servidores y las copias de seguridad no se
tocan, pero la app dejará de listarlas hasta que las vuelvas a añadir.

## ¿Sigues atascado?

Abre una incidencia en
<https://github.com/hugoaldaa/minecraft-local-server-app/issues> con:

- Versión de la app (**Ajustes → Información**).
- Sistema operativo y versión, y versión de Java.
- Pasos para reproducirlo, resultado esperado y resultado real.
- Salida de consola o texto de error relevante, **sin datos personales**.

Para problemas de seguridad, sigue la
[política de seguridad](https://github.com/hugoaldaa/minecraft-local-server-app/blob/main/SECURITY.md)
en lugar de abrir una incidencia pública.
