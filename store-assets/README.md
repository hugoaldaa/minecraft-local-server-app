# Imágenes para la ficha de Microsoft Store

Esta carpeta contiene las imágenes que se suben a **Partner Center → Store
listing** para el producto MSIX. Los PNG están ignorados por Git: se regeneran
con los scripts del repo.

## Contenido

```
store-assets/
├─ screenshots/
│  ├─ en/01-servers.png … 07-settings.png   (1920×1080)
│  └─ es/01-servers.png … 07-settings.png   (1920×1080)
└─ logos/
   ├─ app-tile-300.png          300×300    (1:1 App tile icon)
   ├─ box-art-1080.png          1080×1080  (1:1 Box art, opcional en apps)
   ├─ poster-720x1080.png       720×1080   (2:3 Poster art, opcional en apps)
   └─ super-hero-1920x1080.png  1920×1080  (16:9 Super hero art)
```

## Qué pide la Store para apps MSIX

Según [App screenshots, images, and trailers for MSIX apps](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/screenshots-and-images):

| Imagen | Tamaño | ¿Obligatoria? |
| --- | --- | --- |
| Screenshot de escritorio | 1366×768 o mayor (hasta 4K) | Sí, al menos 1; se recomiendan 4–10 |
| 1:1 App tile icon | 300×300 | Recomendada |
| 2:3 Poster art | 720×1080 o 1440×2160 | Solo juegos; opcional en apps |
| 1:1 Box art | 1080×1080 o 2160×2160 | Solo juegos; opcional en apps |
| 16:9 Super hero art | 1920×1080 o 3840×2160 | Recomendada; **sin texto** |

> Corrección respecto a la idea inicial: el **box art 1080×1080 no es
> obligatorio para apps**. La imagen obligatoria/recomendada para apps es el
> **tile icon de 300×300**. Aun así se genera el box art por si la interfaz de
> Partner Center lo muestra.

Las capturas se suben **por idioma**: el listado `en` y el listado `es` tienen
su propio conjunto. Se pueden usar las mismas imágenes en ambos, pero aquí ya
están localizadas.

## Regenerar

```powershell
npm run store:art          # logos a partir de assets/store-logo-300.png
npm run store:screenshots  # capturas reales de la app a 1920×1080
```

`store:screenshots` arranca Electron en modo desarrollo con el protocolo DevTools
(CDP), cambia el idioma en memoria, navega por las pantallas y captura:

1. Lista de servidores
2. Consola
3. Estadísticas
4. Backups
5. Ajustes del servidor
6. Jugadores
7. Ajustes globales

La app debe estar cerrada: si hay otra instancia, el *single-instance lock*
cierra la que arranca el script.

## Dónde subir cada cosa en Partner Center

- **Store listing → Screenshots (Desktop)** → `screenshots/en/*.png` para el
  listado inglés y `screenshots/es/*.png` para el español. Orden 01 → 07.
- **Store listing → Store logos → 1:1 App tile icon** →
  `logos/app-tile-300.png`.
- **Store logos → 2:3 Poster art / 1:1 Box art** → opcionales; puedes usar
  `poster-720x1080.png` y `box-art-1080.png`.
- **16:9 Super hero art** → `logos/super-hero-1920x1080.png` (sin texto).

## Reglas de contenido

- PNG reales (no renombrar JPG a `.png`).
- Máximo 50 MB por imagen.
- Sin logos de terceros, marcas ajenas ni mensajes promocionales superpuestos.
- El texto importante debe quedar en los dos tercios superiores: la Store puede
  poner overlays en el tercio inferior.
- Las capturas deben mostrar la versión actual de la app.
