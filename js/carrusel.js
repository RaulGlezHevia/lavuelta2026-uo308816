
class Carrusel {

    constructor() {
        this.busqueda = "lavuelta2026sew"
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
    }

    getFotografias() {
        $.ajax({

            url: "https://www.flickr.com/services/feeds/photos_public.gne",

            data: {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            },

            dataType: "jsonp",
            jsonp: "jsoncallback",
            jsonpCallback: "jsonFlickrFeed",

            success: (datos) => {
                this.procesarJSONFotografias(datos);
            },

            error: (error) => {
                console.error("Error al obtener fotografías", error);
            }
        });
    }

    procesarJSONFotografias(datos) {
        this.fotografias = [];

        for (let i = 0; i < datos.items.length && this.fotografias.length < 5; i++) {
            let fotografia = {
                titulo: datos.items[i].title,
                imagen: datos.items[i].media.m.replace("_m.", "_z."),
                enlace: datos.items[i].link
            };
            this.fotografias.push(fotografia);
        }

        if (this.fotografias.length > 0) {
            this.maximo = this.fotografias.length - 1;
            this.actual = 0;
            this.mostrarFotografias();

        } else {
            console.error("No se han encontrado fotografías.");
        }

    }

    mostrarFotografias() {
        let articulo = $("<article>");
        let titulo = $("<h2>").text("Instantáneas de LaVuelta");
        let imagen = $("<img>", {
            src: this.fotografias[this.actual].imagen,
            alt: this.fotografias[this.actual].titulo
        });

        articulo.attr("id", "carrusel");
        articulo.append(titulo);
        articulo.append(imagen);
        $("main").append(articulo);
        setInterval(this.cambiarFotografia.bind(this), 3000);

    }

    cambiarFotografia() {
        this.actual++;
        if (this.actual > this.maximo) {
            this.actual = 0;
        }
        $("#carrusel img").attr("src", this.fotografias[this.actual].imagen);
        $("#carrusel img").attr("alt",this.fotografias[this.actual].titulo);
    }

}

let carrusel = new Carrusel();
carrusel.getFotografias();
