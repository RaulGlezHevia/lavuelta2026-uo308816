
class Buscador {
    constructor() {
        this.lupa = document.querySelector('search label img');
        this.campo_busqueda = document.querySelector('search input');
        this.lupa.addEventListener('click', this.buscar.bind(this));
        this.campo_busqueda.addEventListener('keypress', (evento) => {
            if (evento.key === 'Enter') {
                this.buscar();
            }
        });
    }

    buscar() {
        this.limpiar_busqueda();
        let resultados = [];
        let texto_buscar = this.campo_busqueda.value;

        if (texto_buscar !== "") {
            let expresion = new RegExp(texto_buscar, 'gi');

            let walker = document.createTreeWalker(
                document.querySelector('body'),
                NodeFilter.SHOW_TEXT
            );
            let node = walker.nextNode();

            while (node) {
                if (expresion.test(node.textContent)) {
                    resultados.push(node);
                }
                node = walker.nextNode();

            }
            resultados.forEach((node) => {
                const partes = node.textContent.split(new RegExp(`(${texto_buscar})`, 'gi'));

                node.replaceWith(...partes.map((parte, indice) => {

                    if (indice % 2 === 0) return document.createTextNode(parte);

                    const marca = document.createElement('mark');

                    marca.textContent = parte;

                    return marca;

                }));

            });

        }

    }
    limpiar_busqueda() {
        let marcas = document.querySelectorAll('mark');
        marcas.forEach((marca) => {
            marca.replaceWith(
                document.createTextNode(marca.textContent));
        });
        document.body.normalize();
    }

}

const buscador = new Buscador();