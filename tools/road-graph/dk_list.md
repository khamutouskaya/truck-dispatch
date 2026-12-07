# Drogi krajowe DK 1–99 — wybór do grafu

Źródło przebiegów: Wikipedia „Drogi krajowe w Polsce” (stan wg Zarządzenia GDDKiA nr 7 z 2.04.2026).
Istnieją DK 1–68, 70–84, 86–97; numery 69, 85, 98, 99 zlikwidowane.

Zasady wyboru:
- węzeł = miasto/węzeł na trasie DK; bierzemy tylko miasta istotne dla sieci (ok. 100 węzłów łącznie),
- odcinek DK między dwoma kolejnymi wybranymi węzłami = jedna droga (2 rekordy `road_edge`),
- jeśli DK biegnie razem z A/S, która już jest w grafie (V5) — **POKRYTA**, krawędzi nie dublujemy,
- `road_edge` ma `UNIQUE (from_node_id, to_node_id)` — między dwoma miastami może być tylko jedna krawędź;
  równoległa DK do autostrady musi przejść przez inny węzeł (stąd Września, Pniewy, Olkusz),
- **POMINIĘTA** — krótka droga lokalna/przygraniczna albo brak na niej wybranych węzłów.

Typ nowych odcinków: NATIONAL, chyba że podano inaczej — 10 odcinków to zbudowane A/S i mają swój prawdziwy typ
(decyzja: A2 Słubice–Świebodzin, A4 Zgorzelec–Legnica i Rzeszów–Jarosław, S3, S6, S10, S19, S61).
Odcinki NATIONAL pobierane z ORS z `avoid_features: highways`, żeby DK nie poszła równoległą autostradą.
Startowy `delay_factor` = 1.0 (decyzja; kalibracja później — docs/idei-na-potom.md).

