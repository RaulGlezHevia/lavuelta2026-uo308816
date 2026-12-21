import xml.etree.ElementTree as ET

class Kml(object):
    """
    Genera archivo KML con puntos y líneas
    @version 1.1 19/Octumbre/2024
    @author: Juan Manuel Cueva Lovelle. Universidad de Oviedo
    """
    def __init__(self):
        """
        Crea el elemento raíz y el espacio de nombres
        """
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz,'Document')

    def addPlacemark(self,nombre,descripcion,long,lat,alt, modoAltitud, color = None):
        """
        Añade un elemento <Placemark> con puntos <Point>
        """
        pm = ET.SubElement(self.doc,'Placemark')
        ET.SubElement(pm,'name').text = nombre
        ET.SubElement(pm,'description').text = descripcion

        if color:
            color_kml = color.lstrip('#')
            style = ET.SubElement(pm, 'Style')
            icon_style = ET.SubElement(style, 'IconStyle')
            ET.SubElement(icon_style, 'color').text = color_kml

        punto = ET.SubElement(pm,'Point')
        ET.SubElement(punto,'coordinates').text = '{},{},{}'.format(long,lat,alt)
        ET.SubElement(punto,'altitudeMode').text = modoAltitud

    def addLineString(self,nombre,extrude,tesela, listaCoordenadas, modoAltitud, color, ancho):
        """
        Añade un elemento <Placemark> con líneas <LineString>
        """
        ET.SubElement(self.doc,'name').text = nombre
        pm = ET.SubElement(self.doc,'Placemark')
        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls,'extrude').text = extrude
        ET.SubElement(ls,'tessellation').text = tesela
        ET.SubElement(ls,'coordinates').text = listaCoordenadas
        ET.SubElement(ls,'altitudeMode').text = modoAltitud 

        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement (linea, 'color').text = color
        ET.SubElement (linea, 'width').text = ancho

    def escribir(self,nombreArchivoKML):
        """
        Escribe el archivo KML con declaración y codificación
        """
        arbol = ET.ElementTree(self.raiz)
        """
        Introduce indentacióon y saltos de línea
        para generar XML en modo texto
        """
        ET.indent(arbol)
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)
    
    def ver(self):
        """
        Muestra el archivo KML. Se utiliza para depurar
        """
        print("\nElemento raiz = ", self.raiz.tag)

        if self.raiz.text != None:
            print("Contenido = "    , self.raiz.text.strip('\n')) #strip() elimina los '\n' del string
        else:
            print("Contenido = "    , self.raiz.text)
        
        print("Atributos = "    , self.raiz.attrib)

        # Recorrido de los elementos del árbol
        for hijo in self.raiz.findall('.//'): # Expresión XPath
            print("\nElemento = " , hijo.tag)
            if hijo.text != None:
                print("Contenido = ", hijo.text.strip('\n')) #strip() elimina los '\n' del string
            else:
                print("Contenido = ", hijo.text)    
            print("Atributos = ", hijo.attrib)

def main():
    
    print(Kml.__doc__)

    """Prueba unitaria de la clase Kml"""
    """ nombreKML = input('Introduzca el nombre del archivo KML = ') """

    nombreKML = "etapaEsquema.kml"
    dom_tree = ET.parse("etapaEsquema.xml")
    nuevoKML = Kml()

    ns = {'uniovi': 'http://www.uniovi.es'}

    def obtener(elemento, campo):
        return elemento.find(f"uniovi:{campo}", namespaces=ns).text.strip()

    puntos = dom_tree.findall(".//uniovi:puntoAnónimo", namespaces=ns)
    salida = dom_tree.find(".//uniovi:lugarDeSalida", namespaces=ns)
    meta = dom_tree.find(".//uniovi:lugarDeMeta", namespaces=ns)

    coordenadasPaseo = ""

    # Salida
    lon, lat = obtener(salida, "longitud"), obtener(salida, "latitud")
    nuevoKML.addPlacemark("Salida - Vera", "Vera", lon, lat, 0.0,
                          "relativeToGround", "#ff0000ff")
    coordenadasPaseo += f"{lon},{lat},0.0\n"

    for punto in puntos:
        nombre = obtener(punto, "puntoAnónimoNombre")
        lon, lat = obtener(punto, "longitud"), obtener(punto, "latitud")
        alt = obtener(punto, "altitud")
        nuevoKML.addPlacemark("Etapa 12", "Punto " + nombre, lon, lat, alt,
                              "absolute", "#fffb00ff")
        coordenadasPaseo += f"{lon},{lat},{alt}\n"

    lon, lat = obtener(meta, "longitud"), obtener(meta, "latitud")
    nuevoKML.addPlacemark("Meta - Calar Alto", "Calar Alto", lon, lat, 0.0,
                          "relativeToGround", "#ff0000ff")
    coordenadasPaseo += f"{lon},{lat},0.0"

    nuevoKML.addLineString("Etapa 12 - Vera - Calar Alto", "1", "1",
                           coordenadasPaseo, "relativeToGround",
                           "#fffb00ff", "5")

    nuevoKML.escribir(nombreKML)
    print("Creado el archivo:", nombreKML)
    
if __name__ == "__main__":
    main()    