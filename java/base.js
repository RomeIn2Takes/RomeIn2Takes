/* ============================================================
   GENERAL CAMBIO STILE (sempre attivo)
   ============================================================ */

(function () {

    // Trova il CSS principale della pagina
    const cssLink =
        document.getElementById('theme-style') ||
        document.querySelector('link[rel="stylesheet"]');

    // Se c'è uno stile salvato, lo applica (ripulendo eventuali vecchi stili non validi)
    const savedStyle = sessionStorage.getItem("userStyle");
    const validStyles = [
        "css/base.css",
        "css/style1650.css",
        "css/style1850.css",
        "css/style1900.css",
        "css/style1960.css",
        "css/style1990.css",
        "css/style2035.css"
    ];

    if (savedStyle && cssLink) {
        if (validStyles.indexOf(savedStyle) !== -1) {
            cssLink.setAttribute("href", savedStyle);
        } else {
            sessionStorage.setItem("userStyle", "css/base.css");
            cssLink.setAttribute("href", "css/base.css");
        }
    }


    function initBarEvents() {

    const barLinks =
        document.querySelectorAll(".bar-style .bar-item a");

    barLinks.forEach(function (link) {

        link.addEventListener("click", function (e) {

            e.preventDefault();

            const newStyle = this.getAttribute("href");

            if (cssLink && newStyle) {

                // Cambia il CSS
                cssLink.setAttribute("href", newStyle);

                // Salva lo stile selezionato
                sessionStorage.setItem("userStyle", newStyle);

                // Aggiorna la cartografia Leaflet
                document.dispatchEvent(
                    new CustomEvent('themeChanged', {
                        detail: { style: newStyle }
                    })
                );

            }

        });

    });

}


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initBarEvents
        );

    } else {

        initBarEvents();

    }

})();


/* ============================================================
   BOTTONE RESTA PREMUTO QUANDO IN FUNZIONE
   ============================================================ */

document.addEventListener('click', function (e) {

    const clickedButton =
        e.target.closest('[onclick]');

    if (!clickedButton || clickedButton.closest('.metadata-tasti')) return;


    const container =
        clickedButton.parentElement;

    if (!container) return;


    Array.from(container.children).forEach(
        function (sibling) {

            if (sibling.hasAttribute('onclick')) {

                sibling.classList.remove('active');

            }

        }
    );


    clickedButton.classList.add('active');

});


/* ============================================================
   NARRATIVE (Caricamento dinamico da json/dati_tour.json)
   ============================================================ */

