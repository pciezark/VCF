# 2V0-17.25 VCP-VCF 9.0 Administrator — Exam Simulator & Question Bank

Interaktywna aplikacja webowa oraz ustrukturyzowana baza **200 pytań egzaminacyjnych (`Q001`–`Q200`)** do nauki i symulacji egzaminu certyfikacyjnego **VMware Certified Professional – VMware Cloud Foundation 9.0 Administrator (2V0-17.25)**.

## Funkcje aplikacji

- **Domyślny egzamin próbny: 50 pytań** losowanych proporcjonalnie ze wszystkich 9 testowanych obszarów oficjalnego blueprintu Broadcom 2V0-17.25 (`Section 2` oraz `Section 4`).
- Możliwość wyboru liczby pytań: `20` (szybki test), `50` (domyślny), `60` (pełny format egzaminu 2V0-17.25) lub `200` (cała baza) oraz filtrowania po wybranych działach.
- **Tryb Egzaminacyjny** (odliczający stoper + ukryty klucz do zakończenia, jak na Pearson VUE) oraz **Tryb Nauki** (natychmiastowe sprawdzanie odpowiedzi z wyjaśnieniem po polsku).
- Tasowanie kolejności opcji A–E przy każdej próbie, flagowanie pytań do powtórki (`F`), nawigator pytań z filtrami, skróty klawiszowe (`A–E` / `1–5`, `←`/`→`), autozapis sesji w `localStorage` oraz historia podejść.
- Raport końcowy z wynikiem procentowym i skalowanym **100–500** (próg zaliczenia 300), rozkładem wyników na 9 obszarów blueprintu, wydrukiem/zapisem do PDF oraz trybem **„Powtórz tylko błędne pytania”**.
- **Import CSV z Google Sheets (`Baza_Pytan`)** — pozwala łatwo dodawać lub edytować własne pytania.

## Uruchomienie

- **Lokalnie:** otwórz `index.html` bezpośrednio w dowolnej przeglądarce (Chrome / Edge / Firefox) — aplikacja nie wymaga backendu ani procesu budowania.
- **Online (GitHub Pages):** w ustawieniach repozytorium (`Settings -> Pages`) wybierz `Deploy from a branch`, gałąź `main` i katalog `/ (root)`. Aplikacja będzie dostępna pod adresem `https://bsobczyk.github.io/VCF/`.

---

## Pochodzenie pytań i metodologia opracowania

### Skąd pochodzą pytania?
Baza **200 pytań (`Q001`–`Q200`)** jest **autorskim, edukacyjnym zbiorem pytań treningowych** wygenerowanym i zweryfikowanym specjalnie pod kątem wymagań egzaminu **Broadcom 2V0-17.25 (VMware Cloud Foundation 9.0 Administrator)** na podstawie publicznie dostępnych źródeł technicznych:

1. **Oficjalny przewodnik egzaminacyjny Broadcom (2V0-17.25 Exam Guide / Blueprint)** — struktura bazy została w 100% odwzorowana na wszystkich 9 aktywnych, testowanych obszarach blueprintu:
   - *Section 2 – VMware Cloud Foundation (VCF) Fundamentals*: `2.1` Modern Private Cloud Vision, `2.2` VMware Compute Fundamentals, `2.3` VMware Storage Fundamentals, `2.4` VMware Network Fundamentals, `2.5` VMware vSphere Kubernetes Service (VKS).
   - *Section 4 – Deploy, Configure, and Operate VMware Cloud Foundation (VCF)*: `4.1` VCF: Deploy and Configure, `4.2` VCF: Manage, `4.3` VCF: Operations, `4.4` VCF: Consume and Automate.
   - *(Sekcje 1, 3 i 5 oficjalnego blueprintu Broadcom dla 2V0-17.25 nie zawierają testowanych celów egzaminacyjnych.)*
2. **Oficjalna dokumentacja techniczna Broadcom / VMware VCF 9.0 (TechDocs)** — zagadnienia i scenariusze zostały oparte o aktualną architekturę **VCF 9.0** (a nie przestarzałe nazewnictwo VCF 5.x / Aria), m.in.:
   - *VCF Installer* (zastępujący Cloud Builder), *VCF Fleet* i *VCF Operations Fleet Management*,
   - *VCF Identity Broker* (tryb *Embedded* oraz 3-węzłowy *Appliance / Instance HA*) i *VCF Single Sign-On*,
   - *VCF Offline Depot*, *VCF Download Tool*, *Broadcom Download Token* oraz *VCF 9.0 Offline Licensing*,
   - *vSAN ESA* (Adaptive RAID-5 `2+1`/`4+1`, single-tier NVMe pool, native snapshots, vSAN Max),
   - *NSX VPC* (`Public`, `Private`, `Isolated`), *Transit Gateway*, *Converged VDS*, *NSX DFW* i *NSX Traceflow*,
   - *vSphere Supervisor*, *vSphere Kubernetes Service (VKS)*, `builtin-generic` *ClusterClass*, *Local Consumption Interface (LCI)*, `kubectl vsphere` i *VCF CLI* (`vcf context`),
   - *Memory Tiering over NVMe*, *vSphere Live Patching* oraz *vSphere Configuration Profiles*,
   - *VCF Operations* (HA/CA, Cloud Proxy, Collector Groups, Troubleshooting Workbench, What-If, Compliance, Logs, Networks) oraz *VCF Automation 9.0* (*All Apps* vs *VM Apps* Organizations, Regions, Provider Gateways, IP Blocks, Governance Policies, ABX/vRO Extensibility).