| DK | Przebieg (główne miejscowości) | Status | Nowe odcinki (typ) |
|---|---|---|---|
| 1 | Gdańsk – Grudziądz – Toruń – Włocławek – Łódź – Piotrków Tryb. – Częstochowa – Bytom – Gliwice – Gorzyczki; odgałęzienie Tychy – Bielsko-Biała – Zwardoń | POKRYTA (A1, S1) | — |
| 2 | Świecko – Poznań – Konin – Warszawa – Mińsk Maz. – Siedlce – Międzyrzec Podl. – Biała Podlaska – Terespol | CZĘŚCIOWO | Słubice – Świebodzin (MOTORWAY, A2); Siedlce – Międzyrzec Podl.; Międzyrzec Podl. – Biała Podlaska |
| 3 | Świnoujście – Szczecin – Gorzów Wlkp. – Zielona Góra – Legnica – Bolków – Lubawka | CZĘŚCIOWO | Świnoujście – Szczecin (EXPRESSWAY, S3) |
| 4 | Jędrzychowice – Wrocław – Gliwice – Katowice – Kraków – Tarnów – Rzeszów – Jarosław – Korczowa | CZĘŚCIOWO | Zgorzelec – Legnica (MOTORWAY, A4); Rzeszów – Jarosław (MOTORWAY, A4) |
| 5 | Nowe Marzy – Świecie – Bydgoszcz – Gniezno – Poznań – Leszno – Wrocław – Bolków – Jelenia Góra – Jakuszyce | CZĘŚCIOWO (S5 w grafie) | Wrocław – Jelenia Góra |
| 6 | Kołbaskowo – Szczecin – Kołobrzeg – Koszalin – Słupsk – Lębork – Gdynia – Gdańsk | POKRYTA (S6) | — |
| 7 | Gdynia – Gdańsk – Elbląg – Ostróda – Płońsk – Warszawa – Radom – Kielce – Kraków – Rabka – Chyżne | CZĘŚCIOWO | Gdynia – Gdańsk (EXPRESSWAY, obwodnica Trójmiasta) |
| 8 | Kudowa – Kłodzko – Wrocław – Kępno – Sieradz – Piotrków – Warszawa – Ostrów Maz. – Białystok – Augustów – Raczki | CZĘŚCIOWO (S8 w grafie) | Wrocław – Kłodzko; Białystok – Augustów |
| 9 | Radom – Iłża – Ostrowiec Św. – Opatów – Kolbuszowa – Rzeszów | NOWA | Radom – Ostrowiec Św.; Ostrowiec Św. – Rzeszów |
| 10 | Lubieszyn – Szczecin – Stargard – Wałcz – Piła – Bydgoszcz – Toruń – Lipno – Sierpc – Płońsk | CZĘŚCIOWO (Piła–Bydgoszcz, S10) | Szczecin – Stargard (EXPRESSWAY, S10); Stargard – Wałcz; Wałcz – Piła; Toruń – Płońsk |
| 11 | Kołobrzeg – Koszalin – Szczecinek – Piła – Poznań – Jarocin – Ostrów Wlkp. – Kępno – Kluczbork – Lubliniec – Bytom | CZĘŚCIOWO (Koszalin–Piła–Poznań w grafie) | Kołobrzeg – Koszalin; Poznań – Jarocin; Jarocin – Ostrów Wlkp.; Ostrów Wlkp. – Kępno; Kępno – Kluczbork; Kluczbork – Lubliniec; Lubliniec – Bytom |
| 12 | Łęknica – Żary – Głogów – Leszno – Jarocin – Kalisz – Sieradz – Piotrków – Opoczno – Radom – Puławy – Lublin – Chełm – Dorohusk | CZĘŚCIOWO (Sieradz–Piotrków = S8, Radom–Puławy–Lublin w grafie) | Żary – Głogów; Głogów – Leszno; Leszno – Jarocin; Jarocin – Kalisz; Kalisz – Sieradz; Piotrków – Radom; Lublin – Chełm |
| 13 | Szczecin – Kołbaskowo – Rosówek (granica) | POMINIĘTA (krótka, przygraniczna) | — |
| 14 | Łowicz – Stryków – Zgierz – Łódź – Róża (S8) | CZĘŚCIOWO | Łowicz – Stryków |
| 15 | Trzebnica – Milicz – Krotoszyn – Jarocin – Września – Gniezno – Inowrocław – Toruń – Brodnica – Ostróda | NOWA | Wrocław – Jarocin (początek w Trzebnicy, ~20 km od Wrocławia po S5); Jarocin – Września; Września – Gniezno; Gniezno – Inowrocław; Inowrocław – Toruń; Toruń – Ostróda |
| 16 | Grudziądz – Iława – Ostróda – Olsztyn – Mrągowo – Ełk – Augustów – Ogrodniki | CZĘŚCIOWO (Ostróda–Olsztyn w grafie) | Grudziądz – Iława; Iława – Ostróda; Olsztyn – Mrągowo; Mrągowo – Ełk; Ełk – Augustów |
| 17 | Warszawa – Garwolin – Lublin – Zamość – Tomaszów Lub. – Hrebenne | CZĘŚCIOWO (S17 w grafie) | Zamość – Tomaszów Lubelski |
| 18 | Olszyna – Golnice – Krzyżowa (A18) | POMINIĘTA (przygraniczna) | — |
| 19 | Kuźnica – Białystok – Siemiatycze – Międzyrzec Podl. – Lubartów – Lublin – Kraśnik – Nisko – Rzeszów – Krosno – Dukla – Barwinek | CZĘŚCIOWO (Lublin–Rzeszów, S19) | Białystok – Międzyrzec Podl.; Międzyrzec Podl. – Lublin (EXPRESSWAY, S19); Rzeszów – Krosno |
| 20 | Stargard – Drawsko Pom. – Szczecinek – Miastko – Bytów – Kościerzyna – Żukowo | NOWA | Stargard – Szczecinek; Szczecinek – Kościerzyna; Kościerzyna – Gdańsk (przez Żukowo) |
| 21 | Miastko – Słupsk – Ustka | POMINIĘTA (brak wybranych węzłów poza Słupskiem) | — |
| 22 | Kostrzyn – Gorzów Wlkp. – Wałcz – Człuchów – Chojnice – Starogard Gd. – Malbork – Elbląg – Grzechotki | NOWA | Kostrzyn – Gorzów; Gorzów – Wałcz; Wałcz – Człuchów; Człuchów – Starogard Gd.; Starogard Gd. – Malbork; Malbork – Elbląg |
| 23 | Myślibórz – Dębno – Sarbinowo | POMINIĘTA (lokalna) | — |
| 24 | Pniewy – Skwierzyna – Gorzów Wlkp. | NOWA | Pniewy – Gorzów Wlkp. |
| 25 | Bobolice – Człuchów – Bydgoszcz – Inowrocław – Konin – Kalisz – Ostrów Wlkp. – Oleśnica | NOWA | Człuchów – Bydgoszcz; Bydgoszcz – Inowrocław; Inowrocław – Konin; Konin – Kalisz; Kalisz – Ostrów Wlkp. |
| 26 | Krajnik Dolny – Chojna – Myślibórz | POMINIĘTA (przygraniczna) | — |
| 27 | Przewóz – Żary – Zielona Góra | NOWA | Żary – Zielona Góra |
| 28 | Zator – Wadowice – Rabka – Limanowa – Nowy Sącz – Gorlice – Jasło – Krosno – Sanok – Przemyśl – Medyka | NOWA | Wadowice – Nowy Sącz; Nowy Sącz – Jasło; Jasło – Krosno; Krosno – Sanok; Sanok – Przemyśl |
| 29 | Słubice – Krosno Odrzańskie | POMINIĘTA (brak wybranych węzłów) | — |
| 30 | Zgorzelec – Lubań – Jelenia Góra | NOWA | Zgorzelec – Jelenia Góra |
| 31 | Szczecin – Chojna – Kostrzyn – Słubice | NOWA | Szczecin – Kostrzyn; Kostrzyn – Słubice |
| 32 | Gubin – Zielona Góra – Sulechów – Wolsztyn – Stęszew (Poznań) | NOWA | Zielona Góra – Poznań |
| 33 | Kłodzko – Międzylesie – Boboszów | POMINIĘTA (przygraniczna) | — |
| 34 | Świebodzice – Dobromierz | POMINIĘTA (krótka) | — |
| 35 | Golińsk – Wałbrzych – Świdnica – Wrocław | CZĘŚCIOWO | Wrocław – Wałbrzych (przez Świdnicę) |
| 36 | Prochowice – Lubin – Rawicz – Krotoszyn – Ostrów Wlkp. | POMINIĘTA (brak wybranych węzłów) | — |
| 37 | Darłowo – Karwice | POMINIĘTA (krótka) | — |
| 38 | Pietrowice – Głubczyce – Reńska Wieś | POMINIĘTA (przygraniczna) | — |
| 39 | Łagiewniki – Strzelin – Brzeg – Namysłów – Baranów | POMINIĘTA (brak wybranych węzłów) | — |
| 40 | Głuchołazy – Prudnik – Kędzierzyn-Koźle – Pyskowice | POMINIĘTA (brak wybranych węzłów) | — |
| 41 | Nysa – Prudnik – Trzebina | POMINIĘTA (przygraniczna) | — |
| 42 | Namysłów – Kluczbork – Praszka – Radomsko – Końskie – Skarżysko – Rudnik | POMINIĘTA (brak dalszych wybranych węzłów) | — |
| 43 | Wieluń – Kłobuck – Częstochowa | NOWA | Wieluń – Częstochowa |
| 44 | Gliwice – Mikołów – Tychy – Oświęcim – Zator – Skawina – Kraków | NOWA (alternatywa dla płatnej A4) | Gliwice – Tychy; Tychy – Kraków |
| 45 | Racibórz – Opole – Kluczbork – Praszka – Wieluń – Złoczew | NOWA | Opole – Kluczbork; Kluczbork – Wieluń |
| 46 | Kłodzko – Nysa – Opole – Lubliniec – Częstochowa – Szczekociny | NOWA | Kłodzko – Nysa; Nysa – Opole; Opole – Lubliniec; Lubliniec – Częstochowa |
| 47 | Rabka – Nowy Targ – Zakopane | CZĘŚCIOWO (Kraków – Nowy Targ w grafie) | Nowy Targ – Zakopane (MOUNTAIN) |
| 48 | Tomaszów Maz. – Białobrzegi – Kozienice – Dęblin – Kock | POMINIĘTA (brak wybranych węzłów poza Kozienicami) | — |
| 49 | Nowy Targ – Jurgów | POMINIĘTA (przygraniczna) | — |
| 50 | Ciechanów – Płońsk – Sochaczew – Grójec – Mińsk Maz. – Ostrów Maz. | NOWA (obwodnica Warszawy) | Ciechanów – Płońsk; Płońsk – Sochaczew; Sochaczew – Mińsk Maz.; Mińsk Maz. – Ostrów Maz. |
| 51 | Bezledy – Bartoszyce – Olsztyn – Olsztynek | POMINIĘTA | — |
| 52 | Cieszyn – Bielsko-Biała – Kęty – Wadowice – Głogoczów (Kraków) | NOWA | Bielsko-Biała – Wadowice; Wadowice – Kraków |
| 53 | Olsztyn – Szczytno – Ostrołęka – Różan | POMINIĘTA (brak wybranych węzłów) | — |
| 54 | Chruściel – Braniewo – Gronowo | POMINIĘTA (przygraniczna) | — |
| 55 | Malbork – Kwidzyn – Grudziądz | NOWA | Malbork – Grudziądz |
| 56 | Koronowo – Trzeciewiec | POMINIĘTA (krótka) | — |
| 57 | Bartoszyce – Szczytno – Przasnysz – Pułtusk | POMINIĘTA | — |
| 58 | Olsztynek – Szczytno – Pisz – Szczuczyn | POMINIĘTA | — |
| 59 | Giżycko – Mrągowo – Rozogi | POMINIĘTA | — |
| 60 | Kutno – Płock – Ciechanów – Maków Maz. – Różan – Ostrów Maz. | NOWA | Kutno – Płock; Płock – Ciechanów; Ciechanów – Ostrów Maz. |
| 61 | Warszawa – Serock – Różan – Ostrów Maz. – Łomża – Ełk – Suwałki – Budzisko | CZĘŚCIOWO | Ostrów Maz. – Łomża; Łomża – Ełk; Ełk – Suwałki (EXPRESSWAY, S61); Warszawa – Ostrów Maz. pominięty (para zajęta przez S8) |
| 62 | Strzelno – Włocławek – Płock – Nowy Dwór Maz. – Wyszków – Sokołów Podl. – Siemiatycze | CZĘŚCIOWO | Włocławek – Płock |
| 63 | Węgorzewo – Giżycko – Łomża – Zambrów – Sokołów Podl. – Siedlce – Łuków – Sławatycze | CZĘŚCIOWO | Łomża – Siedlce |
| 64 | Łomża – Wizna – Jeżewo | POMINIĘTA (krótka) | — |
| 65 | Gołdap – Ełk – Grajewo – Mońki – Białystok – Bobrowniki | CZĘŚCIOWO | Ełk – Białystok |
| 66 | Zambrów – Bielsk Podl. – Połowce | POMINIĘTA | — |
| 67 | Lipno – Włocławek | POMINIĘTA (krótka) | — |
| 68 | Kukuryki – Wólka Dobryńska | POMINIĘTA (przygraniczna) | — |
| 69 | — | NIE ISTNIEJE (włączona do DK1 w 2016) | — |
| 70 | Łowicz – Skierniewice – Huta Zawadzka | POMINIĘTA (krótka) | — |
| 71 | Stryków – Zgierz – Pabianice – Rzgów | POMINIĘTA (obwodnica Łodzi) | — |
| 72 | Konin – Turek – Uniejów – Łódź – Brzeziny – Rawa Maz. | CZĘŚCIOWO | Konin – Łódź |
| 73 | Kielce – Busko-Zdrój – Dąbrowa Tarn. – Tarnów – Pilzno – Jasło | NOWA | Kielce – Tarnów; Tarnów – Jasło |
| 74 | Wieluń – Bełchatów – Piotrków – Kielce – Opatów – Kraśnik – Zamość – Hrubieszów – Zosin | NOWA | Wieluń – Piotrków; Piotrków – Kielce; Kielce – Kraśnik; Kraśnik – Zamość |
| 75 | Kraków – Niepołomice – Brzesko – Nowy Sącz – Muszynka | NOWA | Kraków – Nowy Sącz |
| 76 | Wilga – Garwolin – Łuków | POMINIĘTA | — |
| 77 | Lipnik – Sandomierz – Stalowa Wola – Leżajsk – Jarosław – Przemyśl | NOWA | Sandomierz – Stalowa Wola; Stalowa Wola – Jarosław; Jarosław – Przemyśl |
| 78 | Chałupki – Rybnik – Gliwice – Tarnowskie Góry – Zawiercie – Jędrzejów – Chmielnik | POMINIĘTA (brak wybranych węzłów) | — |
| 79 | Warszawa – Góra Kalwaria – Kozienice – Sandomierz – Połaniec – Kraków – Chrzanów – Katowice – Bytom | NOWA | Warszawa – Kozienice; Kozienice – Sandomierz; Sandomierz – Kraków; Katowice – Bytom; Kraków – Katowice pominięty (para zajęta przez A4) |
| 80 | Bydgoszcz – Toruń | POMINIĘTA (para zajęta przez S10) | — |
| 81 | Katowice – Mikołów – Żory – Skoczów | POMINIĘTA | — |
| 82 | Lublin – Łęczna – Włodawa | POMINIĘTA | — |
| 83 | Turek – Sieradz | POMINIĘTA | — |
| 84 | Sanok – Lesko – Ustrzyki Dolne – Krościenko | POMINIĘTA (przygraniczna) | — |
| 85 | — | NIE ISTNIEJE (zlikwidowana 04.2026) | — |
| 86 | Podwarpie – Będzin – Sosnowiec – Katowice – Tychy | CZĘŚCIOWO | Katowice – Tychy |
| 87 | Nowy Sącz – Piwniczna – granica | POMINIĘTA (przygraniczna) | — |
| 88 | Strzelce Opolskie – Gliwice – Bytom | CZĘŚCIOWO | Gliwice – Bytom |
| 89 | Gdańsk Westerplatte | POMINIĘTA (miejska) | — |
| 90 | Jeleń – Baldram | POMINIĘTA (krótka) | — |
| 91 | Gdańsk – Tczew – Świecie – Toruń – Włocławek – Kutno – Łódź – Piotrków – Radomsko – Częstochowa – Podwarpie | NOWA (dawna DK1, alternatywa dla płatnej A1) | Gdańsk – Tczew; Tczew – Toruń; Włocławek – Kutno; Kutno – Łódź; Piotrków – Radomsko; Radomsko – Częstochowa (Toruń–Włocławek i Łódź–Piotrków: pary zajęte przez A1) |
| 92 | Rzepin – Świebodzin – Pniewy – Poznań – Września – Konin – Kutno – Łowicz – Sochaczew – Warszawa – Mińsk Maz. – Siedlce | NOWA (dawna DK2, alternatywa dla płatnej A2) | Świebodzin – Pniewy; Pniewy – Poznań; Poznań – Września; Września – Konin; Konin – Kutno; Kutno – Łowicz; Łowicz – Sochaczew; Sochaczew – Warszawa; Warszawa – Mińsk Maz.; Mińsk Maz. – Siedlce |
| 93 | granica – Świnoujście | POMINIĘTA (krótka) | — |
| 94 | Zgorzelec – Legnica – Wrocław – Opole – Bytom – Olkusz – Kraków – Tarnów – Rzeszów – Jarosław – Korczowa | CZĘŚCIOWO (dawna DK4) | Opole – Bytom; Bytom – Olkusz; Olkusz – Kraków (pozostałe pary zajęte przez A4) |
| 95 | Grudziądz (miejska) | POMINIĘTA (krótka) | — |
| 96 | Turzno – DK15 (1,5 km) | POMINIĘTA (krótka) | — |
| 97 | Rzeszów (łącznik) | POMINIĘTA (krótka) | — |
| 98 | — | NIE ISTNIEJE | — |
| 99 | — | NIE ISTNIEJE | — |