function initStoryPage() {

    const scenes = document.querySelectorAll('.area-immagini');
    if (!scenes.length) {
        return;
    }

    /* ------------------------------------------------------------
       CARICAMENTO E POPOLAMENTO DATI DA JSON
       ------------------------------------------------------------ */

    function populateTourData(data) {
        if (!data || !data.itinerari) return;

        // Identifica l'itinerario attivo per pathname o conteggio massimo delle tappe
        let activeTour = data.itinerari.find(function (it) {
            return window.location.pathname.indexOf(it.source_file) !== -1;
        });

        if (!activeTour) {
            let maxMatches = -1;
            data.itinerari.forEach(function (it) {
                let matches = 0;
                it.tappe.forEach(function (tappa) {
                    if (document.getElementById(tappa.id)) {
                        matches++;
                    }
                });
                if (matches > maxMatches) {
                    maxMatches = matches;
                    activeTour = it;
                }
            });
        }

        if (!activeTour) return;

        activeTour.tappe.forEach(function (tappa) {
            const sceneEl = document.getElementById(tappa.id);
            if (!sceneEl) return;

            // 1. Popola Story (Luogo, Titolo film in corsivo, Ambiente e Livelli di lettura)
            const storyBox = sceneEl.querySelector('.story-content');
            if (storyBox && tappa.story) {
                const h3 = storyBox.querySelector('h3');
                if (h3) {
                    h3.textContent = tappa.story.place || tappa.story.title || '';

                    if (tappa.story.place && tappa.story.title) {
                        let pTitle = storyBox.querySelector('p.movie-title');
                        if (!pTitle) {
                            pTitle = document.createElement('p');
                            pTitle.className = 'movie-title';
                            pTitle.style.marginTop = '0';
                            pTitle.style.marginBottom = '10px';
                            h3.insertAdjacentElement('afterend', pTitle);
                        }
                        pTitle.innerHTML = '<em>' + tappa.story.title + '</em>';
                    }
                }

                const pEnv = storyBox.querySelector('p.movie-description');
                if (pEnv && tappa.story.environment) {
                    pEnv.textContent = tappa.story.environment;
                }

                if (tappa.story.levels) {
                    ['normal', 'child', 'scholar'].forEach(function (lvl) {
                        const lvlDiv = storyBox.querySelector('.level-' + lvl);
                        const lvlData = tappa.story.levels[lvl];
                        if (lvlDiv && lvlData) {
                            ['text-standard', 'text-more', 'text-less', 'text-didyouknow'].forEach(function (txtType) {
                                const p = lvlDiv.querySelector('.' + txtType);
                                if (p && lvlData[txtType]) {
                                    p.textContent = lvlData[txtType];
                                }
                            });
                        }
                    });
                }
            }

            // 2. Popola Metadati (Cinematic Context, Location, Project)
            const metaBox = sceneEl.querySelector('.metadata-content');
            if (metaBox) {
                const modalBoxes = metaBox.querySelectorAll('.modal-box');
                modalBoxes.forEach(function (mb) {
                    const titleTag = mb.querySelector('h3');
                    if (!titleTag) return;
                    const titleText = titleTag.textContent.toLowerCase();
                    const ul = mb.querySelector('ul');
                    if (!ul) return;

                    let metaObj = null;
                    if (titleText.indexOf('cinematic') !== -1) {
                        metaObj = tappa.cinematic_context;
                    } else if (titleText.indexOf('location') !== -1) {
                        metaObj = tappa.location;
                    } else if (titleText.indexOf('project') !== -1) {
                        metaObj = tappa.project;
                    }

                    if (metaObj) {
                        ul.innerHTML = '';
                        Object.keys(metaObj).forEach(function (key) {
                            const li = document.createElement('li');
                            const strong = document.createElement('strong');
                            strong.textContent = key + ': ';
                            li.appendChild(strong);
                            li.appendChild(document.createTextNode(metaObj[key]));
                            ul.appendChild(li);
                        });
                    }
                });
            }
        });
    }

    // Carica il file json/dati_tour.json
    fetch('json/dati_tour.json')
        .then(function (response) {
            if (!response.ok) {
                throw new Error('Impossibile caricare json/dati_tour.json: ' + response.statusText);
            }
            return response.json();
        })
        .then(function (data) {
            populateTourData(data);
        })
        .catch(function (error) {
            console.error('Errore nel caricamento dei dati del tour:', error);
        });

    /* ------------------------------------------------------------
       GESTIONE LIVELLI E VARIANTI TESTO (TELL ME)
       ------------------------------------------------------------ */

    function getActiveLevel(parentBox) {
        const levels = ['.level-normal', '.level-child', '.level-scholar'];
        for (let i = 0; i < levels.length; i++) {
            const el = parentBox.querySelector(levels[i]);
            if (el && el.style.display !== 'none') {
                return el;
            }
        }
        return parentBox.querySelector('.level-normal');
    }

    function showTextType(buttonElement, targetType) {
        const parentBox = buttonElement.closest('.story-content');
        if (!parentBox) return;
        const activeLevel = getActiveLevel(parentBox);
        if (!activeLevel) return;

        ['text-standard', 'text-more', 'text-less', 'text-didyouknow'].forEach(function (type) {
            const p = activeLevel.querySelector('.' + type);
            if (p) {
                p.style.display = (type === targetType) ? 'block' : 'none';
            }
        });
    }

    window.showStandard = function (buttonElement) {
        showTextType(buttonElement, 'text-standard');
    };

    window.showLess = function (buttonElement) {
        showTextType(buttonElement, 'text-less');
    };

    window.showMore = function (buttonElement) {
        showTextType(buttonElement, 'text-more');
    };

    window.showDidYouKnow = function (buttonElement) {
        showTextType(buttonElement, 'text-didyouknow');
    };

    function resetToStandard(parentBox) {
        const activeLevel = getActiveLevel(parentBox);
        if (!activeLevel) return;
        ['text-standard', 'text-more', 'text-less', 'text-didyouknow'].forEach(function (type) {
            const p = activeLevel.querySelector('.' + type);
            if (p) {
                p.style.display = (type === 'text-standard') ? 'block' : 'none';
            }
        });

        const tellmeButtons = parentBox.querySelectorAll('.tellme-buttons button');
        tellmeButtons.forEach(function (btn, index) {
            btn.classList.toggle('active', index === 0);
        });
    }

    function showLevel(buttonElement, targetLevel) {
        const parentBox = buttonElement.closest('.story-content');
        if (!parentBox) return;

        ['normal', 'child', 'scholar'].forEach(function (lvl) {
            const div = parentBox.querySelector('.level-' + lvl);
            if (div) {
                div.style.display = (lvl === targetLevel) ? 'block' : 'none';
            }
        });

        resetToStandard(parentBox);
    }

    window.showNormal = function (buttonElement) {
        if (buttonElement && buttonElement.closest('.tellme-buttons')) {
            showTextType(buttonElement, 'text-standard');
            return;
        }
        showLevel(buttonElement, 'normal');
    };

    window.showChild = function (buttonElement) {
        showLevel(buttonElement, 'child');
    };

    window.showScholar = function (buttonElement) {
        showLevel(buttonElement, 'scholar');
    };

    /* ------------------------------------------------------------
       COMMUTAZIONE VISTE (STORY / METADATA / QR)
       ------------------------------------------------------------ */

    function switchView(buttonElement, targetViewClass) {
        const parentBox = buttonElement.closest('.description-container-right');
        if (!parentBox) return;

        ['.story-content', '.metadata-content', '.qr-content'].forEach(function (selector) {
            const el = parentBox.querySelector(selector);
            if (el) {
                el.style.display = (selector === '.' + targetViewClass) ? (targetViewClass === 'story-content' ? 'flex' : 'block') : 'none';
            }
        });
    }

    window.showStoryView = function (buttonElement) {
        switchView(buttonElement, 'story-content');
    };

    window.showMetadataView = function (buttonElement) {
        switchView(buttonElement, 'metadata-content');
    };

    window.showQRView = function (buttonElement) {
        switchView(buttonElement, 'qr-content');
    };

    /* ------------------------------------------------------------
       MODALI
       ------------------------------------------------------------ */

    window.toggleModal = function (modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;

        if (modal.style.display === 'flex') {
            modal.style.display = 'none';
        } else {
            document.querySelectorAll('.modal-overlay, [class*="modal-overlay"]').forEach(function (m) {
                m.style.display = 'none';
            });
            modal.style.display = 'flex';
        }
    };

    window.closeOnBackground = function (event, modalId) {
        if (event.target.id === modalId) {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.style.display = 'none';
            }
        }
    };

    /* ------------------------------------------------------------
       NAVIGAZIONE SCENE (FRECCE E HASH)
       ------------------------------------------------------------ */

    let current_scene = 0;

    function update_scene() {
        scenes.forEach(function (scena, i) {
            scena.style.display = (i === current_scene) ? 'flex' : 'none';
        });
    }

    window.next_scene = function () {
        current_scene++;
        if (current_scene >= scenes.length) {
            current_scene = 0;
        }
        update_scene();
    };

    window.previous_scene = function () {
        current_scene--;
        if (current_scene < 0) {
            current_scene = scenes.length - 1;
        }
        update_scene();
    };

    const hash = window.location.hash;
    if (hash) {
        const targetScene = document.querySelector(hash);
        if (targetScene) {
            const sceneList = Array.from(scenes);
            const foundIndex = sceneList.indexOf(targetScene);
            if (foundIndex !== -1) {
                current_scene = foundIndex;
            }
        }
    }

    update_scene();
}


