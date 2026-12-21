<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* TODO: Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        //$ruta = "scripts-SQL/" . $nombreScript;
        $ruta = __DIR__ . '/scripts-SQL/' . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string {
        $conexion = null;
        try {
            $script = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            if (!$conexion->multi_query($script)) {
                throw new Exception($conexion->error);
            }
            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
            } while ($conexion->more_results() && $conexion->next_result());
            if ($conexion->errno) {
                throw new Exception($conexion->error);
            }
            return "Base de datos lavuelta2026 creada correctamente.";
        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();

            if (!$conexion->query("DROP DATABASE IF EXISTS {$this->database}")) {
                throw new Exception($conexion->error);
            }

            return "Base de datos eliminada correctamente.";

        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $script = $this->leerScriptSQL("reinicializarBD.sql");
            if (!$conexion->multi_query($script)) {
                throw new Exception($conexion->error);
            }
            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }

                if ($conexion->more_results() && !$conexion->next_result()) {
                    throw new Exception($conexion->error);
                }

            } while ($conexion->more_results());

            if ($conexion->errno) {
                throw new Exception($conexion->error);
            }
            return "Base de datos inicializada correctamente.";

        } catch (Exception $e) {
            return "Error al inicializar la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    
    public function cargarCSV(): string {
        $conexion = null;
        $archivo = null;
        $stmt = null;

        try {
            $conexion = $this->conectarBaseDatos();
            $script = $this->leerScriptSQL("insertarEtapa.sql");
            $archivo = fopen("etapas.csv", "r");
            if ($archivo === false) {
                throw new Exception("No se pudo abrir etapas.csv");
            }

            fgetcsv($archivo, 1000, ";");
            $stmt = $conexion->prepare($script);
            if (!$stmt) {
                throw new Exception($conexion->error);
            }
            $etapa = 0;
            $fecha = "";
            $salida = "";
            $llegada = "";
            $kilometros = 0.0;

            $stmt->bind_param(
                "isssd",
                $etapa,
                $fecha,
                $salida,
                $llegada,
                $kilometros
            );
            while (($datos = fgetcsv($archivo, 1000, ";")) !== false) {
                $etapa = (int) $datos[0];
                $fecha = $datos[1];
                $salida = $datos[2];
                $llegada = $datos[3];
                $kilometros = (float) str_replace(
                    " km",
                    "",
                    $datos[4]
                );
                if (!$stmt->execute()) {
                    throw new Exception($stmt->error);
                }
            }
            return "Etapas importadas correctamente.";
        } catch (Exception $e) {
            return "Error al cargar las etapas: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($archivo !== null && $archivo !== false) {
                fclose($archivo);
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    
    public function cargarJSON(): string {
        $conexion = null;
        $stmtEquipo = null;
        $stmtCorredor = null;

        try {
            $conexion = $this->conectarBaseDatos();
            $contenido = file_get_contents("../js/lavuelta.json");

            if ($contenido === false) {
                throw new Exception("No se pudo leer lavuelta.json");
            }
            $datos = json_decode($contenido);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new Exception(
                    "Error al interpretar JSON: " . json_last_error_msg()
                );
            }
            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");
            $stmtEquipo = $conexion->prepare($sqlEquipo);
            $stmtCorredor = $conexion->prepare($sqlCorredor);

            if (!$stmtEquipo || !$stmtCorredor) {
                throw new Exception($conexion->error);
            }
            $conexion->begin_transaction();
            $idEquipo = 1;
            foreach ($datos->equipos as $equipo) {
                $codigo = $equipo->codigo_uci;
                $nombreEquipo = $equipo->nombre;
                $stmtEquipo->bind_param(
                    "iss",
                    $idEquipo,
                    $codigo,
                    $nombreEquipo
                );

                if (!$stmtEquipo->execute()) {
                    throw new Exception($stmtEquipo->error);
                }
                foreach ($equipo->corredores as $corredor) {
                    $dorsal = $corredor->dorsal;
                    $nombreCorredor = $corredor->nombre . " " .
                                    $corredor->apellidos;
                    $nacionalidad = $corredor->nacionalidad_codigo;
                    $stmtCorredor->bind_param(
                        "issi",
                        $dorsal,
                        $nombreCorredor,
                        $nacionalidad,
                        $idEquipo
                    );

                    if (!$stmtCorredor->execute()) {
                        throw new Exception($stmtCorredor->error);
                    }
                }
                $idEquipo++;
            }
            $conexion->commit();
            return "Equipos y corredores importados correctamente.";

        } catch (Exception $e) {
            if ($conexion !== null) {
                $conexion->rollback();
            }
            return "Error al cargar JSON: " . $e->getMessage();
        } finally {
            if ($stmtEquipo !== null) {
                $stmtEquipo->close();
            }
            if ($stmtCorredor !== null) {
                $stmtCorredor->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    
    public function cargarXML(): string {
        $conexion = null;
        $stmt = null;
        try {
            $contenido = file_get_contents("../php/abandonos.xml");
            if ($contenido === false) {
                throw new Exception("No se pudo leer abandonos.xml");
            }
            libxml_use_internal_errors(true);
            $xml = simplexml_load_string($contenido);
            if ($xml === false) {
                throw new Exception("Error al interpretar el archivo XML.");
            }

            $conexion = $this->conectarBaseDatos();
            $sql = $this->leerScriptSQL("insertarAbandono.sql");
            $stmt = $conexion->prepare($sql);

            if (!$stmt) {
                throw new Exception($conexion->error);
            }

            $conexion->begin_transaction();
            $dorsal = 0;
            $etapa = 0;
            $motivo = "";
            $stmt->bind_param("iis", $dorsal, $etapa, $motivo);

            foreach ($xml->etapa as $datosEtapa) {
                $etapa = (int) $datosEtapa['numero'];
                foreach ($datosEtapa->abandono as $abandono) {
                    $dorsal = (int) $abandono['dorsal'];
                    $motivo = trim((string) $abandono);
                    if (!$stmt->execute()) {
                        throw new Exception($stmt->error);
                    }
                }
            }
            $conexion->commit();
            return "Abandonos importados correctamente.";
        } catch (Exception $e) {
            if ($conexion !== null) {
                $conexion->rollback();
            }
            return "Error al cargar XML: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
            libxml_clear_errors();
        }
    }


    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    
    private function descargarDatosEtapa(int $numEtapa): array {
        if ($numEtapa === 21) {
            $archivo = null;
            $corredores = [];
            try {
                $archivo = fopen("../php/etapa21.csv", "r");
                if ($archivo === false) {
                    throw new Exception("No se pudo abrir etapa21.csv");
                }
                fgetcsv($archivo, 0, ";");
                while (($datos = fgetcsv($archivo, 0, ";")) !== false) {
                    if (count($datos) < 8) {
                        continue;
                    }
                    $corredores[] = new Corredor(
                        trim($datos[0]),
                        trim($datos[1]),
                        trim($datos[2]),
                        trim($datos[3]),
                        trim($datos[4]),
                        trim($datos[5]),
                        trim($datos[6]),
                        trim($datos[7])
                    );
                }
                return $corredores;
            } finally {
                if ($archivo !== null && $archivo !== false) {
                    fclose($archivo);
                }
            }
        }

        $url = $this->urlBaseEtapa . $numEtapa;
        $scraper = new ScraperVuelta($url);
        return $scraper->procesar();
    }

    
    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string {
        $conexion = null;
        $stmt = null;
        try {
            if ($etapa < 1 || $etapa > 21) {
                throw new Exception("La etapa debe estar entre 1 y 21.");
            }
            set_time_limit(0);
            $conexion = $this->conectarBaseDatos();
            $conexion->begin_transaction();
            if (!$conexion->query("DELETE FROM clasificacion_etapa")) {
                throw new Exception($conexion->error);
            }

            $sql = $this->leerScriptSQL("insertarClasificacionEtapa.sql");
            $stmt = $conexion->prepare($sql);
            if (!$stmt) {
                throw new Exception($conexion->error);
            }
            $numEtapa = 0;
            $dorsal = 0;
            $posicion = 0;
            $tiempo = 0;
            $bonificacion = 0;
            $penalizacion = 0;

            $stmt->bind_param(
                "iiiiii",
                $numEtapa,
                $dorsal,
                $posicion,
                $tiempo,
                $bonificacion,
                $penalizacion
            );
            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $corredores = $this->descargarDatosEtapa($numEtapa);
                foreach ($corredores as $corredor) {
                    if ($corredor->dorsal === "0") {
                        continue;
                    }
                    $dorsal = (int) $corredor->dorsal;
                    $posicion = (int) $corredor->puesto;
                    if ($dorsal <= 0 || $posicion <= 0) {
                        continue;
                    }
                    $tiempo = $this->tiempoEnSegundos(
                        $corredor->tiempo
                    );
                    $bonificacion = $this->tiempoEnSegundos(
                        $corredor->bonificacion
                    );
                    $penalizacion = $this->tiempoEnSegundos(
                        $corredor->penalizacion
                    );
                    if (!$stmt->execute()) {
                        throw new Exception($stmt->error);
                    }
                }
            }
            $conexion->commit();
            return "Clasificaciones cargadas correctamente hasta la etapa $etapa.";

        } catch (Exception $e) {
            if ($conexion !== null) {
                $conexion->rollback();
            }
            return "Error al obtener las clasificaciones: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $resultado = $conexion->query(
                "SELECT MAX(etapa) AS ultima FROM clasificacion_etapa"
            );
            if (!$resultado) {
                throw new Exception($conexion->error);
            }
            $fila = $resultado->fetch_assoc();
            $resultado->free();
            $etapaActual = (int) ($fila['ultima'] ?? 0);

            if ($etapaActual === 0) {
                return [
                    'etapaActual' => 0,
                    'infoEtapa' => '',
                    'etapa' => [],
                    'general' => [],
                    'equipos' => []
                ];
            }

            $infoEtapa = $this->obtenerInfoEtapa(
                $conexion,
                $etapaActual
            );
            $clasificacionEtapa = $this->obtenerClasificacionEtapaIndividual(
                $conexion,
                $etapaActual
            );
            $clasificacionGeneral = $this->obtenerClasificacionGeneral(
                $conexion,
                $etapaActual
            );
            $clasificacionEquipos = $this->obtenerClasificacionEquipos(
                $conexion,
                $etapaActual
            );

            return [
                'etapaActual' => $etapaActual,
                'infoEtapa' => $infoEtapa,
                'etapa' => $clasificacionEtapa,
                'general' => $clasificacionGeneral,
                'equipos' => $clasificacionEquipos
            ];

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");
            $stmt = $conexion->prepare($sql);
            if (!$stmt) {
                throw new Exception($conexion->error);
            }
            $stmt->bind_param("i", $etapa);
            if (!$stmt->execute()) {
                throw new Exception($stmt->error);
            }
            $resultado = $stmt->get_result();
            $fila = $resultado->fetch_assoc();

            if (!$fila) {
                return "";
            }
            $fecha = date(
                "d/m/Y",
                strtotime($fila['fecha'])
            );
            return $fila['salida'] . " > "
                . $fila['llegada'] . " - "
                . $fecha;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }


    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL(
                "consultarClasificacionEtapa.sql"
            );
            $stmt = $conexion->prepare($sql);
            if (!$stmt) {
                throw new Exception($conexion->error);
            }
            $stmt->bind_param("i", $etapa);
            if (!$stmt->execute()) {
                throw new Exception($stmt->error);
            }

            $resultado = $stmt->get_result();
            return $resultado->fetch_all(MYSQLI_ASSOC);
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL(
                "consultarClasificacionGeneral.sql"
            );
            $stmt = $conexion->prepare($sql);
            if (!$stmt) {
                throw new Exception($conexion->error);
            }
            $stmt->bind_param(
                "ii",
                $hastaEtapa,
                $hastaEtapa
            );
            if (!$stmt->execute()) {
                throw new Exception($stmt->error);
            }

            $resultado = $stmt->get_result();
            $clasificacion = $resultado->fetch_all(MYSQLI_ASSOC);
            foreach ($clasificacion as $posicion => &$corredor) {
                $corredor['posicion'] = $posicion + 1;
                $segundos = (int) $corredor['total_segundos'];
                $horas = intdiv($segundos, 3600);
                $minutos = intdiv($segundos % 3600, 60);
                $segundosRestantes = $segundos % 60;
                $corredor['tiempo'] = sprintf(
                    "%02d:%02d:%02d",
                    $horas,
                    $minutos,
                    $segundosRestantes
                );
            }

            unset($corredor);
            return $clasificacion;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL(
                "consultarClasificacionEquipos.sql"
            );
            $stmt = $conexion->prepare($sql);
            if (!$stmt) {
                throw new Exception($conexion->error);
            }
            $stmt->bind_param("i", $hastaEtapa);

            if (!$stmt->execute()) {
                throw new Exception($stmt->error);
            }
            $resultado = $stmt->get_result();
            $equipos = [];
            while ($fila = $resultado->fetch_assoc()) {
                $idEquipo = (int) $fila['id_equipo'];
                $etapa = (int) $fila['etapa'];
                $tiempo = (int) $fila['tiempo_segundos'];

                if (!isset($equipos[$idEquipo])) {
                    $equipos[$idEquipo] = [
                        'codigo_uci' => $fila['codigo_uci'],
                        'equipo' => $fila['equipo'],
                        'etapas' => [],
                        'total_segundos' => 0
                    ];
                }

                if (!isset($equipos[$idEquipo]['etapas'][$etapa])) {
                    $equipos[$idEquipo]['etapas'][$etapa] = [];
                }
                $equipos[$idEquipo]['etapas'][$etapa][] = $tiempo;
            }

            foreach ($equipos as &$equipo) {
                foreach ($equipo['etapas'] as &$tiempos) {
                    sort($tiempos, SORT_NUMERIC);
                    $tresMejores = array_slice($tiempos, 0, 3);
                    $equipo['total_segundos'] += array_sum(
                        $tresMejores
                    );
                }

                unset($tiempos);
                $total = $equipo['total_segundos'];
                $horas = intdiv($total, 3600);
                $minutos = intdiv($total % 3600, 60);
                $segundos = $total % 60;

                $equipo['tiempo'] = sprintf(
                    "%02d:%02d:%02d",
                    $horas,
                    $minutos,
                    $segundos
                );

                unset($equipo['etapas']);
            }

            unset($equipo);
            usort(
                $equipos,
                function ($a, $b) {
                    return $a['total_segundos'] <=> $b['total_segundos'];
                }
            );
            foreach ($equipos as $posicion => &$equipo) {
                $equipo['posicion'] = $posicion + 1;
            }
            unset($equipo);
            return $equipos;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
