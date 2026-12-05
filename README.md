# Vlog IT

Vlog IT este o platformă web pentru comunitatea departamentului de IT, unde utilizatorii pot publica vloguri, descoperi conținut și interacționa prin voturi și comentarii.

## Ce poate face aplicația

- permite crearea unui cont și autentificarea utilizatorilor;
- afișează toate vlogurile într-un feed, împreună cu un clasament al celor mai apreciate;
- permite căutarea vlogurilor și filtrarea acestora după tag-uri;
- deschide un vlog într-un mod de vizualizare cu titlu, descriere, tag-uri, vizualizări și comentarii;
- permite utilizatorilor autentificați să voteze, să comenteze și să urmărească vizualizările;
- oferă utilizatorilor o pagină de profil pentru publicarea, editarea și ștergerea propriilor vloguri;
- permite încărcarea unui fișier video și a unei imagini de copertă pentru fiecare vlog;
- permite utilizatorilor să-și editeze numele și numărul de telefon;
- permite recuperarea parolei prin verificarea adresei de email și a numărului de telefon asociat contului;
- păstrează sesiunile utilizatorilor prin cookie-uri HTTP-only.

## Cum funcționează

### Experiența utilizatorului

Pagina principală prezintă identitatea aplicației și legătura către comunitate. Utilizatorii pot naviga către feed pentru a căuta vloguri, pot filtra conținutul după tag-uri și pot deschide orice vlog pentru redare.

Vizualizarea unui vlog este accesibilă tuturor, iar voturile și comentariile necesită autentificare. Fiecare utilizator poate avea o singură vizualizare contabilizată per vlog. Voturile pot fi adăugate sau retrase, iar clasamentul este calculat în funcție de numărul de voturi.

### Cont și profil

Înregistrarea și autentificarea sunt validate atât în interfață, cât și de API. După autentificare, utilizatorul poate accesa pagina de profil, unde își poate actualiza datele și poate administra vlogurile publicate.

### Conținut și fișiere

Un vlog conține un titlu, o descriere, unul sau mai multe tag-uri, o imagine de copertă opțională și un fișier video opțional. Fișierele sunt validate după tip și sunt stocate local în server, iar informațiile despre vlog și relațiile dintre utilizatori sunt păstrate în MongoDB.

## Tehnologii

- React și React Router pentru interfața web;
- Vite pentru dezvoltarea și construirea aplicației client;
- Express și TypeScript pentru API;
- MongoDB și Mongoose pentru stocarea datelor;
- JWT și cookie-uri HTTP-only pentru autentificare;
- Multer pentru încărcarea fișierelor video și de imagine.

## Structura proiectului

- `client/` — aplicația React: pagini, componente, profil, autentificare și comunicarea cu API-ul;
- `server/` — API-ul Express: rutări, controlere, modele, autentificare și gestionarea fișierelor;
- `README.md` — documentația utilizatorilor și dezvoltatorilor;
- `server/.env` — configurarea locală necesară API-ului.
