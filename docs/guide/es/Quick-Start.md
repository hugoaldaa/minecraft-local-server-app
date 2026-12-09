# Inicio rápido

Esta página crea tu primer servidor desde cero en unos minutos.

## 1. Instala Java

Instala un JRE compatible con la versión de Minecraft que quieras jugar:

- Java 8 para 1.16.5 y anteriores.
- Java 17 para 1.17–1.20.4.
- Java 21 para 1.20.5 y posteriores.

La app detecta la versión de Java y te avisa antes de instalar un servidor si la
versión seleccionada necesita un Java más reciente.

## 2. Añade un servidor

1. Abre la app y pulsa **+ Añadir servidor**.
2. Elige **Descargar servidor** para que la app lo instale por ti, o **Ya tengo
   el .jar** para usar un archivo existente.

## 3. Descarga un servidor (recomendado)

En la pestaña **Descargar servidor**:

1. Elige una **variante**: Vanilla, Paper, Fabric o Forge.
2. Elige una **versión** de la lista.
3. Elige la **carpeta de instalación**. La app muestra la ruta exacta que va a
   crear.
4. Pulsa **Descargar e instalar**.

Las descargas muestran el progreso y se pueden cancelar. Los builds de Paper se
verifican con SHA-256 cuando PaperMC publica una suma de comprobación. Forge 1.17
y posteriores ejecuta el instalador oficial y después arranca el servidor con los
archivos de argumentos que genera.

> **Aviso de Java:** si la versión seleccionada necesita un Java más reciente que
> el detectado, el diálogo muestra un aviso como «Esta versión necesita Java 21 o
> superior (tienes 17)». Instala el Java nuevo antes de arrancar el servidor.

## 4. Termina la configuración del servidor

Rellena:

- **Nombre**: cómo aparece el servidor en la app.
- **RAM mínima / RAM máxima** en MB. Un punto de partida habitual es 1024–4096 MB.
- **Ruta de Java** (opcional): déjala vacía para usar la predeterminada.
- **Argumentos JVM adicionales** (opcional).

Pulsa **Guardar ajustes**. El servidor aparece en **Mis servidores**.

## 5. Arranca el servidor

1. Pulsa **Iniciar** en la tarjeta del servidor.
2. El primer arranque de un servidor Vanilla/Paper te pide aceptar el EULA de
   Minecraft. Al aceptarlo se crea `eula.txt` en la carpeta del servidor. Puedes
   hacerlo automático en **Ajustes → Servidores → Aceptar el EULA
   automáticamente**.
3. Sigue el arranque en la pestaña **Consola**. Cuando el servidor esté listo,
   mostrará **En línea** y la consola imprimirá la línea «Done» habitual.

## 6. Conéctate al servidor

Conéctate desde Minecraft usando `localhost` (o `127.0.0.1`) como dirección del
servidor. El puerto predeterminado es `25565` salvo que hayas cambiado
`server-port` en `server.properties`.

Si quieres que entren amigos de tu red, permite el puerto en el cortafuegos y
dales tu dirección IP local. La app comprueba si el puerto ya está ocupado antes
de arrancar un servidor.

## 7. Detén el servidor de forma segura

Pulsa **Detener** y espera a que el servidor se apague. La app pregunta antes de
cerrarse si hay servidores en marcha y los detiene primero.

## Siguientes pasos

- Configura copias de seguridad automáticas: [Copias de seguridad](Backups).
- Aprende a usar la consola, los jugadores y las listas: [Gestión del servidor](Server-Management).
- Programa reinicios u horas muertas: [Gestión del servidor → Reinicios programados](Server-Management#reinicios-programados)
  y [Gestión del servidor → Horas muertas](Server-Management#horas-muertas).
- Protege tus datos: [Privacidad y datos](Privacy-and-Data).
