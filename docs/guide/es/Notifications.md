# Notificaciones

La app puede avisarte en el escritorio y por correo de lo que ocurre en tus
servidores.

## Notificaciones de escritorio

Los interruptores globales están en **Ajustes → General → Notificaciones**:

- **Servidores**: arrancado, detenido, caído o reiniciado.
- **Jugadores**: un jugador entra o sale.
- **Copias de seguridad**: se crea una copia.

Cada servidor también tiene una pestaña **Notificaciones** con su historial
reciente. Puedes borrar ese historial sin afectar a los ajustes globales.

En Linux, las notificaciones de escritorio necesitan un servicio de
notificaciones. El paquete `.deb` declara `libnotify4`; la mayoría de entornos de
escritorio ya incluyen uno.

## Notificaciones por correo

El correo se configura en **Ajustes → General → Notificaciones → Notificaciones
por correo**.

1. Activa **Enviar por correo**.
2. Rellena los ajustes SMTP:
   - **Servidor SMTP** y **Puerto SMTP**. Los valores habituales son `587` con
     STARTTLS o `465` con SSL/TLS.
   - **SSL/TLS seguro**: actívalo para el puerto `465` y desactívalo para el
     `587`.
   - **Usuario SMTP** y **Contraseña SMTP**. Muchos proveedores exigen una
     **contraseña específica de la aplicación** en lugar de la contraseña normal
     de tu cuenta.
   - **De** y **Para**. Separa varios destinatarios con comas.
3. Elige qué eventos se envían por correo: servidores, jugadores y/o copias de
   seguridad.
4. Pulsa **Guardar ajustes**.
5. Pulsa **Enviar prueba** para verificar la configuración.

Si la prueba falla, revisa el host, el puerto, la opción TLS y las credenciales.
Algunos proveedores bloquean el SMTP de aplicaciones desconocidas o exigen una
contraseña específica de la aplicación.

### Nota de seguridad

La contraseña SMTP se guarda en tu `app.db` local, junto al resto de datos de la
app. No se sube a ningún sitio. Trata una copia de ese archivo como información
sensible y usa una contraseña específica de la aplicación que puedas revocar.

Las exportaciones creadas desde **Ajustes → Privacidad y datos → Exportar todos
los datos** ocultan por defecto secretos como la contraseña SMTP. Incluirlos
requiere una confirmación explícita.

## Eventos que verás

- Servidor arrancado, detenido, caído o reiniciado.
- Un jugador entra o sale (si está activado).
- Se ha creado una copia de seguridad.
- Inicio y fin de las horas muertas (se muestra en el historial del servidor).
