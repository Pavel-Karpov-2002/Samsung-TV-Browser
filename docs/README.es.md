# Horizon para Samsung Smart TV

[English](../README.md) · [Русский](README.ru.md) · **Español** · [Polski](README.pl.md) · [Türkçe](README.tr.md)

Navegador para Samsung Smart TV con Tizen 6.0–6.5, pensado para el mando a distancia. El primer modelo de referencia es el Samsung UE65BU8000UXCE con Tizen 6.5.

## Capturas de pantalla

| Página de inicio | Ajustes |
| --- | --- |
| ![Página de inicio](screenshots/01-start.jpg) | ![Ajustes](screenshots/02-settings.jpg) |

| Teclado | Sitio abierto |
| --- | --- |
| ![Teclado](screenshots/03-keyboard.jpg) | ![Sitio abierto](screenshots/04-website.jpg) |

Las cuatro imágenes se capturaron en la vista previa de escritorio. En la tercera se muestra el teclado de escritorio de Horizon. La aplicación para TV abre el teclado del sistema de Tizen. La última combina la barra de Horizon con una página cargada en Chromium. [Artículo de Wikipedia](https://en.wikipedia.org/wiki/Madeira) · [Autores del artículo](https://en.wikipedia.org/w/index.php?title=Madeira&action=history) · [Licencia del texto CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## Controles

- Mueve el foco con las flechas y selecciona con **OK**. Al abrir la barra de direcciones, la búsqueda o cualquier otro campo de texto, aparece el teclado de Tizen con la configuración del televisor.
- **Micrófono** abre ese mismo teclado. Si se admite el dictado, mantén pulsado el micrófono del Smart Remote, habla, suelta el botón y selecciona **Listo**. Revisa el texto antes de buscar.
- Activa el puntero para moverlo con las flechas y hacer clic con **OK**. Los bordes de la página permiten desplazarse. Los botones de canal, si están disponibles, desplazan más rápido. Pulsa **Atrás** para volver a la barra.
- Puedes ocultar la barra con el modo de pantalla completa, también desde un reproductor compatible. Pulsa **Atrás** para recuperarla.
- Guarda y abre grupos de pestañas desde el botón de carpetas. La aplicación guarda las pestañas, las carpetas, los favoritos y los ajustes.
- La página de inicio incluye YouTube y Gmail. Ajusta de 1 a 8 columnas, de 1 a 5 filas y uno de cinco niveles de velocidad del puntero. Las fichas sobrantes aparecen en otras páginas.
- En los ajustes puedes elegir el idioma, el buscador, la ciudad para el tiempo, el fondo y el tamaño de los elementos. Las fotos propias requieren el selector de archivos del TV. La interfaz está disponible en inglés, ruso, español, polaco y turco.
- El bloqueo de anuncios está activado de forma predeterminada. Se puede cambiar en **Ajustes → Bloqueo de anuncios**. Si el televisor admite la interceptación de red, el filtro bloquea solicitudes a direcciones publicitarias conocidas y oculta espacios de anuncios habituales. Pueden seguir apareciendo anuncios dentro del vídeo. Recarga la página para volver a solicitar recursos ya bloqueados.

## Sitios web y vídeo

Los sitios se cargan como páginas de nivel superior en el WebView nativo de Tizen. La interfaz se ejecuta en una vista local separada. El puente de la interfaz solo está disponible en esa vista.

Horizon mantiene un solo sitio en memoria. Al cambiar de pestaña, libera la página anterior y detiene su vídeo. Al volver, carga la dirección guardada. La posición de desplazamiento, el texto sin guardar y el punto de reproducción dependen del sitio. La reproducción usa el sistema multimedia del televisor. La resolución, los códecs y el DRM dependen del sitio y del firmware.

## Descarga e instalación

Descarga el TPK precompilado desde GitHub Releases. Puedes instalarlo sin compilar el proyecto. [Descargar Horizon 0.2.2 (.tpk)](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser/releases/download/v0.2.2/Horizon-0.2.2.tpk)

Para instalarlo, activa el modo de desarrollador y crea un perfil de firma de Samsung que incluya el identificador de tu TV. Vuelve a firmar el archivo descargado con ese perfil e instálalo en un televisor compatible. Los comandos usan las herramientas de Tizen SDK.

```powershell
tz pack -b Horizon-0.2.2.tpk -o Horizon-0.2.2-signed.tpk -t tpk -s PROFILE_NAME -p PATH_TO_PROFILES_XML
sdb connect TV_IP:26101
sdb install Horizon-0.2.2-signed.tpk
```

## Compilación desde el código fuente

En Windows con .NET Core SDK 3.1 y Tizen Studio:

```powershell
dotnet build native/Horizon.csproj -c Release /p:TizenCreateTpkOnBuild=true
```

Firma e instala el TPK generado con los comandos del apartado anterior.

Abre `ui/index.html` en un ordenador para ver la interfaz. Los sitios se abren en otra pestaña de escritorio. Comprueba en un televisor real el teclado del sistema, el dictado, la compatibilidad con los sitios y la reproducción de vídeo.

## Créditos

[Créditos](../README.md#credits)
