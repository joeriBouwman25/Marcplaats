# Marcplaats

Onepage React-site die advertenties ophaalt via de officiële Marktplaats API en
zonder API-configuratie terugvalt op voorbeeldadvertenties.

## Starten

```bash
npm install
cp .env.example .env
npm run dev
```

De frontend draait op `http://localhost:4173`; de API-proxy op
`http://localhost:3001`.

## Marktplaats API

Vraag bij Marktplaats API-toegang aan en vul de verstrekte OAuth2-gegevens in:

```dotenv
MARKTPLAATS_CLIENT_ID=...
MARKTPLAATS_CLIENT_SECRET=...
```

Marcplaats gebruikt hiermee automatisch de OAuth2 client-credentials flow en
vernieuwt het access token wanneer nodig. De gegevens en het token blijven
uitsluitend op de server. Zoeken verloopt via `GET /v2/search` en afbeeldingen
worden via de lokale proxy geladen.

Voor tijdelijk testen kan ook `MARKTPLAATS_ACCESS_TOKEN` rechtstreeks in `.env`
worden gezet.

## GitHub Pages

Elke push naar `main` bouwt en publiceert de statische website automatisch via
GitHub Actions. De Pages-versie gebruikt de demo-advertenties, omdat GitHub
Pages geen Node.js-server voor de API-proxy kan uitvoeren.

Een extern API-backend kan later tijdens de build worden ingesteld met:

```dotenv
VITE_API_BASE_URL=https://api.example.nl
```
