# Actualizaciones

## Comprobaciones automáticas

Las compilaciones empaquetadas buscan actualizaciones poco después de arrancar y
después cada **4 horas**. Cuando existe una versión nueva, aparece un icono de
descarga en la barra de título y **Ajustes → Actualizaciones** muestra la versión
nueva y sus notas.

La app **no descarga ni instala nada por sí sola**. Tú decides cuándo.

## Instalar una actualización

1. Abre **Ajustes → Actualizaciones** (o pulsa el icono de descarga).
2. Pulsa **Descargar** y espera a la barra de progreso.
3. Pulsa **Instalar y reiniciar** para aplicarla.

La app se cierra, instala la versión nueva y vuelve a arrancar.

## ¿Qué compilaciones pueden actualizarse solas?

| Compilación | Actualizaciones desde la app |
| --- | --- |
| Instalador de Windows (`.exe`) | Sí |
| AppImage de Linux | Sí |
| Debian / Ubuntu `.deb` | No: actualiza con `sudo apt update && sudo apt upgrade` |
| Compilación de desarrollo (`npm start`) | No: la comprobación indica «solo funciona en la app instalada» |

## Instalación manual

Descarga el instalador más reciente desde la
[página de versiones](https://github.com/hugoaldaa/minecraft-local-server-app/releases/latest)
e instálalo sobre la versión actual. Tus servidores, ajustes y estadísticas
siguen en la carpeta de datos de la app.

## Verificar una actualización

Cada versión publica `SHA256SUMS` con los hashes de los instaladores. Verifica el
archivo antes de ejecutarlo, especialmente mientras la compilación de Windows no
esté firmada digitalmente:

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

```powershell
Get-FileHash .\Minecraft-Local-Server-Manager.exe -Algorithm SHA256
```

Consulta [Instalación → Verificar la descarga](Installation#verificar-la-descarga)
para ver el procedimiento completo.

## Solución de problemas

- **«Aún no comprobado»**: pulsa **Buscar actualizaciones**. Algunas
  compilaciones solo comprueban automáticamente cuando están empaquetadas.
- **La comprobación falla**: revisa tu conexión a internet e inténtalo de nuevo.
  Una comprobación automática fallida es silenciosa por diseño; una manual
  muestra un error.
- **La descarga falla**: vuelve a intentar la descarga. Siempre puedes instalar
  la versión manualmente desde la página de versiones.
- **Aviso de Windows SmartScreen**: el instalador aún no está firmado
  digitalmente. Verifica el hash SHA-256 antes de ejecutarlo.
