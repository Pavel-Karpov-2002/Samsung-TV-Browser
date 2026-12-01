# Horizon dla Samsung Smart TV

[English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md) · **Polski** · [Türkçe](README.tr.md)

Przeglądarka dla Samsung Smart TV z Tizen 6.0–6.5, obsługiwana pilotem. Pierwszym modelem docelowym jest Samsung UE65BU8000UXCE z Tizen 6.5.

## Zrzuty ekranu

| Strona startowa | Ustawienia |
| --- | --- |
| ![Strona startowa](screenshots/01-start.jpg) | ![Ustawienia](screenshots/02-settings.jpg) |

| Klawiatura | Otwarta strona |
| --- | --- |
| ![Klawiatura](screenshots/03-keyboard.jpg) | ![Otwarta strona](screenshots/04-website.jpg) |

Wszystkie zrzuty pochodzą z podglądu na komputerze. Trzeci przedstawia klawiaturę tego podglądu. Aplikacja na telewizorze otwiera klawiaturę systemową Tizen. Ostatni zrzut łączy pasek Horizon ze stroną załadowaną w Chromium. [Artykuł w Wikipedii](https://en.wikipedia.org/wiki/Madeira) · [Autorzy artykułu](https://en.wikipedia.org/w/index.php?title=Madeira&action=history) · [Licencja tekstu CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## Sterowanie

- Strzałki przesuwają fokus, a **OK** wybiera element. Otwarcie paska adresu, wyszukiwania lub innego pola tekstowego uruchamia klawiaturę Tizen. Jej układy zależą od ustawień telewizora.
- Przycisk **Mikrofon** otwiera tę samą klawiaturę. Jeśli dyktowanie jest dostępne, przytrzymaj mikrofon na pilocie Smart Remote, powiedz tekst, zwolnij przycisk i wybierz **Gotowe**. Przed wyszukiwaniem możesz sprawdzić tekst.
- W trybie kursora strzałki przesuwają wskaźnik, **OK** klika, a krawędź strony przewija. Przyciski kanałów, jeśli są dostępne, przewijają większymi krokami. **Wstecz** przywraca pasek.
- Tryb pełnoekranowy ukrywa pasek. Może go również włączyć odtwarzacz wideo. Naciśnij **Wstecz**, aby wrócić do paska.
- Przycisk folderu zapisuje i ponownie otwiera zestawy kart. Aplikacja zapisuje karty, foldery, ulubione i ustawienia.
- Na stronie startowej są YouTube i Gmail. Możesz wybrać 1–8 kolumn, 1–5 wierszy i jeden z pięciu poziomów szybkości kursora. Dodatkowe kafelki trafiają na kolejne strony.
- W ustawieniach można zmienić język, wyszukiwarkę, miasto prognozy pogody, tło i rozmiary elementów. Własne zdjęcia wymagają systemowego wyboru plików. Interfejs obsługuje angielski, rosyjski, hiszpański, polski i turecki.
- Blokowanie reklam jest domyślnie włączone. Zmień je w **Ustawienia → Blokowanie reklam**. Jeśli telewizor obsługuje przechwytywanie żądań, filtr blokuje znane adresy reklamowe i ukrywa typowe pola reklam. Reklamy w strumieniu wideo mogą nadal się pojawiać. Odśwież stronę, aby ponowić zablokowane żądania.

## Strony i wideo

Strony działają w natywnym WebView Tizen jako strony najwyższego poziomu. Interfejs działa w oddzielnym lokalnym widoku. Tylko ten widok ma dostęp do mostu aplikacji.

Horizon przechowuje w pamięci jedną stronę. Zmiana karty usuwa poprzednią stronę z pamięci i zatrzymuje jej film. Powrót wczytuje zapisany adres. Pozycja przewijania, niezapisany tekst i pozycja odtwarzania zależą od tego, co odtworzy witryna. Odtwarzanie korzysta z mechanizmów multimedialnych telewizora. Rozdzielczość, kodeki i DRM zależą od witryny oraz oprogramowania telewizora.

## Pobieranie i instalacja

Pobierz gotowy pakiet TPK z GitHub Releases. Instalacja nie wymaga kompilowania projektu. [Pobierz Horizon 0.2.2 (.tpk)](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser/releases/download/v0.2.2/Horizon-0.2.2.tpk)

Aby zainstalować aplikację, włącz tryb deweloperski i utwórz profil podpisywania Samsung z identyfikatorem telewizora. Podpisz pobrany plik tym profilem i zainstaluj go na zgodnym telewizorze. Poniższe polecenia wykorzystują narzędzia Tizen SDK.

```powershell
tz pack -b Horizon-0.2.2.tpk -o Horizon-0.2.2-signed.tpk -t tpk -s PROFILE_NAME -p PATH_TO_PROFILES_XML
sdb connect TV_IP:26101
sdb install Horizon-0.2.2-signed.tpk
```

## Kompilacja z kodu źródłowego

Na Windows z .NET Core SDK 3.1 i Tizen Studio:

```powershell
dotnet build native/Horizon.csproj -c Release /p:TizenCreateTpkOnBuild=true
```

Podpisz i zainstaluj utworzony TPK poleceniami z poprzedniej sekcji.

Aby uruchomić podgląd na komputerze, otwórz `ui/index.html`. Strony otwierają się w osobnej karcie. Klawiaturę systemową, dyktowanie, zgodność stron i wideo sprawdź na telewizorze.

## Źródła i licencje

[Źródła i licencje](../README.md#credits)
