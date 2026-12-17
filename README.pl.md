# House Dive Card

Karta dashboardu Home Assistant, która zaczyna się na zewnątrz domu i wchodzi do środka: najpierw dom z bieżącą mocą paneli, baterii i sieci, potem rzut mieszkania, a potem pojedynczy pokój ze sterowaniem.

[English version, z pełnym opisem konfiguracji](README.md)

![Dom z zewnątrz z bieżącą energią](docs/outside.png)

Zrzuty pokazują wymyślony dom z dema. Własne dwa obrazki dodajesz samodzielnie.

> **To wersja beta.** Była testowana z symulowanym Home Assistantem. Konfiguracja jest tylko w YAML i może się jeszcze zmienić.

## Co potrafi

- **Na zewnątrz:** moc paneli, baterii, sieci i domu na obrazku, z iskrami płynącymi tam, gdzie energia. Kliknięcie wartości pokazuje szczegóły i ostatnie 24 godziny.
- **W środku:** pokoje z włączonym światłem świecą, pozostałe są przyciemnione. Etykiety pokazują temperaturę i wilgotność oraz włączają światła.
- **W pokoju:** światła, przełączniki, ogrzewanie, TV i głośniki, rolety, kamery i czujniki z obszaru (area) Home Assistanta.
- Wstecz zawsze prowadzi poziom wyżej, a karta otwiera się tam, gdzie była ostatnio.
- Brakujące i stare wartości są oznaczone. Nigdy nie udają zera.

## Instalacja

**HACS:** dodaj `https://github.com/mancuss/ha-house-dive-card` jako własne repozytorium typu *Dashboard* i zainstaluj House Dive Card. Jeśli Twój Home Assistant ma panel Marketplace, użyj *Add from link*. Dopóki są tylko wersje beta, może być potrzebna zgoda na wersje wstępne.

**Ręcznie:** skopiuj `house-dive-card.js` z [wydań](https://github.com/mancuss/ha-house-dive-card/releases) do `config/www/` i dodaj `/local/house-dive-card.js` jako zasób typu *moduł JavaScript*.

Karta wypełnia cały widok, więc użyj widoku typu *Panel*.

## Konfiguracja

Najmniejsza działająca konfiguracja:

```yaml
type: custom:house-dive-card
outside:
  image: /local/dom.jpg
  house:
    outline: [[23, 25], [68, 25], [68, 70], [25, 70]]
```

Pozycje to `[x, y]` w procentach obrazka, licząc od lewego górnego rogu. Pełny przykład i wszystkie opcje są w [README po angielsku](README.md#configuration).

Pliki z `config/www` (`/local/...`) może otworzyć bez logowania każdy, kto ma dostęp do Twojego Home Assistanta. Pamiętaj o tym przy obrazkach swojego domu.

## Licencja

[MIT](LICENSE)
