const TEXT = {
  en: {
    solar: 'Solar', battery: 'Battery', grid: 'Grid', home: 'Home',
    no_data: 'no data', no_history: 'no history', enter: 'Enter', enter_house: 'Enter the house', back: 'Back', close: 'Close',
    today: 'Today', produced: 'produced', used: 'used', last_reading: 'Last reading',
    charging: 'charging', discharging: 'discharging', idle: 'idle', importing: 'importing', exporting: 'exporting',
    more: 'Full dashboard', last_24h: 'Last 24 hours', picture_error: 'The picture could not be loaded.',
    heat_map: 'Temperature', lights_toggle: 'Switch the lights', on: 'on', off: 'off', heating: 'heating', lights: 'Lights',
    all_off: 'All off', empty_room: 'Nothing here yet. Assign devices to this room\'s area in Home Assistant, or list them under "add".',
    unavailable: 'unavailable', failed: "Didn't work", climate: 'Heating', media: 'TV and speakers', covers: 'Blinds', cameras: 'Cameras',
    sensors: 'Conditions', others: 'Other', temperature: 'Temperature', humidity: 'Humidity', target: 'Target',
    warmer: 'Warmer', cooler: 'Cooler', mode_off: 'Off', mode_auto: 'Auto', mode_heat: 'Heat', brightness: 'Brightness',
    play: 'Play', pause: 'Pause', power: 'Power', volume: 'Volume', volume_up: 'Louder', volume_down: 'Quieter',
    open: 'Open', stop: 'Stop', close_cover: 'Close', rooms: 'Rooms', previous_room: 'Previous room', next_room: 'Next room',
    live: 'Live',
  },
  pl: {
    solar: 'Panele', battery: 'Bateria', grid: 'Sieć', home: 'Dom',
    no_data: 'brak danych', no_history: 'brak historii', enter: 'Wejdź', enter_house: 'Wejdź do domu', back: 'Wstecz', close: 'Zamknij',
    today: 'Dziś', produced: 'produkcja', used: 'zużycie', last_reading: 'Ostatni odczyt',
    charging: 'ładowanie', discharging: 'rozładowywanie', idle: 'bezczynna', importing: 'pobór', exporting: 'oddawanie',
    more: 'Pełny dashboard', last_24h: 'Ostatnie 24 godziny', picture_error: 'Nie udało się wczytać obrazka.',
    heat_map: 'Temperatura', lights_toggle: 'Przełącz światła', on: 'wł.', off: 'wył.', heating: 'grzeje', lights: 'Światła',
    all_off: 'Wyłącz wszystkie', empty_room: 'Na razie pusto. Przypisz urządzenia do obszaru tego pokoju w Home Assistant albo wpisz je w „add”.',
    unavailable: 'niedostępne', failed: 'Nie udało się', climate: 'Ogrzewanie', media: 'TV i głośniki', covers: 'Rolety', cameras: 'Kamery',
    sensors: 'Warunki', others: 'Pozostałe', temperature: 'Temperatura', humidity: 'Wilgotność', target: 'Cel',
    warmer: 'Cieplej', cooler: 'Chłodniej', mode_off: 'Wył.', mode_auto: 'Auto', mode_heat: 'Grzanie', brightness: 'Jasność',
    play: 'Odtwórz', pause: 'Pauza', power: 'Zasilanie', volume: 'Głośność', volume_up: 'Głośniej', volume_down: 'Ciszej',
    open: 'Otwórz', stop: 'Zatrzymaj', close_cover: 'Zamknij', rooms: 'Pokoje', previous_room: 'Poprzedni pokój', next_room: 'Następny pokój',
    live: 'Na żywo',
  },
} as const;

export type TextKey = keyof typeof TEXT.en;

export function t(key: TextKey, lang: string): string {
  return (lang.toLowerCase().startsWith('pl') ? TEXT.pl : TEXT.en)[key];
}