## Nowe węzły (65), default_handling_min = 60

Gdynia, Tczew, Starogard Gdański, Malbork, Człuchów, Kościerzyna, Szczecinek, Kołobrzeg, Stargard, Wałcz,
Świnoujście, Kostrzyn nad Odrą, Słubice, Pniewy, Iława, Mrągowo, Ełk, Augustów, Suwałki, Łomża,
Biała Podlaska, Międzyrzec Podlaski, Ciechanów, Płońsk, Płock, Kutno, Łowicz, Sochaczew, Mińsk Mazowiecki,
Kozienice, Gniezno, Inowrocław, Września, Jarocin, Kalisz, Ostrów Wielkopolski, Leszno, Głogów, Żary,
Jelenia Góra, Zgorzelec, Kłodzko, Nysa, Kluczbork, Lubliniec, Wieluń, Radomsko, Bytom, Olkusz, Wadowice,
Nowy Sącz, Jasło, Krosno, Sanok, Przemyśl, Jarosław, Stalowa Wola, Sandomierz, Ostrowiec Świętokrzyski,
Kraśnik, Chełm, Tomaszów Lubelski, Zakopane, Wałbrzych, Tychy.

Razem: 107 węzłów, 203 drogi (406 krawędzi skierowanych): MOTORWAY 46, EXPRESSWAY 76, NATIONAL 264, REGIONAL 20.

