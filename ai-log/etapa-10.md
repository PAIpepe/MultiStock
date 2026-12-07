## Jurnal AI - Etapa 10: Bază de date relațională (MariaDB și Docker)

## Conversații
https://share.gemini.google/mGFS4uGdI7nB

**Obiectivele etapei:**
Înlocuirea stocării în memorie din backend cu o bază de date relațională **MariaDB** rulată în Docker (`docker-compose.yml`), definirea unei scheme cu 3 tabele relaționale (`users`, `categorii`, `stocuri`) și date inițiale în `database/schema.sql`, izolarea credențialelor prin fișiere `.env` ignorate de Git, conectarea serverului Express prin `mysql2/promise` cu interogări parametrizate (`?`) și `LEFT JOIN`, precum și adaptarea frontendului React și a fișierului `tw.json` pentru lucrul cu categorii dinamice (`categorie_id` și `categorie_nume`).

**Prompt-uri și Soluții principale explorate cu asistentul AI:**

1. **Configurarea infrastructurii Docker, a schemei SQL și a variabilelor de mediu:**
  - *Prompt:* "Cum configurez baza de date MariaDB în Docker și variabilele de mediu fără să expun parolele pe GitHub?"
  - *Soluție:* Am configurat `docker-compose.yml` cu imaginea `mariadb:11`, `healthcheck` (`healthcheck.sh --connect --innodb_initialized`), volum persistent (`db_data`), mapare de port `3307:3306` (pentru a evita conflictul cu un serviciu local de pe `3306`) și inițializare automată din `./database:/docker-entrypoint-initdb.d`. Am creat `database/schema.sql` cu tabelele `users`, `categorii` și `stocuri`, chei străine (`user_id` cu `ON DELETE CASCADE`, `categorie_id` cu `ON DELETE SET NULL`), constrângere `ENUM` pentru cele 5 depozite (`bucuresti`, `cluj`, `timisoara`, `pitesti`, `iasi`) și date inițiale (utilizatorul demo `id = 1`, 3 categorii și 7 produse, inclusiv un produs fără categorie). Credențialele au fost izolate în `.env` (rădăcină, `backend/` și `frontend/`), excluse în `.gitignore`, păstrând în repository doar șabloanele `.env.example`.

2. **Conectarea backend-ului Express la MariaDB și protecția interogărilor:**
  - *Prompt:* "Cum conectez rutele din `backend/` la MariaDB și cum tratez cheile străine invalide?"
  - *Soluție:* Am instalat `mysql2` și `dotenv` în `backend/`, am creat pool-ul de conexiuni în `backend/src/db.js` (`charset: "utf8mb4"`) și verificarea conexiunii (`SELECT 1`) la pornire în `backend/src/server.js`. Am rescris `backend/src/routes/stocuri.js` folosind exclusiv interogări parametrizate (`?`) împotriva SQL injection, `LEFT JOIN categorii` pentru a returna `categorie_nume` și conversia `Boolean(row.in_stoc)`. Am adăugat ruta `GET /categorii` (`backend/src/routes/categorii.js`), am actualizat validarea în `backend/src/validation.js` pentru `categorie_id` (număr întreg pozitiv sau `null`) și am tratat codul de eroare `ER_NO_REFERENCED_ROW_2` în `backend/src/app.js` pentru a returna `400 Bad Request` (`{"error": "Categoria nu există"}`).

3. **Depanarea testelor API cu caractere speciale în PowerShell:**
  - *Problemă:* La testarea protecției împotriva SQL injection cu `curl.exe` în PowerShell (`-d '{\"titlu\":\"x'\''); DROP TABLE stocuri; --\"}'`), sintaxa de escape pentru ghilimele din Bash a blocat terminalul în promptul `>>`, iar dublarea apostrofului (`''`) a determinat `curl.exe` să interpreteze `--"}` ca pe un flag invalid (`option --"}: is unknown`).
  - *Soluție:* Am folosit comanda nativă PowerShell `Invoke-RestMethod` (`-Method Post -ContentType "application/json"`), confirmând atât respingerea unui `categorie_id` inexistent cu `400`, cât și salvarea în siguranță ca text a payload-ului `x'); DROP TABLE stocuri; --` cu cod `201`, urmată de ștergerea înregistrării de test prin `DELETE`.

4. **Adaptarea interfeței React și a fișierului `tw.json`:**
  - *Prompt:* "Cum actualizez formularul, cardurile și pagina hărții pentru categoriile venite din baza de date?"
  - *Soluție:* Am adăugat `fetchCategorii()` în `frontend/src/api.js` și am încărcat categoriile în paralel cu stocurile în `StocuriPage.jsx` (`Promise.all`). Am actualizat `ProdusForm.jsx` pentru a popula `<select>`-ul dinamic din API (cu opțiunea `Fără categorie` care trimite `categorie_id: null`), iar în `ProdusCard.jsx`, `ProdusDetaliuPage.jsx` și `HartaPage.jsx` am înlocuit vechiul câmp text `categorie` cu `categorie_nume` afișat condiționat. De asemenea, în `tw.json` am înlocuit `"categorie": "Electronice"` cu `"categorie_id": 1`.