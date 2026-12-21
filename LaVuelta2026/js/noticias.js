
class Noticias {

    constructor() {
        this.busqueda = '"Vuelta a España 2026"';
        this.url = "https://api.thenewsapi.com/v1/news/all";
    }

    buscar() {
        const parametros = new URLSearchParams({
            api_token: "ZdlAT5nEvV59NznoG39I4apjJtlDSJ8mQwKhKyvh",
            search: this.busqueda,
            language: "es",
            limit: 5
        });

        const direccion = this.url + "?" + parametros.toString();

        return fetch(direccion)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("Error al obtener las noticias");
                }
                return respuesta.json();
            })
            .then(datos => {
                this.procesarInformacion(datos);
            })
            .catch(error => {
                console.error("Error:", error);
            });
    }

    procesarInformacion(datos) {
        const noticias = datos.data;
        const seccion = document.createElement("section");
        const encabezado = document.createElement("h2");
        encabezado.textContent = "Noticias";

        seccion.appendChild(encabezado);

        if (noticias.length == 0) {
            const mensaje = document.createElement("p");
            mensaje.textContent = "No se han encontrado noticias.";
            seccion.appendChild(mensaje);
        }

        for (const noticia of noticias) {
            const articulo = document.createElement("article");
            const titular = document.createElement("h3");
            titular.textContent = noticia.title;
            const entradilla = document.createElement("p");
            entradilla.textContent = noticia.description;

            const enlace = document.createElement("a");
            enlace.textContent = "Leer noticia";
            enlace.href = noticia.url;
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";

            articulo.appendChild(titular);
            articulo.appendChild(entradilla);
            articulo.appendChild(enlace);
            seccion.appendChild(articulo);
        }
        const carrusel = document.querySelector("#carrusel");
        carrusel.insertAdjacentElement("afterend", seccion);
    }
}

const noticias = new Noticias();
noticias.buscar();
