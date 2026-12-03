# Vlog IT

Aplicatie web pentru publicarea si votarea vlogurilor. Frontend-ul foloseste React + Vite, iar API-ul Express este scris in TypeScript.

## Cerinte

- Node.js 20 sau mai nou
- npm

## Pornire locala

1. Instaleaza dependentele:

   ```bash
   npm install
   npm install --prefix server
   ```
2. Copiaza `server/.env.example` in `server/.env` si configureaza MongoDB si `JWT_SECRET`.
3. Porneste frontend-ul si backend-ul in modul watch:

   ```bash
   npm run dev
   ```

Frontend-ul va porni la `http://localhost:5173`, iar API-ul la `http://localhost:5000`. Modificarile in codul clientului si al serverului sunt reincarcate automat.

## Structura

- `client/` — aplicatia React: pagini, componente, contextul de autentificare si apeluri API.
- `server/` — API-ul Express scris integral in TypeScript.

## API initial

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/auth/forgot-password/verify`, `POST /api/auth/forgot-password/reset`
- `GET /api/vlogs`, `POST /api/vlogs`, `GET /api/vlogs/:id`
- `PATCH /api/vlogs/:id`, `DELETE /api/vlogs/:id`, `POST /api/vlogs/:id/like`
- `GET /api/vlogs/leaderboard`, `GET /api/tags`

Rutele de creare si modificare continut necesita autentificare. Autentificarea este un punct de pornire pentru proba; inainte de publicare, configureaza secrete puternice si revizuieste setarile de securitate.

## De implementat in continuare

- Upload video si imagini intr-un serviciu de stocare.
- Autentificarea Google.
- Interfata completa conform designului Figma si finisarea responsive.
- Teste automate, validari suplimentare si configurare de productie.
