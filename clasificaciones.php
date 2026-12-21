<?php
declare(strict_types=1);
require_once 'php/controladorClasificaciones.php';
$controlador = new ControladorClasificaciones();
$contenidoMain = $controlador->obtenerContenidoMain();
?>
<!DOCTYPE HTML>

<html lang="es">
<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>

    <meta name="author" content="Raúl González Hevia" />
    <meta name="description" content="Documento clasificaciones del proyecto LaVuelta2026" />

    <meta name ="viewport" content ="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
    <link rel="icon" type="image/x-icon" href="multimedia/laVueltaIcono.png">

    <script src="js/menu.js" defer></script>
    <script src="js/buscador.js" defer></script>

</head>

<body>
   <header>
     <h1>
          <a href="index.html" title="LaVuelta2026">LaVuelta2026</a>
     </h1>

     <button type="button" aria-label="menu-navegacion" 
          aria-expanded="false"> ☰ </button>
     <nav>
          <p><a href="index.html" title="Página de Inicio">Inicio</a>
          <a href="ciclista.html" title="Información sobre ciclista">Ciclista</a>
          <a href="equipo.html" title="Información sobre equipo">Equipo</a>
          <a href="etapa.html" title="Información sobre la Etapa">Etapa</a>
          <a href="meteorologia.html" title="Información sobre la meteorología">Meteorología</a>
          <a href="clasificaciones.php" aria-current="page" title="Página de Clasificaciones">Clasificaciones</a>
          <a href="juegos.html" title="Página de Juegos">Juegos</a>
          <a href="ayuda.html" title="Página de Ayuda">Ayuda</a></p>
     </nav>
   </header>

   <!-- Herramientas -->
   <div>
     <search aria-label="buscador">
          <label for="busqueda">
               <img src="multimedia/buscador.png" alt="icono lupa"/>
               <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar...">
          </label>
     </search>
          <a href="php/admin.php">
               <img src="multimedia/admin.png" width="16" height="16" alt="admin"/> 
               Admin
          </a>
   </div>

   <nav id="breadcrumbs">
        <ol>
                <li><a href="index.html" title="Página de Inicio">Inicio</a></li>
                <li><p> >> </p></li>
                <li>Clasificaciones</li>
        </ol>
    </nav>

   <main>
     <?= $contenidoMain ?>
   </main>

   <footer>
     <p> 
          Raúl González Hevia
     </p>

     <address>
          <a href="UO308816@uniovi.es">UO308816@uniovi.es</a>
     </address>
   </footer>
    
</body>
</html>