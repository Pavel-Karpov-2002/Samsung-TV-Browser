# Horizon for Samsung Smart TV

**English** · [Русский](docs/README.ru.md) · [Español](docs/README.es.md) · [Polski](docs/README.pl.md) · [Türkçe](docs/README.tr.md)

A remote-friendly browser for Samsung Smart TV on Tizen 6.0–6.5. The initial target is the Samsung UE65BU8000UXCE running Tizen 6.5.

## Screenshots

| Start page | Settings |
| --- | --- |
| ![Start page](docs/screenshots/01-start.jpg) | ![Settings](docs/screenshots/02-settings.jpg) |

| Keyboard | Open website |
| --- | --- |
| ![Keyboard](docs/screenshots/03-keyboard.jpg) | ![Open website](docs/screenshots/04-website.jpg) |

All four images are desktop previews. The keyboard image shows Horizon’s desktop keyboard. The TV app opens the Tizen system keyboard. The website preview combines Horizon’s toolbar with a live web page captured in desktop Chromium. [Wikipedia article](https://en.wikipedia.org/wiki/Madeira) · [Article contributors](https://en.wikipedia.org/w/index.php?title=Madeira&action=history) · [Article text license CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## Controls

- Use the arrow buttons to move focus and **OK** to select. Open the address bar, search box, or any of the browser’s text fields to type with the Tizen system keyboard. Its layouts follow the TV’s settings.
- The **Microphone** button opens the same system keyboard. Where dictation is supported, hold the microphone button on the Smart Remote, speak, release, and select **Done**. Horizon puts the result in the field for review before you search.
- Select the pointer button to move the cursor with the arrow buttons and click with **OK**. Move to the edge of the page to scroll. **Back** returns to the toolbar. On remotes with channel buttons, those buttons scroll in larger steps in pointer mode.
- Use the full-screen button to hide the toolbar. The video player can also enter full screen. Press **Back** to return to the toolbar.
- Use the folder button to save and reopen sets of tabs. Tabs, folders, favorites, and settings are stored in the app.
- The start page begins with YouTube and Gmail. You can edit tiles and choose 1–8 columns, 1–5 rows, and one of five pointer speeds. Extra tiles appear on additional pages.
- Settings also cover the interface language, search engine, weather city, background, and element sizes. Custom photos use the TV’s file picker where available. Horizon’s interface supports English, Russian, Spanish, Polish, and Turkish.
- Ad blocking starts enabled. Use **Settings → Ad blocking** to switch it off or back on. It filters known advertising endpoints when the TV supports network interception and hides common ad slots. In-stream ads may still appear. Reload the page to retry requests that were already blocked.

## Websites and video

Websites load as top-level pages in Tizen’s native WebView. The browser interface runs in a separate local view. The interface bridge is available only in the local view.

Horizon keeps one website in memory. When you switch tabs, it releases the previous page and stops its video. Returning to a tab reloads its saved address. Scroll position, unsaved text, and playback position depend on what the website restores. Playback uses the TV’s media stack. Resolution, codec support, and DRM depend on the site and TV firmware.

## Download and install

Download the prebuilt TPK from GitHub Releases. You can install it without compiling the project. [Download Horizon 0.2.2 (.tpk)](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser/releases/download/v0.2.2/Horizon-0.2.2.tpk)

For sideloading, enable Developer Mode and create a Samsung signing profile that includes your TV’s device ID. Re-sign the downloaded file with that profile, then install it on a compatible TV. The commands below use the Tizen SDK tools.

```powershell
tz pack -b Horizon-0.2.2.tpk -o Horizon-0.2.2-signed.tpk -t tpk -s PROFILE_NAME -p PATH_TO_PROFILES_XML
sdb connect TV_IP:26101
sdb install Horizon-0.2.2-signed.tpk
```

## Build from source

On Windows with .NET Core SDK 3.1 and Tizen Studio:

```powershell
dotnet build native/Horizon.csproj -c Release /p:TizenCreateTpkOnBuild=true
```

Sign and install the generated TPK using the commands above.

Open `ui/index.html` on a computer to preview the interface. Sites open in a separate desktop browser tab. Use a physical TV to verify the system keyboard, Smart Remote dictation, website compatibility, and video playback.

## Credits

- Chromium/EFL initialization and pointer handling use the approach from [Overscan](https://github.com/Apps2Samsung/Overscan). See [third-party notices](THIRD-PARTY-NOTICES.txt).
- The background photos are by [Reinaldo Photography](https://unsplash.com/photos/an-aerial-view-of-an-island-in-the-middle-of-the-ocean-JYZ77pxXaTw) and [Colin Watts](https://unsplash.com/photos/green-trees-on-island-during-daytime-2FOO_-xcInA), under the [Unsplash License](https://unsplash.com/license).
- Temperature and city search use [Open-Meteo](https://open-meteo.com/).
- Engine and system keyboard details are in the [Samsung web engine specifications](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html) and the [TizenFX Entry API](https://samsung.github.io/TizenFX/API6/api/ElmSharp.Entry.html).
