class Ciclista {
    constructor(dorsal, nacionalidad, nacionalidad_codigo, nombre, apellidos, fecha_nacimiento) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidad_codigo = nacionalidad_codigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fecha_nacimiento = fecha_nacimiento;
    }

    getNombreCompleto() {
        return this.nombre + " – " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return this.fecha_nacimiento + ", " + this.nacionalidad;
    }
}

class Equipo {
    constructor(nombre, codigoUCI, pais, alineacion) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.alineacion = alineacion;
    }

    rellenarAtributos(director, categoria, web) {
        this.director = director;
        this.categoria = categoria;
        this.web = web;
    }

    datosBasicos() {
        return "Nombre: " + this.nombre +
            " | Código UCI: " + this.codigoUCI;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Director: " + this.director + "</li>" +
            "<li>Categoría: " + this.categoria + "</li>" +
            "</ul>";
    }

    getPaginaWeb() {
        let a = document.createElement("a");
        let link = document.createTextNode("Página web oficial");

        a.appendChild(link);
        a.href = this.web;

        document.querySelector("section").appendChild(a);
    }

    async leerEquipo() {
        const respuesta = await fetch("js/lavuelta.json");

        if (!respuesta.ok) {
            throw new Error("Equipo no encontrado");
        }

        const datos = await respuesta.json();

        let equipos = datos.equipos;

        let equipo = equipos.find(
            (a) => a.codigo_uci == this.codigoUCI
        );

        if (equipo) {
            let datos_corredores = equipo.corredores;
            this.alinearCiclistas(datos_corredores);
        }
    }

    alinearCiclistas(datos_corredores) {
        datos_corredores.forEach((element) => {
            this.alineacion.push(new Ciclista(element.dorsal, element.nacionalidad, element.nacionalidad_codigo,
                    element.nombre, element.apellidos,element.fecha_nacimiento));
        });
    }

    mostrarAlineacion() {
        let h3 = document.querySelector("#alineacion");
        this.alineacion.sort((a, b) => b.getDorsal() - a.getDorsal());
        this.alineacion.forEach((element) => {
            const article = document.createElement("article");
            const h4 = document.createElement("h4");
            h4.textContent = element.getNombreCompleto();
            
            const img = document.createElement("img");
            img.src = "multimedia/ciclista.png";
            img.alt ="imagen ciclista";
            img.width= 128;
            img.height = 128;

            const p1 = document.createElement("p");
            p1.textContent = element.getDorsal();
            const p2 = document.createElement("p");
            p2.textContent = element.getInformacionAdicional();

            article.appendChild(h4);
            article.appendChild(img);
            article.appendChild(p1);
            article.appendChild(p2);
            h3.insertAdjacentElement("afterend", article);
        });
    }
}

let Lidl = new Equipo("Lidl-Trek", "LTK", "Alemania", []);

Lidl.rellenarAtributos(
    "MONFORT Maxime / DE JONGH Steven",
    "UCI WorldTeam",
    "https://www.lavuelta.es/es/equipo/LTK/lidl-trek"
);

const section = document.createElement("section");

const h3 = document.createElement("h3");
h3.textContent = Lidl.datosBasicos() + " - " + Lidl.getPais();

section.appendChild(h3);

h3.insertAdjacentHTML(
    "afterend",
    Lidl.getInformacionSecundaria()
);

document.querySelector("h2").insertAdjacentElement(
    "afterend",
    section
);

Lidl.getPaginaWeb();

Lidl.leerEquipo().then(() => {
    Lidl.mostrarAlineacion();
}).catch(error => {
    console.error(error);
});


