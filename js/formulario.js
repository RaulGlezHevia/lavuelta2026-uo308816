
"use strict";

class Formulario {

    constructor(puntuacion, dureza, descripcion, usuario, boton) {
        this.puntuacion = puntuacion;
        this.dureza = dureza;
        this.descripcion = descripcion;
        this.usuario = usuario;

        this.boton = boton;
        this.boton.addEventListener("click", (event) => {
            event.preventDefault();
            this.analizar(event);
        });
    }

    analizar(event) {
        this.puntuacion = 0;

        const formulario = event.target.closest("form");
        const numero = formulario.querySelector('input[name="numero-etapa"]').value;

        if (numero == "12") {
            this.puntuacion++;
        }
        const fecha = formulario.querySelector('input[name="fecha-etapa"]').value;

        if (fecha == "2026-09-03") {
            this.puntuacion++;
        }

        const salida = formulario.querySelector('select[name="salida"]').value;

        if (salida == "Vera") {
            this.puntuacion++;
        }

        const tipo = formulario.querySelector('input[name="tipo-etapa"]:checked');

        if (tipo != null && tipo.value == "Montaña") {
            this.puntuacion++;
        }
        
        const hitos = formulario.querySelectorAll('input[name="hitos-etapa"]:checked');
        if (hitos.length == 1 && hitos[0].value == "Sprint bonificado") {
            this.puntuacion++;
        }

        const longitud = formulario.querySelector('input[name="longitud-etapa"]').value;

        if (Number(longitud) == 166.6) {
            this.puntuacion++;
        }

        const desnivel = formulario.querySelector('input[name="desnivel-etapa"]').value;

        if (Number(desnivel) == 4.568) {
            this.puntuacion++;
        }

        this.dureza = formulario.querySelector('input[name="dureza"]').value;
        this.descripcion = formulario.querySelector('textarea[name="descripcion"]').value;

        this.usuario = formulario.querySelector('input[name="usuario"]').value;
        this.calificar();
    }

    calificar() {

        const formulario = document.querySelector("form");

        const resultadoAnterior = document.querySelector("#resultado-cuestionario");

        if (resultadoAnterior != null) {
            resultadoAnterior.remove();
        }

        const resultado = document.createElement("p");
        resultado.id = "resultado-cuestionario";
        resultado.textContent = this.usuario + " has obtenido " + this.puntuacion + " puntos, la dureza que has asignado a la etapa es " + this.dureza +
            " y tu descripción " + this.descripcion;

        formulario.insertAdjacentElement("afterend",resultado);
    }
}

const cuestionario = new Formulario(0, 0, "", "", document.querySelector('button[name="submit"]'));
