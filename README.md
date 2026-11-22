# Vlog IT

Aplicatie web pentru publicarea si votarea vlogurilor. Frontend-ul foloseste React + Vite. Momentan, aplicatia poate fi pornita si vizualizata fara backend sau MongoDB.

## Cerinte

- Node.js 20 sau mai nou
- npm

## Pornire locala

1. Instaleaza dependentele frontendului:

   ```bash
   npm install --prefix client
   ```
2. Porneste frontendul din radacina:

   ```bash
   npm run dev
   ```

Frontend-ul va porni, de regula, la `http://localhost:5173`. Comanda nu porneste backendul.

## Structura

- `client/` — aplicatia React: pagini, componente, contextul de autentificare si apeluri API.
- `server/` — API-ul Express, pastrat separat si nefolosit la pornirea frontendului.

## API initial

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/vlogs`, `POST /api/vlogs`, `GET /api/vlogs/:id`
- `PATCH /api/vlogs/:id`, `DELETE /api/vlogs/:id`, `POST /api/vlogs/:id/like`
- `GET /api/vlogs/leaderboard`, `GET /api/tags`

Rutele de creare si modificare continut necesita autentificare. Autentificarea este un punct de pornire pentru proba; inainte de publicare, configureaza secrete puternice si revizuieste setarile de securitate.

## De implementat in continuare

- Upload video si imagini intr-un serviciu de stocare.
- Resetarea parolei si autentificarea Google.
- Interfata completa conform designului Figma si finisarea responsive.
- Teste automate, validari suplimentare si configurare de productie.
