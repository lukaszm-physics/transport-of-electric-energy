# Överföring av elektrisk energi

Varför använder man hög spänning för att överföra elektrisk energi över långa avstånd? I den här interaktiva webbillustrationen ska elever kunna undersöka hur överföringsspänningen påverkar energiförlusterna i en kraftledning.

**Projektstatus**  
Den första interaktiva versionen är klar för granskning.

## Kör lokalt

Starta en webbserver i projektmappen med `python3 -m http.server 8765 --bind 127.0.0.1` och öppna [illustrationen](http://127.0.0.1:8765/). Sidan hämtar texter från JSON och behöver öppnas via HTTP eller HTTPS.

Välj **Fördubbla** för att jämföra 10 kV med 20 kV. Under **Driftläge** ändrar du byns effektbehov. Under **Kraftledning och tid** väljer du material, avstånd, ledararea och tid. **Spara som jämförelse** sparar den aktuella spänningen tills du återställer eller laddar om sidan.

## Från kraftverket till byn

Kraftverket modelleras som en växelspänningskälla. En kraftledning leder strömmen till en by, där en transformator sänker spänningen till en nivå som hushållen kan använda. Ledningens resistans gör att en del av den tillförda energin omvandlas till inre energi i ledningarna och omgivningen.

## Vad händer om spänningen fördubblas?

Som utgångspunkt föreslås en förenklad enfasmodell med effektfaktor 1 och en ideal transformator. Spänning och ström anges som effektivvärden. Vi jämför två fall där byn tar emot samma effekt och ledningens resistans är oförändrad.

| Storhet | Samband | Enhet |
| --- | --- | --- |
| Effekt som byn tar emot | P = U · I | watt (W) |
| Ström i ledningen | I = P / U | ampere (A) |
| Förlusteffekt i ledningen | P_förlust = I² · R | watt (W) |
| Ökning av ledningarnas och omgivningens inre energi under drifttiden t vid konstant effekt | E_förlust = P_förlust · t | joule (J) |

Här är U spänningen i volt (V) på transformatorns högspänningssida i byn. R är den sammanlagda resistansen i ohm (Ω) för fram- och återledningen. Drifttiden t anger hur många sekunder (s) de valda inställningarna gäller.

**När spänningen fördubblas halveras strömmen.** Eftersom förlusteffekten beror på strömmen i kvadrat sjunker den till en fjärdedel. Under lika lång tid blir ökningen av inre energi i ledningarna och omgivningen därför en fjärdedel så stor.

## Filstruktur

| Fil | Innehåll |
| --- | --- |
| `physics.js` | Ekvationer i läsbara funktioner med kommentarer om SI-enheter och antaganden |
| `content.json` | All undervisningstext och alla etiketter |
| `index.html` | Sidans startpunkt |
| `ui.js` | Reglage och grafik |
| `styles.css` | Sidans utseende |

Illustrationen ska byggas med vanlig HTML, CSS och JavaScript utan ramverk, byggsteg eller backend. Relativa filsökvägar gör att den kan publiceras på GitHub Pages.


## Driftlägen

Vid **reglerad polspänning** håller kraftverket hushållens spänning vid 230 V. Vid **konstant polspänning** används kraftverkets polspänning vid 100 kW och 10,6 Ω för den valda märkspänningen. Ändrar du märkspänningen väljer du också en ny transformatoromsättning och en ny fast polspänning.

Byn modelleras som en konstant effektlast. För en given inställning av effektbehovet P gäller I = P / U₁. Vid fast polspänning Uₖ använder modellen högspänningslösningen till U₁² − Uₖ U₁ + RP = 0. Alla reglagekombinationer ligger inom området där denna lösning finns.

## Ledningens resistans

Modellen använder R = ρ · 2L / A med enkel väg L i meter och ledararea A i kvadratmeter. Gränssnittet visar km och mm². Med 10 km och 50 mm² blir resistansen 10,6 Ω för aluminium och 6,88 Ω för koppar. Resistiviteten hålls konstant enligt [HyperPhysics tabell vid 20 °C](https://hyperphysics.phy-astr.gsu.edu/hbase/Tables/rstiv.html).
