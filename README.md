# Rome in Two Takes

**Rome in Two Takes** is an interactive web project that explores the city of Rome through six iconic Italian films (*Rome, Open City*, *Bellissima*, *Mamma Roma*, *A Special Day*, *The Great Beauty*, and *There's Still Tomorrow*). 
Rather than treating the city as a simple backdrop, the project reconnects cinematic scenes to their real filming locations across two complementary itineraries:
- **Historical Journey**: traces the political, historical, and urban transformation of Rome from Fascism to the present day.
- **Women & Urban Space**: follows the progressive movement of female characters from domestic spaces into public life and the streets of the city.

The entire website can be explored across **seven historical and speculative visual themes** (1650s, 1850s, 1900s, 1940s, 1960s, 1990s, and 2035) applied to a single shared HTML structure.

## Data Architecture (JSON & `fetch`)
To keep the HTML clean and avoid reloading the page on every interaction, itinerary texts, metadata, and cartographic data are stored in external JSON files (`json/dati_tour.json`, `json/mappa.geojson`, and `json/spostamenti.json`).  
A single script (`java/base.js`) loads these files asynchronously via **`fetch()`** and dynamically populates the page, allowing users to switch reading levels (*Child / Normal / Scholar*, *Less / More / Did you know?*), inspect metadata, filter routes on the Leaflet map, and switch historical themes in real time without ever reloading the page.

## How to View the Website
You can view the project in two ways:
1. **Online via link**: by opening [https://romein2takes.github.io/RomeIn2Takes/](https://romein2takes.github.io/RomeIn2Takes/)
2. **Locally with Visual Studio Code**:
   - Download or clone this repository and open the project folder in **Visual Studio Code**.
   - Right-click on `index.html` and select **"Open with Live Server"** (required so that `fetch()` can properly load the local JSON files).

---

### Credits
Project developed by **Maria Cavaleri**, **Francesca Gaeta**, and **C. Kielyn Madayag** for the course *Information Modeling and Web Technologies* (Master's Degree in *Digital Humanities and Digital Knowledge*, University of Bologna).
