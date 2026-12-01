# Samsung Smart TV için Horizon

[English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Polski](README.pl.md) · **Türkçe**

Tizen 6.0–6.5 çalıştıran Samsung Smart TV’ler için kumandayla kullanılabilen bir tarayıcı. İlk hedef model Tizen 6.5 çalıştıran Samsung UE65BU8000UXCE’dir.

## Ekran görüntüleri

| Başlangıç sayfası | Ayarlar |
| --- | --- |
| ![Başlangıç sayfası](screenshots/01-start.jpg) | ![Ayarlar](screenshots/02-settings.jpg) |

| Klavye | Açık web sitesi |
| --- | --- |
| ![Klavye](screenshots/03-keyboard.jpg) | ![Açık web sitesi](screenshots/04-website.jpg) |

Dört görüntü de masaüstü önizlemesinden alınmıştır. Klavye görüntüsü Horizon’un masaüstü klavyesini gösterir. TV uygulaması Tizen’in sistem klavyesini açar. Son görüntü, Horizon’un araç çubuğu ile Chromium’da yüklenen sayfayı bir araya getirir. [Vikipedi maddesi](https://en.wikipedia.org/wiki/Madeira) · [Maddeye katkı verenler](https://en.wikipedia.org/w/index.php?title=Madeira&action=history) · [Metin lisansı CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## Kullanım

- Oklarla odağı taşıyın, **OK** ile seçim yapın. Adres çubuğunu, aramayı veya başka bir metin alanını açtığınızda Tizen sistem klavyesi kullanılır. Klavye düzeni TV ayarlarına bağlıdır.
- **Mikrofon** düğmesi aynı klavyeyi açar. Dikte destekleniyorsa Smart Remote’un mikrofon düğmesini basılı tutun, konuşun, bırakın ve **Bitti**’yi seçin. Aramadan önce metni kontrol edebilirsiniz.
- İşaretçi modunda oklarla imleci hareket ettirin, **OK** ile tıklayın. Sayfanın kenarına gelerek kaydırın. Varsa kanal düğmeleri daha büyük adımlarla kaydırır. **Geri** araç çubuğuna döndürür.
- Tam ekran düğmesi araç çubuğunu gizler. Video oynatıcı da tam ekrana geçebilir. Araç çubuğuna dönmek için **Geri**’ye basın.
- Klasör düğmesi sekme gruplarını kaydeder ve geri açar. Sekmeler, klasörler, favoriler ve ayarlar uygulamada saklanır.
- Başlangıç sayfasında YouTube ve Gmail bulunur. 1–8 sütun, 1–5 satır ve beş işaretçi hızından birini seçebilirsiniz. Sığmayan kutucuklar sonraki sayfalarda görünür.
- Ayarlardan arayüz dilini, arama motorunu, hava durumu şehrini, arka planı ve öğe boyutlarını değiştirebilirsiniz. Kendi fotoğrafınız için TV’nin dosya seçicisi gerekir. Arayüz İngilizce, Rusça, İspanyolca, Lehçe ve Türkçedir.
- Reklam engelleme varsayılan olarak açıktır. **Ayarlar → Reklam engelleme** üzerinden değiştirilebilir. TV ağ isteklerini yakalamayı destekliyorsa filtre bilinen reklam adreslerine giden istekleri engeller ve yaygın reklam alanlarını gizler. Video akışındaki reklamlar görünebilir. Daha önce engellenen istekleri yeniden denemek için sayfayı yenileyin.

## Web siteleri ve video

Web siteleri Tizen’in yerel WebView bileşeninde üst düzey sayfalar olarak açılır. Arayüz ayrı bir yerel görünümde çalışır. Arayüz köprüsüne yalnızca bu görünüm erişebilir.

Horizon bellekte tek bir site tutar. Sekme değiştiğinde önceki sayfa bellekten çıkar ve videosu durur. Geri döndüğünüzde kayıtlı adres yeniden yüklenir. Kaydırma konumu, kaydedilmemiş metin ve oynatma konumu sitenin neyi geri yüklediğine bağlıdır. Oynatma TV’nin medya altyapısını kullanır. Çözünürlük, kodek ve DRM desteği siteye ve TV yazılımına bağlıdır.

## İndirme ve kurulum

Hazır TPK paketini GitHub Releases sayfasından indirin. Kurulum için projeyi derlemeniz gerekmez. [Horizon 0.2.2 paketini indir (.tpk)](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser/releases/download/v0.2.2/Horizon-0.2.2.tpk)

Kurulum için geliştirici modunu etkinleştirin ve TV’nizin kimliğini içeren bir Samsung imza profili oluşturun. İndirdiğiniz dosyayı bu profille yeniden imzalayın ve uyumlu TV’ye kurun. Aşağıdaki komutlar Tizen SDK araçlarını kullanır.

```powershell
tz pack -b Horizon-0.2.2.tpk -o Horizon-0.2.2-signed.tpk -t tpk -s PROFILE_NAME -p PATH_TO_PROFILES_XML
sdb connect TV_IP:26101
sdb install Horizon-0.2.2-signed.tpk
```

## Kaynak koddan derleme

Windows’ta .NET Core SDK 3.1 ve Tizen Studio ile:

```powershell
dotnet build native/Horizon.csproj -c Release /p:TizenCreateTpkOnBuild=true
```

Derlenen TPK paketini yukarıdaki komutlarla imzalayıp kurun.

Bilgisayarda önizlemek için `ui/index.html` dosyasını açın. Siteler masaüstü tarayıcısında ayrı bir sekmede açılır. Sistem klavyesini, dikteyi, site uyumluluğunu ve video oynatmayı fiziksel bir TV’de doğrulayın.

## Kaynaklar ve lisanslar

[Kaynaklar ve lisanslar](../README.md#credits)
