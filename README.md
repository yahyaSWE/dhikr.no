# Dhikr.no

Kopia av den publika webbplatsen med 26 kategorier, 269 artiklar, 246 ljudfiler och lokala typsnitt.

## Publicera på Vercel

1. Importera GitHub-repot i Vercel och välj grenen `main` för produktion.
2. Behåll repo-roten som projektets rotmapp. `vercel.json` anger byggkommandot `npm run build`.
3. Kontrollera startsidan, en direktlänk till en artikel och ljuduppspelning på den tilldelade `vercel.app`-adressen innan du kopplar `dhikr.no`.

Bygget lägger statiska filer och funktionen för artikeldata och sökning i `.vercel/output/`. Ljudfilerna levereras direkt som statiska filer med typen `audio/mpeg`.

## Kör lokalt

Kräver Node.js 22 eller senare. Från projektmappen kör du `npm start` och öppnar [http://127.0.0.1:4317](http://127.0.0.1:4317). Projektet har inga npm-beroenden att installera.

## Egen hosting

Kopiera projektet till webbservern och kör `npm start` från projektmappen. Kör processen under en tjänstehanterare eller din hostingleverantörs Node-runtime. Servern lyssnar på `127.0.0.1:4317` som standard. Sätt `PORT` för en annan port och `HOST` till `0.0.0.0` om driftmiljön behöver nå processen från en annan container eller maskin. Lägg HTTPS framför processen och vidarebefordra hela webbplatsen, inklusive `/api/` och `/objects/uploads/`, till Node-servern.

Originalets kanoniska SEO-adresser använder `https://dhikr.no`. Sätt miljövariabeln `GA_MEASUREMENT_ID` om du vill koppla sidan till din Google Analytics-egendom. På Vercel läses variabeln vid bygget. Analytics är avstängt som standard och aktiveras för besökare som godkänner cookies när ett giltigt mät-ID finns.

## Redigera innehållet

- Redigera artiklar i `data/article-details.json`. Om du ändrar titel eller ingress, uppdatera gärna både `title` och `titleNorwegian` respektive `excerpt` och `excerptNorwegian`. Artikelsidorna använder de norska fälten när de finns, och sökningen använder `title` och `excerpt`.
- Redigera kategorier och deras underkategorier i `data/categories.json`. Artiklar kopplas till dem via `categoryId` och `subcategoryId`.
- Starta om den lokala servern efter en ändring. En push till `main` bygger om produktionen när Git-integrationen är ansluten.

Frontendfilerna under `public/assets/` kommer från det publicerade bygget på dhikr.no. De använder lokala typsnitt, och analys-ID anges via serverkonfiguration. För att arbeta med de redigerbara komponenterna behövs en export av originalprojektet.
