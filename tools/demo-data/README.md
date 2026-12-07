# Dane demonstracyjne: 40 kierowców i 39 pojazdów

Do testów ręcznych w lokalnej bazie (nie są migracją Flyway, testy automatyczne ich nie używają).

```bash
cd tools/demo-data
docker exec -i truckdispatch-db psql -U app -d truckdispatch -v ON_ERROR_STOP=1 < add_demo_drivers.sql
docker exec -i truckdispatch-db psql -U app -d truckdispatch -v ON_ERROR_STOP=1 < remove_demo_drivers.sql
```

Skrypt dodający można uruchomić kilka razy — dodaje tylko brakujące rekordy (`notes = 'demo-data NN'`).
Skrypt usuwający nie usuwa kierowców, którzy mają zlecenia, decyzje przydziału lub konto użytkownika.

| Nr | Kierowca | Miasto | Stan | Pojazd | Do sprawdzenia |
|---|---|---|---|---|---|
| 04 | Dariusz Piotrowski | Kraków | dziś 8 h 30 min | FLATBED 22 t | przedłużenie dnia do 10 h |
| 10 | Jacek Jabłoński | Poznań | dziś 8 h 45 min | REFRIGERATOR 18 t | przedłużenie dnia do 10 h |
| 18 | Sebastian Witkowski | Katowice | dziś 8 h 50 min | TILT 24 t | przedłużenie dnia do 10 h |
| 07 | Grzegorz Michalski | Wrocław | przedłużenia 2 z 2 | TILT 24 t | brak przedłużenia → odpoczynek 11 h |
| 32 | Karol Wróblewski | Legnica | przedłużenia 2 z 2 | TILT 24 t | brak przedłużenia |
| 06 | Filip Pawłowski | Łódź | tydzień 54 h | TILT 12 t, 3,6 m | WEEKLY_LIMIT, wiadukt 3,8 m |
| 14 | Norbert Olszewski | Szczecin | 41 h + 49 h poprzedni | TILT 24 t | FORTNIGHT_LIMIT |
| 33 | Łukasz Zalewski | Siedlce | 25 h + 55 h poprzedni | TANKER 20 t | FORTNIGHT_LIMIT |
| 21 | Zbigniew Górski | Rzeszów | 4 h 30 min bez przerwy | REFRIGERATOR 18 t | przerwa od razu |
| 12 | Leszek Nowakowski | Gdańsk | | TILT 8 t, 3,5 m | CAPACITY przy dużym ładunku |
| 29 | Hubert Tomaszewski | Piła | | TILT 24 t, 4,1 m | objazd wiaduktu Piła – Bydgoszcz |
| 36, 37 | Zieliński, Kołodziej | Płock, Gorzów | RESTING | | nie są kandydatami |
| 38 | Stanisław Kaczmarek | Kalisz | OFF_DUTY | | nie jest kandydatem |
| 39 | Tomasz Czarnecki | — | brak położenia | TILT 24 t | NO_LOCATION |
| 40 | Wiktor Urban | Bielsko-Biała | brak pojazdu | — | NO_VEHICLE |

Pozostali — wypoczęci lub w połowie dnia, w różnych miastach (Warszawa, Łódź, Lublin, Białystok, Toruń, Radom,
Częstochowa, Opole, Zielona Góra, Tarnów, Elbląg, Nowy Sącz, …), wszystkie typy nadwozia.
