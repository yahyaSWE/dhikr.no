# Visuell verifiering

Original från [dhikr.no](https://www.dhikr.no/). Kopian kördes på [127.0.0.1:4317](http://127.0.0.1:4317/). Skärmbildsparen finns i webbläsarjämförelserna i chatten. Varje par togs i samma webbläsarflik, med samma CSS-viewport, ljust tema och avvisade analyscookies. Webbläsaren returnerade JPEG-bilder i samma storlek för båda sidor i varje par. Ingen ytterligare skalning användes.

| Vy | CSS-viewport | JPEG-pixlar per bild | Jämförelse |
| --- | --- | --- | --- |
| Startsida | 1280 × 900 | 1265 × 889 | Identiska bildfiler |
| Startsida | 390 × 844 | 375 × 812 | Identiska bildfiler |
| Morgen og kveld med vald underkategori | 1280 × 900 | 1265 × 889 | Identiska bildfiler |
| Allah! Opphøy og bevar vår profet Muhammad | 390 × 844 | 375 × 812 | Samma layout och innehåll vid visuell jämförelse. JPEG-filerna skiljer sig. |

Rubriker, norsk brödtext, arabiska tecken och radbrytningar jämfördes. Amiri och Inter hade samma uppmätta layoutvärden i de testade vyerna. Logotypen, bakgrundsgradienten, kategoriernas placering, artikelkorten och ljudspelarens visuella utformning stämde överens i jämförelsen. Ingen avvikelse i det publika gränssnittet krävde en visuell ändring. Artikelvyn har en horisontell rullningslist på den testade mobilstorleken i båda versionerna.

I den lokala webbläsaren testades val av nödvändiga cookies, temaväxling, öppning och stängning av menyn, menysökning, filtrering på underkategori, kategorisökning, navigering till en artikel och tillbaka, lokal ljuduppspelning med tangentbord och öppning av inloggningsvyn. Inga konsolvarningar eller konsolfel rapporterades vid kontrollen. HTTP-kontroller verifierade samtliga 269 artiklar, 26 kategorier, lokala typsnitt och byteintervall för alla 246 ljudfiler.

Inloggningsvyn ingick i den första jämförelsen. Inför Vercel-bygget togs vyn och inloggningslänken bort enligt önskemål. En ny kontroll bekräftade att den publika sidfoten, artikelnavigeringen och ljuduppspelningen fortfarande fungerar.

final result: passed