## Uproszczenia autora

- Miasto leżące na istniejącej krawędzi A/S (np. Gniezno na S5, Płońsk na S7, Szczecinek na DK11 Koszalin–Piła)
  nie rozcina tej krawędzi — jest połączone tylko przez nowe odcinki DK. Krawędzi z V5 nie zmieniamy,
  bo `order_route_edge.edge_id` wskazuje na nie.
- DK15 zaczyna się w Trzebnicy — odcinek liczony od Wrocławia.
- DK20 kończy się w Żukowie — odcinek liczony do Gdańska.
- Ograniczenia masy/wysokości: brak publicznych, jednolitych danych — pola puste.
- Teren w edges.csv to ocena ekspercka używana tylko do porównania. Teren w bazie wyznacza skrypt z profilu
  wysokości ORS: MOUNTAIN, gdy najbardziej stromy podjazd na 2 km ≥ 5%, w pozostałych przypadkach FLAT
  (uzasadnienie: docs/notatki-do-pracy.md, rozdział 12). Wynik: FLAT 387, MOUNTAIN 19 krawędzi skierowanych.

## Drogi płatne

- Źródło: oficjalna lista e-TOLL od 1.02.2026 (etoll.gov.pl) — `etoll_sections_2026-02-01.csv` (1037 odcinków,
  5874 km) — oraz odcinki koncesyjne poza e-TOLL: A1 Rusocin–Toruń, A2 Świecko–Konin, A4 Katowice–Kraków.
