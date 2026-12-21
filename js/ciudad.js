class Ciudad {
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
    }

    rellenarAtributos(poblacion, latitud, longitud) {
        this.poblacion = poblacion;
        this.latitud = latitud;
        this.longitud = longitud;
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
            return "<ul>"+ "<li> Gentilicio: " + this.gentilicio + "</li>" 
            + "<li> Población: " + this.poblacion + "</li>"+"</ul>";
    }

    escribeCoordenadas() {
            const par = document.createElement("p");
            par.textContent = "Latitud: "+this.latitud+" | Longitud: "+this.longitud
            document.querySelector("section").appendChild(par);
    }

    getMeteorologia() {
    const apiKey = "3e0583128946d1fea01b6171c486144c";
    const ciudad = this.nombre;
    const url = "https://api.openweathermap.org/data/2.5/weather";
    $.ajax({
        dataType: "xml",
        url: url,
        method: "GET",
        data: {
            q: ciudad,
            mode: "xml",
            units: "metric",
            lang: "es",
            appid: apiKey
        },
        success: (datos) => {
            this.procesarXML(datos);
        },
        error: (error) => {
            console.error("Error al obtener los datos meteorológicos:", error);
        }
    });
    }

    procesarXML(datos) {
    const temperatura = datos.querySelector("temperature").getAttribute("value");
    const sensacionTermica = datos.querySelector("feels_like").getAttribute("value");
    const humedad = datos.querySelector("humidity").getAttribute("value");
    const presion = datos.querySelector("pressure").getAttribute("value");

    const velocidadViento = datos.querySelector("wind speed").getAttribute("value");
    const direccionViento = datos.querySelector("wind direction").getAttribute("name");

    const icono = datos.querySelector("weather").getAttribute("icon");

    const fecha = new Date();
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const anio = fecha.getFullYear();

    const fechaTexto = dia + "/" + mes + "/" + anio;


    const seccion = document.createElement("section");
    const encabezado = document.createElement("h3");
    encabezado.textContent = "El tiempo meteorológico hoy (" + fechaTexto + ")";

    const imagen = document.createElement("img");
    imagen.src = "https://openweathermap.org/img/wn/" + icono + "@2x.png";
    imagen.alt = "Icono del tiempo meteorológico";

    const lista = document.createElement("ul");
    const datosMeteo = [
        "Temperatura: " + temperatura + " °C",
        "Sensación térmica: " + sensacionTermica + " °C",
        "Humedad: " + humedad + " %",
        "Presión atmosférica: " + presion + " hPa",
        "Velocidad del viento: " + velocidadViento + " m/s",
        "Dirección del viento: " + direccionViento
    ];
    for (const dato of datosMeteo) {
        const elemento = document.createElement("li");
        elemento.textContent = dato;
        lista.appendChild(elemento);
    }
    seccion.appendChild(encabezado);
    seccion.appendChild(imagen);
    seccion.appendChild(lista);
    document.querySelector("main").appendChild(seccion);
}
}

let Vera = new Ciudad(nombre="Vera", pais="España", gentilicio="Veratense");
Vera.rellenarAtributos(poblacion="20.280", latitud="37.244972", longitud="-1.863222");

const section = document.createElement("section");

const h3 = document.createElement("h3");
h3.textContent = (Vera.getCiudad() + " - " + Vera.getPais());
section.appendChild(h3);

h3.insertAdjacentHTML("afterend", Vera.getInformacionSecundaria());

document.querySelector("h2").insertAdjacentElement("afterend", section);

Vera.escribeCoordenadas();
Vera.getMeteorologia();