"use strict";

const languages = {
  ru: { name: "Русский", locale: "ru-RU", rows: ["ЙЦУКЕНГШЩЗХЪ", "ФЫВАПРОЛДЖЭ", "ЯЧСМИТЬБЮЁ"] },
  en: { name: "English", locale: "en-GB", rows: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"] },
  es: { name: "Español", locale: "es-ES", rows: ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM", "ÁÉÍÓÚÜ"] },
  pl: { name: "Polski", locale: "pl-PL", rows: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM", "ĄĆĘŁŃÓŚŹŻ"] },
  tr: { name: "Türkçe", locale: "tr-TR", rows: ["QWERTYUIOPĞÜ", "ASDFGHJKLŞİ", "ZXCVBNMÖÇ"] }
};

const keyboardLabels = {
  ru: { letters: "Буквы", symbols: "Цифры и символы", shift: "Регистр", clear: "Очистить", searchQuery: "Искать" },
  en: { letters: "Letters", symbols: "Numbers and symbols", shift: "Shift", clear: "Clear all", searchQuery: "Search" },
  es: { letters: "Letras", symbols: "Números y símbolos", shift: "Mayúsculas", clear: "Borrar todo", searchQuery: "Buscar" },
  pl: { letters: "Litery", symbols: "Cyfry i symbole", shift: "Wielkość liter", clear: "Wyczyść", searchQuery: "Szukaj" },
  tr: { letters: "Harfler", symbols: "Rakamlar ve simgeler", shift: "Büyük/küçük harf", clear: "Temizle", searchQuery: "Ara" }
};

const voiceLabels = {
  ru: {
    mic: "Микрофон", stop: "Остановить", listening: "Слушаю…", processing: "Распознаю речь…",
    remote: "На системной клавиатуре удерживайте кнопку микрофона на пульте, говорите и отпустите её. Затем выберите «Готово».",
    unavailable: "Голосовой ввод недоступен. Можно продолжить с экранной клавиатурой.",
    denied: "Разрешите доступ к микрофону в браузере.", noSpeech: "Речь не распознана. Попробуйте ещё раз.",
    keyboardUnavailable: "Системную клавиатуру открыть не удалось."
  },
  en: {
    mic: "Microphone", stop: "Stop listening", listening: "Listening…", processing: "Recognizing speech…",
    remote: "On the Samsung keyboard, hold the microphone button on the remote, speak, then release it. Select Done to return.",
    unavailable: "Voice input is unavailable. You can continue with the on-screen keyboard.",
    denied: "Allow microphone access in your browser.", noSpeech: "No speech was recognized. Try again.",
    keyboardUnavailable: "Could not open the system keyboard."
  },
  es: {
    mic: "Micrófono", stop: "Dejar de escuchar", listening: "Escuchando…", processing: "Reconociendo la voz…",
    remote: "En el teclado Samsung, mantén pulsado el micrófono del mando, habla y suéltalo. Selecciona Listo para volver.",
    unavailable: "La entrada por voz no está disponible. Puedes continuar con el teclado en pantalla.",
    denied: "Permite el acceso al micrófono en el navegador.", noSpeech: "No se reconoció la voz. Inténtalo de nuevo.",
    keyboardUnavailable: "No se pudo abrir el teclado del sistema."
  },
  pl: {
    mic: "Mikrofon", stop: "Zatrzymaj", listening: "Słucham…", processing: "Rozpoznaję mowę…",
    remote: "Na klawiaturze Samsung przytrzymaj przycisk mikrofonu na pilocie, mów, a potem go zwolnij. Wybierz Gotowe.",
    unavailable: "Wprowadzanie głosowe jest niedostępne. Możesz użyć klawiatury ekranowej.",
    denied: "Zezwól przeglądarce na dostęp do mikrofonu.", noSpeech: "Nie rozpoznano mowy. Spróbuj ponownie.",
    keyboardUnavailable: "Nie udało się otworzyć klawiatury systemowej."
  },
  tr: {
    mic: "Mikrofon", stop: "Dinlemeyi durdur", listening: "Dinleniyor…", processing: "Konuşma tanınıyor…",
    remote: "Samsung klavyesinde kumandanın mikrofon düğmesini basılı tutup konuşun, sonra bırakın. Dönmek için Bitti’yi seçin.",
    unavailable: "Sesli giriş kullanılamıyor. Ekran klavyesiyle devam edebilirsiniz.",
    denied: "Tarayıcının mikrofona erişmesine izin verin.", noSpeech: "Konuşma algılanmadı. Tekrar deneyin.",
    keyboardUnavailable: "Sistem klavyesi açılamadı."
  }
};

const translations = {
  ru: {
    folders: "Папки вкладок", newTab: "Новая вкладка", settings: "Настройки", back: "Назад",
    forward: "Вперёд", reload: "Обновить", home: "Стартовая", addFavorite: "В избранное",
    enterPage: "Перейти на страницу", fullscreen: "На весь экран", close: "Закрыть",
    addressHint: "Введите запрос или адрес", favorites: "Избранное", add: "Добавить",
    weather: "Выбрать город", weatherError: "Погода недоступна", edit: "Редактировать",
    name: "Название", address: "Адрес", color: "Цвет", iconUrl: "URL иконки", save: "Сохранить",
    remove: "Удалить", keyboard: "Клавиатура", open: "Открыть", invalid: "Проверьте адрес и название",
    tileSize: "Размер плиток", iconSize: "Размер иконок", searchSize: "Размер строки поиска",
    wallpaper: "Фоновая фотография", importImage: "Выбрать фото", custom: "Своя фотография",
    coast: "Побережье", mountain: "Горный склон", solid: "Тёмный фон", language: "Язык",
    engine: "Поисковик", small: "Маленький", medium: "Средний", large: "Большой",
    city: "Город для погоды", find: "Найти", noCities: "Город не найден", wait: "Поиск…",
    newFolder: "Название папки", saveFolder: "Сохранить открытые вкладки", noFolders: "Сохранённых папок пока нет",
    tabLimit: "Открыто максимальное число вкладок (12)", openError: "Страница не загрузилась",
    preview: "В предпросмотре сайт открывается в новой вкладке обычного браузера",
    imageError: "Не удалось открыть фотографию", saved: "Сохранено", deleteTitle: "Удалить «{name}»?",
    storageError: "Изменения не удалось сохранить", tileColumns: "Столбцы плиток", tileRows: "Строки плиток",
    cursorSpeed: "Скорость курсора мыши", slower: "Медленнее", faster: "Быстрее", previousTiles: "Предыдущая страница плиток",
    nextTiles: "Следующая страница плиток", layout: "Раскладка", space: "Пробел", erase: "Стереть символ",
    green: "Зелёный", blue: "Синий", violet: "Фиолетовый", red: "Красный",
    amber: "Янтарный", graphite: "Графитовый", plum: "Сливовый",
    adBlock: "Блокировка рекламы", enabled: "Включена", disabled: "Выключена"
  },
  en: {
    folders: "Tab folders", newTab: "New tab", settings: "Settings", back: "Back",
    forward: "Forward", reload: "Reload", home: "Start page", addFavorite: "Add to favorites",
    enterPage: "Focus web page", fullscreen: "Full screen", close: "Close",
    addressHint: "Enter a search or address", favorites: "Favorites", add: "Add",
    weather: "Choose a city", weatherError: "Weather unavailable", edit: "Edit",
    name: "Name", address: "Address", color: "Color", iconUrl: "Icon URL", save: "Save",
    remove: "Delete", keyboard: "Keyboard", open: "Open", invalid: "Check the address and name",
    tileSize: "Tile size", iconSize: "Icon size", searchSize: "Search bar size",
    wallpaper: "Background photo", importImage: "Choose photo", custom: "Custom photo",
    coast: "Coast", mountain: "Mountainside", solid: "Dark background", language: "Language",
    engine: "Search engine", small: "Small", medium: "Medium", large: "Large",
    city: "Weather city", find: "Find", noCities: "City not found", wait: "Searching…",
    newFolder: "Folder name", saveFolder: "Save open tabs", noFolders: "No saved folders yet",
    tabLimit: "Maximum of 12 open tabs reached", openError: "Page failed to load",
    preview: "The preview opens websites in a separate browser tab",
    imageError: "Could not open the photo", saved: "Saved", deleteTitle: "Delete “{name}”?",
    storageError: "Could not save your changes", tileColumns: "Tile columns", tileRows: "Tile rows",
    cursorSpeed: "Pointer speed", slower: "Slower", faster: "Faster", previousTiles: "Previous tile page",
    nextTiles: "Next tile page", layout: "Layout", space: "Space", erase: "Delete character",
    green: "Green", blue: "Blue", violet: "Violet", red: "Red",
    amber: "Amber", graphite: "Graphite", plum: "Plum",
    adBlock: "Ad blocking", enabled: "On", disabled: "Off"
  },
  es: {
    folders: "Carpetas de pestañas", newTab: "Nueva pestaña", settings: "Ajustes", back: "Atrás",
    forward: "Adelante", reload: "Recargar", home: "Inicio", addFavorite: "Añadir a favoritos",
    enterPage: "Controlar la página", fullscreen: "Pantalla completa", close: "Cerrar",
    addressHint: "Introduce una búsqueda o una dirección", favorites: "Favoritos", add: "Añadir",
    weather: "Elegir ciudad", weatherError: "Tiempo no disponible", edit: "Editar",
    name: "Nombre", address: "Dirección", color: "Color", iconUrl: "URL del icono", save: "Guardar",
    remove: "Eliminar", keyboard: "Teclado", open: "Abrir", invalid: "Comprueba la dirección y el nombre",
    tileSize: "Tamaño de las fichas", iconSize: "Tamaño de los iconos", searchSize: "Tamaño de la barra de búsqueda",
    wallpaper: "Imagen de fondo", importImage: "Elegir foto", custom: "Foto personalizada",
    coast: "Costa", mountain: "Ladera", solid: "Fondo oscuro", language: "Idioma",
    engine: "Buscador", small: "Pequeño", medium: "Mediano", large: "Grande",
    city: "Ciudad para el tiempo", find: "Buscar", noCities: "No se encontró la ciudad", wait: "Buscando…",
    newFolder: "Nombre de la carpeta", saveFolder: "Guardar las pestañas abiertas", noFolders: "Todavía no hay carpetas guardadas",
    tabLimit: "Se ha alcanzado el límite de 12 pestañas", openError: "No se pudo cargar la página",
    preview: "La vista previa abre los sitios en otra pestaña del navegador",
    imageError: "No se pudo abrir la foto", saved: "Guardado", deleteTitle: "¿Eliminar «{name}»?",
    storageError: "No se pudieron guardar los cambios", tileColumns: "Columnas de fichas", tileRows: "Filas de fichas",
    cursorSpeed: "Velocidad del puntero", slower: "Más lento", faster: "Más rápido", previousTiles: "Página anterior de fichas",
    nextTiles: "Página siguiente de fichas", layout: "Distribución", space: "Espacio", erase: "Borrar carácter",
    green: "Verde", blue: "Azul", violet: "Violeta", red: "Rojo",
    amber: "Ámbar", graphite: "Grafito", plum: "Ciruela",
    adBlock: "Bloqueo de anuncios", enabled: "Activado", disabled: "Desactivado"
  },
  pl: {
    folders: "Foldery kart", newTab: "Nowa karta", settings: "Ustawienia", back: "Wstecz",
    forward: "Dalej", reload: "Odśwież", home: "Strona startowa", addFavorite: "Dodaj do ulubionych",
    enterPage: "Przejdź do strony", fullscreen: "Pełny ekran", close: "Zamknij",
    addressHint: "Wpisz zapytanie lub adres", favorites: "Ulubione", add: "Dodaj",
    weather: "Wybierz miasto", weatherError: "Dane pogodowe są niedostępne", edit: "Edytuj",
    name: "Nazwa", address: "Adres", color: "Kolor", iconUrl: "Adres URL ikony", save: "Zapisz",
    remove: "Usuń", keyboard: "Klawiatura", open: "Otwórz", invalid: "Sprawdź adres i nazwę",
    tileSize: "Rozmiar kafelków", iconSize: "Rozmiar ikon", searchSize: "Rozmiar paska wyszukiwania",
    wallpaper: "Zdjęcie w tle", importImage: "Wybierz zdjęcie", custom: "Własne zdjęcie",
    coast: "Wybrzeże", mountain: "Zbocze góry", solid: "Ciemne tło", language: "Język",
    engine: "Wyszukiwarka", small: "Mały", medium: "Średni", large: "Duży",
    city: "Miasto dla prognozy pogody", find: "Szukaj", noCities: "Nie znaleziono miasta", wait: "Wyszukiwanie…",
    newFolder: "Nazwa folderu", saveFolder: "Zapisz otwarte karty", noFolders: "Brak zapisanych folderów",
    tabLimit: "Osiągnięto limit 12 otwartych kart", openError: "Nie udało się wczytać strony",
    preview: "W podglądzie strony otwierają się w osobnej karcie przeglądarki",
    imageError: "Nie udało się otworzyć zdjęcia", saved: "Zapisano", deleteTitle: "Usunąć „{name}”?",
    storageError: "Nie udało się zapisać zmian", tileColumns: "Kolumny kafelków", tileRows: "Wiersze kafelków",
    cursorSpeed: "Szybkość kursora", slower: "Wolniej", faster: "Szybciej", previousTiles: "Poprzednia strona kafelków",
    nextTiles: "Następna strona kafelków", layout: "Układ klawiatury", space: "Spacja", erase: "Usuń znak",
    green: "Zielony", blue: "Niebieski", violet: "Fioletowy", red: "Czerwony",
    amber: "Bursztynowy", graphite: "Grafitowy", plum: "Śliwkowy",
    adBlock: "Blokowanie reklam", enabled: "Włączone", disabled: "Wyłączone"
  },
  tr: {
    folders: "Sekme klasörleri", newTab: "Yeni sekme", settings: "Ayarlar", back: "Geri",
    forward: "İleri", reload: "Yenile", home: "Başlangıç sayfası", addFavorite: "Favorilere ekle",
    enterPage: "Web sayfasına geç", fullscreen: "Tam ekran", close: "Kapat",
    addressHint: "Arama terimi veya adres girin", favorites: "Favoriler", add: "Ekle",
    weather: "Şehir seçin", weatherError: "Hava durumu alınamadı", edit: "Düzenle",
    name: "Ad", address: "Adres", color: "Renk", iconUrl: "Simge URL’si", save: "Kaydet",
    remove: "Sil", keyboard: "Klavye", open: "Aç", invalid: "Adresi ve adı kontrol edin",
    tileSize: "Kutucuk boyutu", iconSize: "Simge boyutu", searchSize: "Arama çubuğu boyutu",
    wallpaper: "Arka plan fotoğrafı", importImage: "Fotoğraf seç", custom: "Özel fotoğraf",
    coast: "Sahil", mountain: "Dağ yamacı", solid: "Koyu arka plan", language: "Dil",
    engine: "Arama motoru", small: "Küçük", medium: "Orta", large: "Büyük",
    city: "Hava durumu için şehir", find: "Ara", noCities: "Şehir bulunamadı", wait: "Aranıyor…",
    newFolder: "Klasör adı", saveFolder: "Açık sekmeleri kaydet", noFolders: "Henüz kayıtlı klasör yok",
    tabLimit: "12 açık sekme sınırına ulaşıldı", openError: "Sayfa yüklenemedi",
    preview: "Önizlemede siteler tarayıcıda ayrı bir sekmede açılır",
    imageError: "Fotoğraf açılamadı", saved: "Kaydedildi", deleteTitle: "“{name}” silinsin mi?",
    storageError: "Değişiklikler kaydedilemedi", tileColumns: "Kutucuk sütunları", tileRows: "Kutucuk satırları",
    cursorSpeed: "İşaretçi hızı", slower: "Daha yavaş", faster: "Daha hızlı", previousTiles: "Önceki kutucuk sayfası",
    nextTiles: "Sonraki kutucuk sayfası", layout: "Klavye düzeni", space: "Boşluk", erase: "Karakteri sil",
    green: "Yeşil", blue: "Mavi", violet: "Mor", red: "Kırmızı",
    amber: "Kehribar", graphite: "Grafit", plum: "Erik moru",
    adBlock: "Reklam engelleme", enabled: "Açık", disabled: "Kapalı"
  }
};
