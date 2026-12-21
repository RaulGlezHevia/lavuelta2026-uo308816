import xml.etree.ElementTree as ET


class Svg(object):

    def __init__(self):
        self.raiz = ET.Element(
            'svg',
            {
                'xmlns': "http://www.w3.org/2000/svg",
                'version': "2.0",
                'viewBox': "0 0 1600 600",
                'width': "640",
                'height': "240"
            }
        )


    def addRect(self, x, y, width, height, fill, strokeWidth, stroke):
        """
        Añade un elemento rect.
        """

        ET.SubElement(
            self.raiz,
            'rect',
            {
                'x': str(x),
                'y': str(y),
                'width': str(width),
                'height': str(height),
                'fill': fill,
                'stroke-width': str(strokeWidth),
                'stroke': stroke
            }
        )


    def addCircle(self, cx, cy, r, fill):
        """
        Añade un elemento circle.
        """

        ET.SubElement(
            self.raiz,
            'circle',
            {
                'cx': str(cx),
                'cy': str(cy),
                'r': str(r),
                'fill': fill
            }
        )


    def addLine(self, x1, y1, x2, y2, stroke, strokeWidth):
        """
        Añade un elemento line.
        """

        ET.SubElement(
            self.raiz,
            'line',
            {
                'x1': str(x1),
                'y1': str(y1),
                'x2': str(x2),
                'y2': str(y2),
                'stroke': stroke,
                'stroke-width': str(strokeWidth)
            }
        )


    def addPolyline(self, points, stroke, strokeWidth, fill):
        """
        Añade un elemento polyline.
        """

        ET.SubElement(
            self.raiz,
            'polyline',
            {
                'points': points,
                'stroke': stroke,
                'stroke-width': str(strokeWidth),
                'fill': fill
            }
        )


    def addText(self, texto, x, y, fontFamily, fontSize, style):
        """
        Añade un elemento text.
        """

        ET.SubElement(
            self.raiz,
            'text',
            {
                'x': str(x),
                'y': str(y),
                'font-family': fontFamily,
                'font-size': str(fontSize),
                'style': style
            }
        ).text = texto


    def escribir(self, nombreArchivoSVG):
        """
        Escribe el archivo SVG con declaración y codificación.
        """

        arbol = ET.ElementTree(self.raiz)

        ET.indent(arbol)

        arbol.write(
            nombreArchivoSVG,
            encoding='utf-8',
            xml_declaration=True
        )


    def ver(self):
        """
        Muestra el archivo SVG. Se utiliza para depurar.
        """

        print("\nElemento raíz = ", self.raiz.tag)

        print("Contenido = ", self.raiz.text)

        print("Atributos = ", self.raiz.attrib)

        for hijo in self.raiz.findall('.//'):

            print("\nElemento = ", hijo.tag)

            if hijo.text is not None:
                print("Contenido = ", hijo.text.strip())
            else:
                print("Contenido = ", hijo.text)

            print("Atributos = ", hijo.attrib)



def main():
    print(Svg.__doc__)
    nombreSVG = "altimetria.svg"
    dom_tree = ET.parse("etapaEsquema.xml")

    nuevoSVG = Svg()

    namespace = {
        'uniovi': 'http://www.uniovi.es'
    }

    puntos = dom_tree.findall(
        ".//uniovi:puntoAnónimo",
        namespaces=namespace
    )
    lugarSalida = dom_tree.find(
        ".//uniovi:lugarDeSalida",
        namespaces=namespace
    )

    altitudSalida = float(
        lugarSalida.find(
            "uniovi:altitud",
            namespaces=namespace
        ).text.strip()
    )

    lugarMeta = dom_tree.find(
        ".//uniovi:lugarDeMeta",
        namespaces=namespace
    )

    altitudMeta = float(
        lugarMeta.find(
            "uniovi:altitud",
            namespaces=namespace
        ).text.strip()
    )

    datos = [(0, altitudSalida)]

    for punto in puntos:

        altitud = float(
            punto.find(
                "uniovi:altitud",
                namespaces=namespace
            ).text.strip()
        )

        distancia = float(
            punto.find(
                "uniovi:puntoAnónimoDistancia",
                namespaces=namespace
            ).text.strip()
        )

        datos.append((distancia, altitud))

    datos.append((166.6, altitudMeta))
    anchoSVG = 1600
    altoSVG = 600

    margenIzquierdo = 70
    margenDerecho = 30
    margenSuperior = 40
    margenInferior = 70

    anchoGrafico = anchoSVG - margenIzquierdo - margenDerecho
    altoGrafico = altoSVG - margenSuperior - margenInferior

    altitudMinima = min(a for d, a in datos)
    altitudMaxima = max(a for d, a in datos)

    distanciaMaxima = 166.6
    puntosAltitud = ""

    for distancia, altitud in datos:

        x = margenIzquierdo + (
            distancia / distanciaMaxima
        ) * anchoGrafico

        y = altoSVG - margenInferior - (
            (altitud - altitudMinima) /
            (altitudMaxima - altitudMinima)
        ) * altoGrafico

        puntosAltitud += f"{x},{y} "
    nuevoSVG.addLine(
        margenIzquierdo,
        altoSVG - margenInferior,
        anchoSVG - margenDerecho,
        altoSVG - margenInferior,
        'black',
        2
    )
    nuevoSVG.addLine(
        margenIzquierdo,
        margenSuperior,
        margenIzquierdo,
        altoSVG - margenInferior,
        'black',
        2
    )
    nuevoSVG.addPolyline(
        puntosAltitud.strip(),
        'red',
        '4',
        'none'
    )
    for km in range(0, 161, 10):

        x = margenIzquierdo + (
            km / distanciaMaxima
        ) * anchoGrafico

        nuevoSVG.addLine(
            x,
            altoSVG - margenInferior,
            x,
            altoSVG - margenInferior + 8,
            'black',
            1
        )

        nuevoSVG.addText(
            str(km),
            x - 10,
            altoSVG - margenInferior + 28,
            'Arial',
            '16px',
            'text-anchor:middle'
        )
    x = margenIzquierdo + anchoGrafico
    nuevoSVG.addText(
        '166.6 km',
        x - 35,
        altoSVG - margenInferior + 28,
        'Arial',
        '16px',
        'text-anchor:middle'
    )
    for altitud in range(
        int(altitudMinima // 500 * 500),
        int(altitudMaxima) + 1,
        500
    ):

        y = altoSVG - margenInferior - (
            (altitud - altitudMinima) /
            (altitudMaxima - altitudMinima)
        ) * altoGrafico

        nuevoSVG.addText(
            str(altitud) + ' m',
            margenIzquierdo - 60,
            y + 5,
            'Arial',
            '14px',
            'text-anchor:end'
        )
    nuevoSVG.addText(
        'Distancia (km)',
        anchoSVG / 2,
        altoSVG - 8,
        'Arial',
        '18px',
        'text-anchor:middle'
    )
    nuevoSVG.escribir(nombreSVG)

    print("Creado el archivo:", nombreSVG)


if __name__ == "__main__":
    main()
