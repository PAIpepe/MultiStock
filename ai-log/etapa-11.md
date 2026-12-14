# Jurnal AI — Etapa 11: Autentificare (JWT)

## Conversații
https://share.gemini.google/NEiljKnx2iLT

## Ce am cerut și ce am generat
- Implementarea autentificării pe bază de token JWT și parole hash-uite cu `bcryptjs` (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`).
- Protejarea rutelor `/stocuri` din backend cu middleware-ul `requireAuth` și aplicarea regulii de proprietate (`user_id` preluat exclusiv din `req.user.id`, inclusiv la editare și transfer între depozite).
- Crearea contextului `AuthContext`, a componentei `ProtectedRoute` și a paginilor `LoginPage` și `RegisterPage` în React, împreună cu actualizarea antetului din `Layout.jsx`.

## Ce am adaptat și verificat manual
- Am configurat doi utilizatori demo în `database/schema.sql` (`ana@multistock.local` și `bogdan@multistock.local`, parolă `parola123` salvată ca hash bcrypt) și am împărțit produsele între `user_id = 1` și `user_id = 2`.
- Am păstrat rutele specifice aplicației MultiStock (`/` pentru hartă, `/inventar` pentru lista de produse și `/stocuri/:id` pentru detalii) în interiorul `<ProtectedRoute />`, menținând `/despre`, `/login` și `/register` publice.
- Am verificat în browser și cu cereri HTTP:
  - Accesarea `/inventar` fără autentificare redirecționează către `/login`, iar după autentificare revine la pagina cerută inițial.
  - Parolele sunt stocate în tabela `users` exclusiv sub formă de hash `$2b$10$...`.
  - Fiecare utilizator își vede doar propriile produse; accesarea unui ID aparținând altui utilizator întoarce `404`.
  - Reîncărcarea paginii (`F5`) păstrează sesiunea prin `/auth/me`, iar butonul `Ieșire` șterge token-ul și închide sesiunea.