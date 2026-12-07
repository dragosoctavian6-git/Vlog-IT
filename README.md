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
- Express și TypeScript pentru API si backend;
- MongoDB pentru stocarea datelor;
- JWT și cookie-uri HTTP-only pentru autentificare;
- Multer pentru încărcarea fișierelor video și de imagine.

## Structura proiectului

- `client/` — aplicația React: pagini, componente, profil, autentificare și comunicarea cu API-ul;
- `server/` — API-ul Express: rutări, controlere, modele, autentificare și gestionarea fișierelor;
- `README.md` — documentația utilizatorilor și dezvoltatorilor;
- `server/.env` — configurarea locală necesară API-ului.

## Ce am invatat?

Pot spune ca am invatat foarte multe lucruri noi. Desi stiam sa lucrez in web, nu am mai facut nimic pana acum folosindu-ma de React si nici de MongoDB ca si baza de date. Am descoperit ca sunt niste tool-uri foarte misto si moderne in realizarea aplicatiilor web si o sa le aplic si in proiectele mele de acum inainte.

## La ce m-am blocat:

Cel mai mult mi-a luat pana am reusit sa am un design cat mai asemanator cu cel pus in figma. Frontend-ul m-a facut cu capul de foarte multe ori. Stiam cum trebuie sa se lege codul scris pe componente, insa pana m-am obisnuit cu sintaxa React-ului a durat ceva.

## Experienta de a face proba:

Mie imi place sa dezvolt lucruri noi pentru diverse persoane, insa niciodata nu am primit niste specificatii atat de concise. De obicei, eu faceam design-ul, eu gandeam functiile aplicatiei, etc. Mi-a placut sa lucrez proba deoarece aveam toate aceste lucruri puse intr-un document si a mers totul mult mai lin. Simt si ca am invatat ceva nou, ce ma poate ajuta pe viitor
