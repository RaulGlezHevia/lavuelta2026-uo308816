class Etapa {

    constructor() {

        this.xml = null;

        $("#archivoXML").on("change", () => {
            this.cargarArchivo();
        });

    }

    cargarArchivo() {
        let archivo = $("#archivoXML")[0].files[0];
        if (!archivo) {
            return;
        }

        let lector = new FileReader();

        lector.onload = (evento) => {

            this.xml = evento.target.result;
            this.procesarXML();

        };

        lector.onerror = () => {
            alert("Error al leer el archivo XML");
        };

        lector.readAsText(archivo);

    }

    obtenerTexto(elemento, etiqueta) {
        let elementos = elemento.getElementsByTagNameNS(
            "http://www.uniovi.es",
            etiqueta
        );

        if (elementos.length === 0) {
            return "";
        }

        return elementos[0].textContent.trim();

    }

    crearElemento(etiqueta, texto) {
        let elemento = document.createElement(etiqueta);
        elemento.textContent = texto;
        return elemento;
    }

    procesarXML() {
        let parser = new DOMParser();
        let xmlDoc = parser.parseFromString(
            this.xml,
            "application/xml"
        );
        if (xmlDoc.querySelector("parsererror")) {
            alert("El archivo XML no es válido");
            return;
        }
        this.xml = xmlDoc;

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();
        this.limpiarSelector();

        let cargador = new CargadorKML();
        cargador.leerArchivoKML();

    }
    actualizarTitulo() {
        let etapa = this.xml.documentElement;
        let numero = etapa.getAttribute("numeroEtapa");
        let salida = this.obtenerTexto(
            this.xml,
            "ciudadComienzo"
        );
        let meta = this.obtenerTexto(
            this.xml,
            "ciudadFinal"
        );
        let fecha = this.obtenerTexto(
            this.xml,
            "fecha"
        );
        $("main h2").text(
            "Etapa " + numero + ": " +
            salida + " a " +
            meta + " (" + fecha + ")"
        );

    }

    generarInformacionGeneral() {
        let seccion = document.createElement("section");
        let titulo = this.crearElemento("h3", "Datos");
        let lista = document.createElement("ul");

        let kilometros = this.obtenerTexto(
            this.xml,
            "kilometros"
        );

        let desnivel = this.obtenerTexto(
            this.xml,
            "desnivel"
        );

        let tiempo = this.obtenerTexto(
            this.xml,
            "tiempoGanador"
        );

        let salida = this.xml.getElementsByTagNameNS(
            "http://www.uniovi.es",
            "lugarDeSalida"
        )[0];

        let longitudSalida = this.obtenerTexto(
            salida,
            "longitud"
        );

        let latitudSalida = this.obtenerTexto(
            salida,
            "latitud"
        );

        let meta = this.xml.getElementsByTagNameNS(
            "http://www.uniovi.es",
            "lugarDeMeta"
        )[0];

        let longitudMeta = this.obtenerTexto(
            meta,
            "longitud"
        );

        let latitudMeta = this.obtenerTexto(
            meta,
            "latitud"
        );

        lista.appendChild(
            this.crearElemento("li", "Longitud: " + kilometros + " km")
        );

        lista.appendChild(
            this.crearElemento("li", "Desnivel: " + desnivel + " m")
        );

        lista.appendChild(
            this.crearElemento(
                "li",
                "Coordenadas de salida: longitud " +
                longitudSalida + ", latitud " + latitudSalida
            )
        );

        lista.appendChild(
            this.crearElemento(
                "li",
                "Coordenadas de meta: longitud " +
                longitudMeta + ", latitud " + latitudMeta
            )
        );

        lista.appendChild(
            this.crearElemento(
                "li",
                "Tiempo del ganador: " + tiempo
            )
        );

        seccion.appendChild(titulo);

        seccion.appendChild(lista);

        let tituloReferencias = this.crearElemento(
            "h4",
            "Referencias"
        );

        let listaReferencias = document.createElement("ul");

        let referencias = this.xml.getElementsByTagNameNS(
            "http://www.uniovi.es",
            "referencia"
        );

        for (let i = 0; i < referencias.length; i++) {

            let url = referencias[i].textContent.trim();

            let elementoLista = document.createElement("li");

            let enlace = document.createElement("a");

            enlace.href = url;
            enlace.textContent = url;
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";

            elementoLista.appendChild(enlace);

            listaReferencias.appendChild(elementoLista);

        }

        seccion.appendChild(tituloReferencias);

        seccion.appendChild(listaReferencias);

        $("main").append(seccion);

    }

    generarClasificaciones() {

        let seccion = document.createElement("section");

        let titulo = this.crearElemento(
            "h3",
            "Clasificaciones"
        );

        seccion.appendChild(titulo);
        this.generarListaClasificacion(
            seccion,
            "Clasificación de etapa",
            "clasificadosEtapa",
            "clasificado",
            "clasificadoNombre",
            "clasificadoPosición",
            "clasificadoDiferencia"
        );
        this.generarListaClasificacion(
            seccion,
            "Clasificación general",
            "clasificadosGeneral",
            "clasificado",
            "clasificadoNombre",
            "clasificadoPosición",
            "clasificadoDiferencia"
        );
        this.generarListaClasificacion(
            seccion,
            "Clasificación general por equipos",
            "clasificadosEquipos",
            "equipo",
            "equipoNombre",
            "equipoPosición",
            "equipoDiferencia"
        );

        $("main").append(seccion);

    }

    generarListaClasificacion(
        seccion,
        nombreClasificacion,
        etiquetaContenedora,
        etiquetaElemento,
        etiquetaNombre,
        etiquetaPosicion,
        etiquetaDiferencia
    ) {

        let titulo = this.crearElemento(
            "h4",
            nombreClasificacion
        );

        let lista = document.createElement("ol");

        let contenedor = this.xml.getElementsByTagNameNS(
            "http://www.uniovi.es",
            etiquetaContenedora
        )[0];

        let elementos = contenedor.getElementsByTagNameNS(
            "http://www.uniovi.es",
            etiquetaElemento
        );

        for (let i = 0; i < elementos.length; i++) {

            let nombre = this.obtenerTexto(
                elementos[i],
                etiquetaNombre
            );

            let posicion = this.obtenerTexto(
                elementos[i],
                etiquetaPosicion
            );

            let diferencia = this.obtenerTexto(
                elementos[i],
                etiquetaDiferencia
            );

            let texto = nombre +
                " - Posición: " + posicion +
                " - Diferencia: " + diferencia;

            lista.appendChild(
                this.crearElemento("li", texto)
            );

        }

        seccion.appendChild(titulo);

        seccion.appendChild(lista);

    }
    generarMultimedia() {

        let seccion = document.createElement("section");

        let titulo = this.crearElemento(
            "h3",
            "Multimedia"
        );

        seccion.appendChild(titulo);

        let hayMultimedia = false;

        let fotografias = this.xml.getElementsByTagNameNS(
            "http://www.uniovi.es",
            "fotografía"
        );

        for (let i = 0; i < fotografias.length; i++) {

            let ruta = fotografias[i].textContent.trim();

            if (ruta !== "" && ruta.toLowerCase() !== "null") {
                let imagen = document.createElement("img");
                imagen.src = ruta;
                imagen.alt = "Fotografía de la etapa";
                imagen.width = 640;
                seccion.appendChild(imagen);
                hayMultimedia = true;
            }
        }

        let videos = this.xml.getElementsByTagNameNS(
            "http://www.uniovi.es",
            "video"
        );

        for (let i = 0; i < videos.length; i++) {
            let ruta = videos[i].textContent.trim();
            if (ruta !== "" && ruta.toLowerCase() !== "null") {
                let video = document.createElement("video");
                video.src = ruta;
                video.controls = true;
                video.width = 640;
                seccion.appendChild(video);
                hayMultimedia = true;
            }

        }
        let podcasts = this.xml.getElementsByTagNameNS(
            "http://www.uniovi.es",
            "podcast"
        );

        for (let i = 0; i < podcasts.length; i++) {
            let ruta = podcasts[i].textContent.trim();
            if (ruta !== "" && ruta.toLowerCase() !== "null") {
                let audio = document.createElement("audio");
                audio.src = ruta;
                audio.controls = true;
                seccion.appendChild(audio);
                hayMultimedia = true;
            }
        }

        if (!hayMultimedia) {
            seccion.appendChild(
                this.crearElemento(
                    "p",
                    "No hay archivos multimedia disponibles."
                )
            );
        }
        $("main").append(seccion);
    }



    generarAltimetria() {
        let seccion = document.createElement("section");
        let titulo = this.crearElemento(
            "h3",
            "Altimetría"
        );
        let imagen = document.createElement("img");
        imagen.src = "xml/altimetria.svg";
        imagen.alt = "Gráfico de altimetría de la etapa";
        seccion.appendChild(titulo);
        seccion.appendChild(imagen);
        $("main").append(seccion);

    }

    limpiarSelector() {
        $("label[for='archivoXML']").remove();
        $("#archivoXML").remove();
    }
}