3. **Publicznie dostępne materiały edukacyjne i przykładowe wzorce pytań egzaminacyjnych** — posłużyły jako wzorzec stylu (pytania scenariuszowe, format jednokrotnego i wielokrotnego wyboru `Choose two.` / `Choose three.`, pytania w języku angielskim zgodnym z oficjalnym językiem egzaminu + merytoryczne wyjaśnienia po polsku).

> **Ważna informacja (Zgodność z zasadami certyfikacji):**
> Ta baza **nie zawiera wyciekniętych pytań z rzeczywistych egzaminów (braindumps)** ani materiałów chronionych umową NDA Broadcom. Jest niezależnym zbiorem treningowym stworzonym wyłącznie do rzetelnej nauki i weryfikacji wiedzy z architektury VCF 9.0.

### Proces przygotowania i walidacji
- Każde pytanie posiada unikalne `ID` (`Q001`–`Q200`), przypisanie do sekcji i obszaru blueprintu, poziom trudności, typ (`Single Choice` / `Multi Select (2)` / `Multi Select (3)`), 4 lub 5 opcji odpowiedzi, klucz odpowiedzi oraz polskie wyjaśnienie.
- Opcje odpowiedzi `A–E` są deterministycznie tasowane skryptem budującym, aby uniknąć przewagi konkretnej litery w kluczu.
- Baza jest utrzymywana równolegle w Google Sheets (do wygodnej edycji i eksportu CSV) oraz jako statyczny plik `questions.js` w tym repozytorium.

---

## Struktura bazy 200 pytań wg blueprintu 2V0-17.25

| Sekcja | Obszar egzaminacyjny (Objective) | Liczba pytań | Udział % | Single Choice | Multi Select |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Section 2 – VCF Fundamentals | `2.1 Modern Private Cloud Vision` | 12 | 6,0% | 8 | 4 |
| Section 2 – VCF Fundamentals | `2.2 VMware Compute Fundamentals` | 20 | 10,0% | 16 | 4 |
| Section 2 – VCF Fundamentals | `2.3 VMware Storage Fundamentals` | 20 | 10,0% | 17 | 3 |
| Section 2 – VCF Fundamentals | `2.4 VMware Network Fundamentals` | 18 | 9,0% | 15 | 3 |
| Section 2 – VCF Fundamentals | `2.5 vSphere Kubernetes Service (VKS)` | 18 | 9,0% | 15 | 3 |
| Section 4 – Deploy, Configure, and Operate | `4.1 VCF: Deploy and Configure` | 30 | 15,0% | 22 | 8 |
| Section 4 – Deploy, Configure, and Operate | `4.2 VCF: Manage` | 30 | 15,0% | 25 | 5 |
| Section 4 – Deploy, Configure, and Operate | `4.3 VCF: Operations` | 26 | 13,0% | 22 | 4 |
| Section 4 – Deploy, Configure, and Operate | `4.4 VCF: Consume and Automate` | 26 | 13,0% | 21 | 5 |
| **RAZEM** | **Wszystkie 9 testowanych obszarów** | **200** | **100,0%** | **161 (80,5%)** | **39 (19,5%)** |

- **Rozkład poziomów trudności:** Podstawowy: `36` (`18,0%`) • Średni: `143` (`71,5%`) • Zaawansowany: `21` (`10,5%`).
- **Rozkład poprawnych liter (Single Choice, 161 pytań):** `A`: 42 • `B`: 33 • `C`: 51 • `D`: 35.
- **Pytania wielokrotnego wyboru (39 pytań):** `36` z 2 poprawnymi odpowiedziami + `3` z 3 poprawnymi odpowiedziami.

---

## Raport z audytu jakości bazy pytań — 2V0-17.25 (VCF 9.0 Administrator)

**Wersja audytu:** v3 (po wdrożeniu **Pakietu 1** poprawek merytorycznych oraz **Pakietu 2** pełnej kalibracji psychometrycznej)  
**Audytowany zakres:** wszystkie `200` pytań (`Q001`–`Q200`)  
**Metoda audytu:** automatyczna walidacja strukturalna i psychometryczna (`audit_questions.py`) + symulacja strategii zgadywania (*najdłuższa* vs *najkrótsza* opcja) + weryfikacja techniczna kluczowych faktów VCF 9.0 w dokumentacji Broadcom.