- Kolumna `toll` w edges.csv; `toll_source` podaje odcinki z listy leżące na drodze.
- Krótki odcinek płatny (1–3 km) na wjeździe do miasta-węzła nie czyni krawędzi płatną.
- Dane OpenStreetMap (ORS tollways) są opóźnione względem listy (np. A4 Gliwice–Katowice, A1 Stryków–Łódź,
  S10, S12, DK12, DK77, DK91, DK92) — używane tylko do porównania w raporcie.
- Wynik: 162 z 406 krawędzi skierowanych płatnych (MOTORWAY 46/46, EXPRESSWAY 70/76, NATIONAL 46/264).

## Połączenia bezpłatne

Po oznaczeniu dróg płatnych 18 węzłów było osiągalnych tylko drogami płatnymi. Skrypt `find_free_links.py`
sprawdził 52 pary (ORS z avoid tollways i highways, kontrola numerów dróg z listą e-TOLL); wybrano 15 dróg:
Gdynia – Kościerzyna (DK20), Tczew – Malbork (DK22), Słupsk – Szczecinek (DK21/DK20), Koszalin – Szczecinek (DK11),
Legnica – Jelenia Góra (DW364), Nowy Targ – Nowy Sącz (DW969), Olkusz – Katowice (DW791/DW790), Pniewy – Piła (DW182),
Świebodzin – Kostrzyn nad Odrą (DW137), Puławy – Kozienice (DW738), Radomsko – Wieluń (DK42), Stryków – Kutno (DW702),
Suwałki – Mrągowo (DW655), Jarosław – Tomaszów Lubelski (DW865), Świnoujście – Stargard (DW102/DW106).
Bez dróg płatnych graf jest spójny.

## Punkty pośrednie (kolumna via)

Bez nich ORS wybierał objazd drogą ekspresową lub inną drogą w jednym kierunku (różnica długości do 1,7 razy).
Punkty ustawiono dla 14 dróg (miejscowości na trasie DK albo punkty z poprawnego kierunku przeciwnego).
Bezpłatne DK, które ORS prowadził częściowo drogą płatną, pobrano ponownie z avoid tollways.
Pozostałe różnice kierunków (≤ 14%) wynikają z wjazdu do miasta-węzła różnymi ulicami.