class CargadorKML {

    constructor() {

        this.ruta_kml = "xml/etapaEsquema.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
        this.mapa = null;

    }


    async leerArchivoKML() {
        try {
            let respuesta = await fetch(this.ruta_kml);
            if (!respuesta.ok) {
                throw new Error("No se pudo leer el archivo KML");
            }
            this.xml = await respuesta.text();
            this.procesarArchivoKML();
            this.insertarCapaKML();

        }

        catch (error) {
            console.error("Error al cargar KML:", error);
            alert("No se pudo cargar el archivo etapa.kml");
        }

    }

    procesarArchivoKML() {
        let parser = new DOMParser();
        let documento = parser.parseFromString(
            this.xml,
            "application/xml"
        );
        if (documento.querySelector("parsererror")) {
            alert("El archivo KML no tiene un formato válido");
            return;
        }
        let marcas = documento.getElementsByTagNameNS(
            "*",
            "Placemark"
        );

        for (let marca of marcas) {
            let nombre = marca.getElementsByTagNameNS(
                "*",
                "name"
            )[0];

            let nombreTexto = nombre
                ? nombre.textContent.trim().toLowerCase()
                : "";

            let puntos = marca.getElementsByTagNameNS(
                "*",
                "Point"
            );

            if (nombreTexto.includes("salida") && puntos.length > 0) {
                let coordenadas = puntos[0].getElementsByTagNameNS(
                    "*",
                    "coordinates"
                )[0];

                if (coordenadas) {

                    let valores = coordenadas.textContent.trim().split(",");

                    this.salida = [
                        parseFloat(valores[1]),
                        parseFloat(valores[0])
                    ];

                }

                break;

            }

        }

        let lineas = documento.getElementsByTagNameNS(
            "*",
            "LineString"
        );

        if (lineas.length > 0) {
            for (let linea of lineas) {
                let coordenadas = linea.getElementsByTagNameNS(
                    "*",
                    "coordinates"
                )[0];

                if (!coordenadas) {
                    continue;
                }

                let valores = coordenadas.textContent.trim().split(/\s+/);
                for (let valor of valores) {
                    let coordenada = valor.split(",");
                    if (coordenada.length >= 2) {
                        let longitud = parseFloat(coordenada[0]);
                        let latitud = parseFloat(coordenada[1]);
                        if (
                            Number.isFinite(latitud) &&
                            Number.isFinite(longitud)
                        ) {

                            this.puntos_kml.push([
                                latitud,
                                longitud
                            ]);

                        }

                    }

                }

            }

        }

        else {
            let puntos = documento.getElementsByTagNameNS(
                "*",
                "Point"
            );

            for (let punto of puntos) {
                let coordenadas = punto.getElementsByTagNameNS(
                    "*",
                    "coordinates"
                )[0];

                if (!coordenadas) {
                    continue;
                }

                let valores = coordenadas.textContent.trim().split(",");
                let longitud = parseFloat(valores[0]);
                let latitud = parseFloat(valores[1]);

                if (
                    Number.isFinite(latitud) &&
                    Number.isFinite(longitud)
                ) {

                    this.puntos_kml.push([
                        latitud,
                        longitud
                    ]);

                }

            }

        }
        if (this.salida === null && this.puntos_kml.length > 0) {
            this.salida = this.puntos_kml[0];
        }
        console.log("Puntos KML:", this.puntos_kml);
        console.log("Salida:", this.salida);

    }


    insertarCapaKML() {
        if (this.puntos_kml.length === 0) {
            alert("El archivo KML no contiene puntos del recorrido");
            return;
        }
        let seccion = document.createElement("section");
        let titulo = document.createElement("h3");
        titulo.textContent = "Mapa dinámico";
        let contenedor = document.createElement("div");
        contenedor.id = "mapaEtapa";
        contenedor.setAttribute(
            "aria-label",
            "Mapa interactivo del recorrido de la etapa"
        );

        seccion.appendChild(titulo);
        seccion.appendChild(contenedor);
        document.querySelector("main").appendChild(seccion);
        this.mapa = L.map("mapaEtapa");

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19
            }
        ).addTo(this.mapa);

        let recorrido = L.polyline(
            this.puntos_kml,
            {
                color: "red",
                weight: 5,
                opacity: 0.8
            }
        ).addTo(this.mapa);

        if (this.salida !== null) {
            let marcador = L.marker(this.salida).addTo(this.mapa);
            marcador.bindPopup("Salida de la etapa");
        }
        this.mapa.fitBounds(
            recorrido.getBounds(),
            {
                padding: [30, 30]
            }
        );

    }

}


$(document).ready(function() {
    let etapa = new Etapa();
});