### 1. Tabela ocen (Scorecard — v3)

| Obszar audytu | Audyt v1 (przed) | Audyt v3 (aktualny) | Ocena | Status / komentarz |
| :--- | :---: | :---: | :---: | :--- |
| **Integralność strukturalna** | 200 / 200 (100%) | **200 / 200 (100%)** | Celująca | `0` błędów ID, `0` duplikatów opcji, pełna zgodność kluczy z typem pytania. |
| **Poprawność merytoryczna (VCF 9.0)** | 193 / 200 (96,5%) | **200 / 200 (100%)** | Celująca | `0` błędów krytycznych i `0` niejasności po wdrożeniu Pakietu 1 (`7` poprawek). |
| **Unikalność pytań (brak duplikatów)** | 200 / 200 (100%) | **200 / 200 (100%)** | Celująca | `0` duplikatów wśród `19 900` par pytań (`Q094`/`Q197` `0.50`, `Q049`/`Q156` `0.47`). |
| **Pokrycie oficjalnego blueprintu** | 9 / 9 obszarów | **9 / 9 obszarów** | Celująca | Równomierne pokrycie Sekcji 2 (`44%`) oraz Sekcji 4 (`56%`). |
| **Brak efektu długości (Length Bias)** | 78 silnych / 50 umiark. | **0 / 200 (100% OK)** | Celująca | Maks. stosunek długości `1,134×`, średnia `0,955×`; `0` nawiasów-podpowiedzi (było `74`). |
| **Realizm dystraktorów** | 27 słabych opcji | **200 / 200 (100%)** | Celująca | `0` słabych/absurdalnych dystraktorów — wszystkie opcje pochodzą ze stosu VMware/VCF. |

### 2. Symulacja odporności na zgadywanie po długości opcji

| Strategia zgadywania bez czytania treści | Przed poprawką (v1/v2) | Po poprawce (v3) | Poziom losowy |
| :--- | :---: | :---: | :---: |
| **Single Choice — zawsze najdłuższa opcja** | 127 / 161 (**78,9%**) ❌ | **38 / 161 (23,6%)** ✅ | 25,0% |
| **Single Choice — zawsze najkrótsza opcja** | — | **41 / 161 (25,5%)** ✅ | 25,0% |
| **Multi Select — N najdłuższych opcji** | 26 / 39 (**66,7%**) ❌ | **0 / 39 (0,0%)** ✅ | ~10,0% |
| **Multi Select — N najkrótszych opcji** | — | **1 / 39 (2,6%)** ✅ | ~10,0% |

*Wynik strategii „wybieraj najdłuższą odpowiedź” na całym zestawie 200 pytań spadł z ok. **76% (405/500 — ZALICZONY)** do **19,0% (176/500 — NIEZALICZONY)**, a strategii „najkrótsza odpowiedź” wynosi **21,0% (184/500 — NIEZALICZONY)** — długość opcji nie zdradza już poprawnej odpowiedzi.*

### 3. Historia wdrożonych pakietów poprawek

- **Pakiet 1 (Poprawki merytoryczne VCF 9.0 — 7 pytań):** naprawiono `Q156` (`2 hosts` dla NFS/FC VI Workload Domain) i `Q151` (współdzielenie VLAN dla Edge TEP i Host TEP na Converged VDS) oraz doprecyzowano `Q049`, `Q030`, `Q111`, `Q073` i `Q136`.
- **Pakiet 2 (Kalibracja psychometryczna — wszystkie 200 pytań):** usunięto wszystkie nawiasowe dopowiedzenia z opcji odpowiedzi (przeniesione wyłącznie do wyjaśnień PL), wyrównano długość poprawnych odpowiedzi i dystraktorów (`mean = 0,955×`, `max = 1,134×`), wyeliminowano efekt odwrotny (*shortest bias*) oraz zastąpiono 27 zbyt oczywistych dystraktorów realistycznymi opcjami z ekosystemu VMware/VCF 9.0.

## Wersja mobilna Firefox
Ta paczka zawiera poprawiony układ dla telefonów (Firefox Android): większe pola dotykowe, dolny pasek statusu egzaminu, jednokolumnowy ekran pytania, responsywny nawigator oraz modal jako bottom sheet. Poprawiono również obsługę odpowiedzi F/G i zabezpieczono aplikację na wypadek ograniczenia localStorage.

Najpewniejsze uruchomienie na telefonie: opublikuj cały katalog przez GitHub Pages albo dowolny serwer HTTP/HTTPS. Otwieranie `index.html` bezpośrednio z ZIP lub przez podgląd pliku w OneDrive/SharePoint może blokować skrypty i localStorage w Firefoxie.