/* ============================================================
   PAGINA MAPPA
   ============================================================ */

function initMapPage() {

    // Se questa pagina non contiene la mappa,
    // non eseguo nulla
    if (!document.getElementById('map')) {
        return;
    }


    /* ========================================================
       CREAZIONE MAPPA
       ======================================================== */

    var map =
        L.map('map')
            .setView(
                [41.9028, 12.4964],
                12
            );


    /* ========================================================
    STILI CARTOGRAFICI
    ======================================================== */

    var mapStyles = {

        "css/base.css": {
            url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        },

        "css/style1900.css": {
            url: "https://tile.jawg.io/jawg-light/{z}/{x}/{y}{r}.png?access-token={accessToken}",
            accessToken: "TZFR1lPvaOtPUqA22q6wBAKWtWJ0U3RByHARL32LZjQ5x6OzlgL3RPhxXfcwJZKW",
            attribution:
                '&copy; <a href="https://jawg.io/">Jawg Maps</a> ' +
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        },

        "css/style1960.css": {
            url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
            attribution:
                'Tiles &copy; Esri'
        },

                "css/style1990.css": {
            url: "https://api.thunderforest.com/transport-dark/{z}/{x}/{y}{r}.png?apikey={apikey}",
            apikey: "292da98cd1ba4fdca88f81b7974d4d0d",
            attribution:
                '&copy; <a href="https://www.thunderforest.com/">Thunderforest</a>, ' +
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        },

        "css/style2035.css": {
            url: "https://tile.jawg.io/jawg-matrix/{z}/{x}/{y}{r}.png?access-token={accessToken}",
            accessToken: "TZFR1lPvaOtPUqA22q6wBAKWtWJ0U3RByHARL32LZjQ5x6OzlgL3RPhxXfcwJZKW",
            attribution:
                '&copy; <a href="https://jawg.io/">Jawg Maps</a> ' +
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        },

        "css/style1850.css": {
            url: "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, ' +
                'Tiles style by <a href="https://www.hotosm.org/">Humanitarian OpenStreetMap Team</a> ' +
                'hosted by <a href="https://openstreetmap.fr/">OpenStreetMap France</a>'
        },

         "css/style1650.css": {
            url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        },
    };


    /* ========================================================
    CAMBIO DINAMICO DELLA MAPPA
    ======================================================== */

    var currentTileLayer = null;

    function changeMapStyle(cssFile) {

        var selectedStyle = mapStyles[cssFile] || mapStyles["css/base.css"];

        // Se manca una chiave API, utilizza OpenStreetMap
        if (
            (cssFile === "css/style1990.css" && !selectedStyle.apikey) ||
            (
                (cssFile === "css/style1900.css" ||
                cssFile === "css/style2035.css") &&
                !selectedStyle.accessToken
            )
        ) {
            selectedStyle = mapStyles["css/base.css"];
        }

        var newTileLayer = L.tileLayer(
            selectedStyle.url,
            {
                attribution: selectedStyle.attribution,
                apikey: selectedStyle.apikey,
                accessToken: selectedStyle.accessToken,
                maxZoom: 19
            }
        );

        // Aggiunge il nuovo sfondo prima di rimuovere il precedente
        newTileLayer.addTo(map);
        newTileLayer.bringToBack();

        if (currentTileLayer) {
            map.removeLayer(currentTileLayer);
        }

        currentTileLayer = newTileLayer;
    }


    /* ========================================================
    STILE INIZIALE E CAMBIO TEMA
    ======================================================== */

    var initialStyle = sessionStorage.getItem("userStyle") || "css/base.css";
    var activeMapTheme = initialStyle;
    changeMapStyle(initialStyle);

    document.addEventListener('themeChanged', function (event) {
        activeMapTheme = event.detail.style;

        changeMapStyle(activeMapTheme);
        updateMap();
    });


    /* ========================================================
       DATI (caricati dinamicamente da mappa.json e spostamenti.json)
       ======================================================== */

    var locations = [];
    var historicalRoutes = [];
    var womenRoutes = [];



    /* ========================================================
       MARKER
       ======================================================== */

    var markers = [];

    var defaultMapIcon = new L.Icon.Default();

    var themedIcons = {};

    // Colori e spessori condivisi da segnaposto e percorsi
    var mapVisualStyles = {
        "css/style1900.css": {
            historical: "#303030",
            women: "#a3a3a3",
            weight: 4
        },

        "css/style1960.css": {
            historical: "#b73526",
            women: "#007f86",
            weight: 6
        },

        "css/style2035.css": {
            historical: "#48bc99",
            women: "#cf79ff",
            weight: 5
        },

        // 1990: linee al neon rosa e azzurro
        "css/style1990.css": {
            historical: "#ff007f",
            women: "#00f3ff",
            weight: 4
        },

                // 1940: percorsi a puntini, come una fila di lampadine
        "css/base.css": {
            historical: "#a3271c",
            women: "#b8862f",
            weight: 7,
            dashArray: "0.1 13"
        }, 

        "css/style1650.css": {
            historical: "#641305",
            women: "#2b1d0c",
            weight: 5
        },

        "css/style1850.css": {
            historical: "#d97757",
            women: "#3b5249",
            weight: 5
        },

    };

    function getMarkerIcon(location) {

        var style = mapVisualStyles[activeMapTheme];

        // Gli altri temi mantengono il segnaposto originale
        if (!style) {
            return defaultMapIcon;
        }

        var historical = location.narratives.includes("historical");
        var women = location.narratives.includes("women");

        var type = historical && women
            ? "both"
            : (women ? "women" : "historical");

        var key = activeMapTheme + ":" + type;

        if (!themedIcons[key]) {

            var fill = type === "both"
                ? "url(#routes)"
                : (type === "women" ? style.women : style.historical);

            var definitions =
                '<defs>' +
                    '<linearGradient id="routes" ' +
                        'x1="0%" y1="0%" x2="100%" y2="0%">' +
                        '<stop offset="50%" stop-color="' +
                            style.historical + '"/>' +
                        '<stop offset="50%" stop-color="' +
                            style.women + '"/>' +
                    '</linearGradient>' +
                '</defs>';

            var drawing = "";

            if (activeMapTheme === "css/style1900.css") {

                // Fotogramma con perforazioni laterali
                drawing =
                    '<rect x="3" y="3" width="30" height="30" ' +
                        'rx="2" fill="#242424" ' +
                        'stroke="#d1cbbd" stroke-width="1.5"/>' +

                    '<rect x="10" y="7" width="16" height="22" ' +
                        'fill="' + fill + '" ' +
                        'stroke="#d1cbbd" stroke-width="1"/>' +

                    '<path d="M6 7v3 M6 15v3 M6 23v3 ' +
                        'M30 7v3 M30 15v3 M30 23v3" ' +
                        'stroke="#d1cbbd" stroke-width="3"/>' +

                    '<circle cx="18" cy="18" r="3" fill="#efe9dc"/>';

            } else if (activeMapTheme === "css/style2035.css") {

                // Esagono con mirino centrale
                drawing =
                    '<path d="M18 2 L32 10 L32 26 ' +
                        'L18 34 L4 26 L4 10 Z" ' +
                        'fill="#101725" stroke="' + fill + '" ' +
                        'stroke-width="2.5"/>' +

                    '<circle cx="18" cy="18" r="7" ' +
                        'fill="' + fill + '" fill-opacity="0.25" ' +
                        'stroke="' + fill + '" stroke-width="1.5"/>' +

                    '<path d="M18 8v6 M18 22v6 ' +
                        'M8 18h6 M22 18h6" ' +
                        'stroke="' + fill + '" stroke-width="2"/>' +

                    '<circle cx="18" cy="18" r="2" fill="#ffffff"/>';

                } else if (activeMapTheme === "css/style1990.css") {

                // 1990: rombo al neon con un pixel giallo al centro
                drawing =
                    '<path d="M18 3 L33 18 L18 33 L3 18 Z" ' +
                        'fill="#1d0243" stroke="' + fill + '" ' +
                        'stroke-width="3"/>' +

                    '<rect x="14" y="14" width="8" height="8" ' +
                        'fill="#ffe600"/>';
            
                        } else if (activeMapTheme === "css/base.css") {

                // 1940: piccola insegna da cinema con la punta in basso.
                // Cornice scura con bordo in ottone, una fila di lampadine
                // sopra e una sotto, pannello centrale del colore dell'itinerario
                var bulbs = "";
                for (var x = 8; x <= 28; x += 4) {
                    bulbs +=
                        '<circle cx="' + x + '" cy="5.2" r="1.3" fill="#ffe3a3"/>' +
                        '<circle cx="' + x + '" cy="21.8" r="1.3" fill="#ffe3a3"/>';
                }

                                drawing =
                    '<path d="M5 2 H31 A2 2 0 0 1 33 4 V23 A2 2 0 0 1 31 25 ' +
                        'H22 L18 33 L14 25 H5 A2 2 0 0 1 3 23 V4 A2 2 0 0 1 5 2 Z" ' +
                        'fill="#221c18" stroke="#a8864a" stroke-width="1.5"/>' +

                    bulbs +

                    '<rect x="7" y="8.5" width="22" height="10" ' +
                        'fill="' + fill + '" stroke="#f3e7c8" stroke-width="1"/>';
            } else {

                // Cerchi del tema 1960
                drawing =
                    '<circle cx="18" cy="18" r="16" ' +
                        'fill="#fff9e9" stroke="#28231e" ' +
                        'stroke-width="2"/>' +

                    '<circle cx="18" cy="18" r="11" ' +
                        'fill="' + fill + '"/>' +

                    '<circle cx="18" cy="18" r="4" fill="#fff9e9"/>';

            }

            var svg =
                '<svg xmlns="http://www.w3.org/2000/svg" ' +
                    'width="36" height="36" viewBox="0 0 36 36">' +
                    definitions +
                    drawing +
                '</svg>';

            themedIcons[key] = L.icon({
                iconUrl:
                    "data:image/svg+xml;charset=UTF-8," +
                    encodeURIComponent(svg),

                iconSize: [36, 36],
                iconAnchor: [18, 18],
                popupAnchor: [0, -18]
            });
        }

        return themedIcons[key];
    }


    function setupMarkers() {

        markers = [];

        for (var i = 0; i < locations.length; i++) {

            var currentLocation =
                locations[i];


            var marker =
                L.marker([
                    currentLocation.lat,
                    currentLocation.lng
                ])
                .addTo(map)
                .bindPopup(
                    '<strong>' +
                    currentLocation.name +
                    '</strong><br>' +

                    '<em>' +
                    currentLocation.films.join(', ') +
                    '</em><br><br>' +

                    currentLocation.description
                );


            markers.push(marker);

        }

    }


    /* ========================================================
       LINEE DEI PERCORSI
       ======================================================== */

    var historicalLine;
    var womenLine;

    var currentNarrative = 'historical';


    function updateMap() {

        if (!locations || locations.length === 0) {
            return;
        }

        var visibleHistoricalRoute = [];
        var visibleWomenRoute = [];


        for (var i = 0; i < locations.length; i++) {

            var currentLocation =
                locations[i];

            markers[i].setIcon(getMarkerIcon(currentLocation));
            var matchesNarrative =
                currentNarrative === 'all' ||
                currentLocation.narratives.includes(
                    currentNarrative
                );


            if (matchesNarrative) {

                markers[i].addTo(map);


                if (
                    currentLocation.historicalOrder !== null
                ) {

                    visibleHistoricalRoute.push({

                        lat: currentLocation.lat,
                        lng: currentLocation.lng,
                        order:
                            currentLocation.historicalOrder

                    });

                }


                if (
                    currentLocation.womenOrder !== null
                ) {

                    visibleWomenRoute.push({

                        lat: currentLocation.lat,
                        lng: currentLocation.lng,
                        order:
                            currentLocation.womenOrder

                    });

                }

            }

            else {

                map.removeLayer(markers[i]);

            }

        }


        visibleHistoricalRoute.sort(
            function (a, b) {

                return a.order - b.order;

            }
        );


        visibleWomenRoute.sort(
            function (a, b) {

                return a.order - b.order;

            }
        );


        if (historicalLine) {

            map.removeLayer(historicalLine);

        }


        if (womenLine) {

            map.removeLayer(womenLine);

        }


        var routeStyle = mapVisualStyles[activeMapTheme] || {
            historical: "blue",
            women: "red",
            weight: 3
        };

        historicalLine = L.polyline(
            visibleHistoricalRoute,
            {
                color: routeStyle.historical,
                weight: routeStyle.weight,
                opacity: 1,
                dashArray: routeStyle.dashArray || null,
                lineCap: "round",
                lineJoin: "round"
            }
        );

        womenLine = L.polyline(
            visibleWomenRoute,
            {
                color: routeStyle.women,
                weight: routeStyle.weight,
                opacity: 1,
                dashArray: routeStyle.dashArray || null,
                lineCap: "round",
                lineJoin: "round"
            }
        );


        if (
            currentNarrative === 'historical'
        ) {

            historicalLine.addTo(map);

        }

        else if (
            currentNarrative === 'women'
        ) {

            womenLine.addTo(map);

        }

        else {

            historicalLine.addTo(map);
            womenLine.addTo(map);

        }


        updateLocationsList();

    }


    /* ========================================================
       ELENCO LOCATION SOTTO LA MAPPA
       ======================================================== */

    function updateLocationsList() {

        var list =
            document.getElementById(
                'locations-list'
            );


        if (!list) {
            return;
        }


        list.innerHTML = '';


        /* ====================================================
           ALL LOCATIONS
           ==================================================== */

        if (currentNarrative === 'all') {

            for (
                var i = 0;
                i < locations.length;
                i++
            ) {

                var location =
                    locations[i];


                var card =
                    document.createElement('div');


                card.className =
                    'location-card';


                var content = '';


                content +=
                    '<div class="location-info">';


                content +=
                    '<h3>' +
                    location.name +
                    '</h3>';


                content +=
                    '<p><em>' +
                    location.films.join(', ') +
                    '</em></p>';


                content +=
                    '<p>' +
                    location.description +
                    '</p>';


                if (location.historicalLink) {

                    content +=
                        '<p><a href="' +
                        location.historicalLink +
                        '">' +
                        'Explore in the Historical Journey →' +
                        '</a></p>';

                }


                if (location.womenLink) {

                    content +=
                        '<p><a href="' +
                        location.womenLink +
                        '">' +
                        'Explore in Women & Urban Space →' +
                        '</a></p>';

                }


                content += '</div>';


                card.innerHTML = content;

                list.appendChild(card);

            }


            return;

        }


        /* ====================================================
           CREO LE TAPPE
           ==================================================== */

        var stops = [];


        for (
            var i = 0;
            i < locations.length;
            i++
        ) {

            var location =
                locations[i];


            if (
                !location.narratives.includes(
                    currentNarrative
                )
            ) {

                continue;

            }


            var order;


            if (
                currentNarrative === 'historical'
            ) {

                order =
                    location.historicalOrder;

            }

            else {

                order =
                    location.womenOrder;

            }


            var existingStop =
                stops.find(
                    function (stop) {

                        return stop.order === order;

                    }
                );


            if (!existingStop) {

                existingStop = {

                    order: order,
                    locations: []

                };


                stops.push(existingStop);

            }


            existingStop.locations.push(
                location
            );

        }


        stops.sort(
            function (a, b) {

                return a.order - b.order;

            }
        );


        /* ====================================================
           CREO LE CARD
           ==================================================== */

        for (
            var i = 0;
            i < stops.length;
            i++
        ) {

            var stop =
                stops[i];


            var card =
                document.createElement('div');


            card.className =
                'location-card';


            var content = '';


            content +=
                '<div class="location-number">' +
                String(stop.order).padStart(2, '0') +
                '</div>';


            content +=
                '<div class="location-info">';


            /* =================================================
               UNA O PIÙ LOCATION NELLA STESSA TAPPA
               ================================================= */

            for (
                var j = 0;
                j < stop.locations.length;
                j++
            ) {

                var location =
                    stop.locations[j];


                if (
                    stop.locations.length > 1
                ) {

                    content +=
                        '<div class="location-subitem">';

                }


                content +=
                    '<h3>' +
                    location.name +
                    '</h3>';


                content +=
                    '<p><em>' +
                    location.films.join(', ') +
                    '</em></p>';


                content +=
                    '<p>' +
                    location.description +
                    '</p>';


                if (
                    currentNarrative ===
                        'historical' &&
                    location.historicalLink
                ) {

                    content +=
                        '<a href="' +
                        location.historicalLink +
                        '">' +
                        'Discover this stop →' +
                        '</a>';

                }


                if (
                    currentNarrative === 'women' &&
                    location.womenLink
                ) {

                    content +=
                        '<a href="' +
                        location.womenLink +
                        '">' +
                        'Discover this stop →' +
                        '</a>';

                }


                if (
                    stop.locations.length > 1
                ) {

                    content += '</div>';

                }

            }


            content += '</div>';


            card.innerHTML = content;

            list.appendChild(card);


            /* =================================================
               COLLEGAMENTO ALLA TAPPA SUCCESSIVA
               ================================================= */

            if (
                i < stops.length - 1
            ) {

                var nextStop =
                    stops[i + 1];


                var routes;


                if (
                    currentNarrative ===
                    'historical'
                ) {

                    routes =
                        historicalRoutes;

                }

                else {

                    routes =
                        womenRoutes;

                }


                var route =
                    routes.find(
                        function (route) {

                            return (
                                route.fromOrder ===
                                    stop.order &&
                                route.toOrder ===
                                    nextStop.order
                            );

                        }
                    );


                if (route) {

                    var routeBox =
                        document.createElement(
                            'div'
                        );


                    routeBox.className =
                        'route-connection';


                    var routeContent = '';


                    routeContent +=
                        '<div class="route-main-info">';


                    routeContent +=
                        '↓ &nbsp;' +
                        route.transport +
                        ' · ' +
                        route.time;


                    if (route.distance) {

                        routeContent +=
                            ' · ' +
                            route.distance;

                    }


                    routeContent += '</div>';


                    var nextNames =
                        nextStop.locations
                            .map(
                                function (location) {

                                    return location.name;

                                }
                            )
                            .join(' + ');


                    routeContent +=
                        '<p class="route-directions">' +

                        '<strong>Next stop: ' +
                        nextNames +
                        '</strong><br>' +

                        route.directions +

                        '</p>';


                    routeBox.innerHTML =
                        routeContent;


                    list.appendChild(
                        routeBox
                    );

                }

            }

        }

    }


    /* ========================================================
       FILTRI
       ======================================================== */

    function setActiveFilter(activeButton) {

        document.querySelectorAll('#filters button')
            .forEach(function (button) {
                button.classList.remove('active');
            });

        activeButton.classList.add('active');
    }

    var historicalButton =
        document.getElementById(
            'show-historical'
        );


    if (historicalButton) {

        historicalButton.addEventListener(
            'click',
            function () {

                currentNarrative = 'historical';
                    setActiveFilter(this);
                    updateMap();
            }
        );

    }


    var womenButton =
        document.getElementById(
            'show-women'
        );


    if (womenButton) {

        womenButton.addEventListener(
            'click',
            function () {

                currentNarrative = 'women';
                setActiveFilter(this);
                updateMap();
            }
        );

    }


    var allButton =
        document.getElementById(
            'show-all'
        );


    if (allButton) {

        allButton.addEventListener(
            'click',
            function () {

                currentNarrative = 'all';
                setActiveFilter(this);
                updateMap();

            }
        );

    }


    /* ========================================================
       CARICAMENTO DATI MAPPA (GeoJSON) E SPOSTAMENTI DA JSON
       ======================================================== */

    Promise.all([
        fetch('json/mappa.geojson').then(function (response) {
            if (!response.ok) {
                throw new Error('Impossibile caricare json/mappa.geojson: ' + response.statusText);
            }
            return response.json();
        }),
        fetch('json/spostamenti.json').then(function (response) {
            if (!response.ok) {
                throw new Error('Impossibile caricare json/spostamenti.json: ' + response.statusText);
            }
            return response.json();
        })
    ])
    .then(function (results) {
        var geojsonData = results[0];
        var spostamentiData = results[1];

        // 1. Estrae le location dalle feature GeoJSON RFC 7946
        if (geojsonData.type === 'FeatureCollection' && Array.isArray(geojsonData.features)) {
            locations = geojsonData.features.map(function (f) {
                var loc = Object.assign({}, f.properties);
                // Coordinate GeoJSON: [longitudine, latitudine]
                loc.lng = f.geometry.coordinates[0];
                loc.lat = f.geometry.coordinates[1];
                return loc;
            });
        } else if (Array.isArray(geojsonData)) {
            locations = geojsonData;
        }

        // 2. Assegna i percorsi di spostamento
        historicalRoutes = spostamentiData.historicalRoutes || [];
        womenRoutes = spostamentiData.womenRoutes || [];

        setupMarkers();
        updateMap();
    })
    .catch(function (error) {
        console.error('Errore nel caricamento dei dati della mappa o degli spostamenti:', error);
    });

}


/* ============================================================
   AVVIO
   ============================================================ */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            initStoryPage();
            initMapPage();

        }
    );

}

else {

    initStoryPage();
    initMapPage();

}