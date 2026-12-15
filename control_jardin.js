const botonesMenu = document.querySelectorAll(".opcion-menu");
const seccionesPagina = document.querySelectorAll(".seccion-pagina");

botonesMenu.forEach(boton => {

    boton.addEventListener("click", () => {

        const seccionSeleccionada = boton.dataset.seccion;

        botonesMenu.forEach(opcion => {
            opcion.classList.remove("activa");
        });

        seccionesPagina.forEach(seccion => {
            seccion.classList.remove("activa");
        });

        boton.classList.add("activa");

        const seccion = document.getElementById(seccionSeleccionada);

        if (seccion) {
            seccion.classList.add("activa");
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});

function actualizarIndicador(id, texto, tipo) {

    const elemento = document.getElementById(id);

    if (!elemento) return;

    elemento.textContent = texto;
    elemento.className = "indicador " + tipo;

}

function actualizarPanel(datos) {

    document.getElementById("humedadSuelo").textContent =
        datos.humedadSuelo + " %";

    document.getElementById("temperatura").textContent =
        datos.temperatura + " °C";

    document.getElementById("humedadAmbiente").textContent =
        datos.humedadAmbiente + " %";

    document.getElementById("iluminacion").textContent =
        datos.iluminacion + " %";
    actualizarIndicador(
        "bomba",
        datos.bomba ? "ENCENDIDA" : "APAGADA",
        datos.bomba ? "activo" : "inactivo"
    );

    actualizarIndicador(
        "valvula",
        datos.valvula ? "ABIERTA" : "CERRADA",
        datos.valvula ? "activo" : "inactivo"
    );

    actualizarIndicador(
        "buzzer",
        datos.buzzer ? "ACTIVADO" : "APAGADO",
        datos.buzzer ? "alerta" : "inactivo"
    );

    actualizarIndicador(
        "sombra",
        datos.sombra ? "DESPLEGADO" : "RETRAÍDO",
        datos.sombra ? "activo" : "inactivo"
    );

    actualizarIndicador(
        "hayAgua",
        datos.hayAgua ? "DISPONIBLE" : "SIN AGUA",
        datos.hayAgua ? "activo" : "alerta"
    );

    actualizarIndicador(
        "riegoSolicitado",
        datos.riegoSolicitado ? "SÍ" : "NO",
        datos.riegoSolicitado ? "activo" : "inactivo"
    );

    document.getElementById("resumenAgua").textContent =
        datos.hayAgua ? "Disponible" : "Sin agua";

    const estadoSistema = document.getElementById("estadoSistema");

    if (datos.hayAgua) {

        estadoSistema.textContent = "● AGUA DISPONIBLE";
        estadoSistema.className = "indicador general";

    } else {

        estadoSistema.textContent = "● DEPÓSITO SIN AGUA";
        estadoSistema.className = "indicador alerta";

    }

    const ahora = new Date();

    document.getElementById("ultimaActualizacion").textContent =
        "Última actualización: " +
        ahora.toLocaleTimeString("es-PE", {
            hour12: false
        });

    generarRecomendaciones(datos);

}

function generarRecomendaciones(datos) {

    const contenedor = document.getElementById("listaRecomendaciones");
    const estadoRecomendaciones = document.getElementById("estadoRecomendaciones");

    const recomendaciones = [];

    if (datos.humedadSuelo <= 10) {

        recomendaciones.push({
            titulo: "Humedad del suelo muy baja",
            mensaje: "La lectura indica una condición de humedad muy baja. El sistema contempla una solicitud de riego de emergencia, siempre que exista agua disponible.",
            alerta: true
        });

    } else if (datos.humedadSuelo <= 30) {

        recomendaciones.push({
            titulo: "Se requiere evaluar el riego",
            mensaje: "La humedad del suelo está en el umbral de solicitud de riego. El sistema evaluará el horario permitido y la disponibilidad de agua.",
            alerta: true
        });

    } else if (datos.humedadSuelo >= 50) {

        recomendaciones.push({
            titulo: "Humedad adecuada según el umbral",
            mensaje: "La lectura alcanzó el umbral previsto para finalizar la solicitud de riego.",
            alerta: false
        });

    } else {

        recomendaciones.push({
            titulo: "Humedad del suelo en rango intermedio",
            mensaje: "La lectura se encuentra entre los umbrales previstos de solicitud y finalización del riego.",
            alerta: false
        });

    }

    if (!datos.hayAgua) {

        recomendaciones.push({
            titulo: "Depósito sin agua",
            mensaje: "Es necesario revisar y reponer el agua del depósito. La bomba y la electroválvula deben permanecer desactivadas mientras no haya agua disponible.",
            alerta: true
        });

    } else {

        recomendaciones.push({
            titulo: "Agua disponible",
            mensaje: "El sensor de nivel indica que existe agua disponible en el depósito.",
            alerta: false
        });

    }

    if (datos.iluminacion >= 75) {

        recomendaciones.push({
            titulo: "Nivel de iluminación elevado",
            mensaje: "La lectura alcanza el umbral de despliegue del toldito. El sistema contempla una espera de 15 segundos antes de desplegarlo si la condición persiste.",
            alerta: false
        });

    } else if (datos.iluminacion <= 50) {

        recomendaciones.push({
            titulo: "Nivel de iluminación bajo",
            mensaje: "La lectura se encuentra en el umbral previsto para retraer el toldito.",
            alerta: false
        });

    } else {

        recomendaciones.push({
            titulo: "Iluminación intermedia",
            mensaje: "La iluminación está entre los umbrales de despliegue y retracción del toldito.",
            alerta: false
        });

    }

    contenedor.innerHTML = "";

    recomendaciones.forEach(recomendacion => {

        const tarjeta = document.createElement("article");

        tarjeta.className = recomendacion.alerta
            ? "tarjeta-recomendacion alerta-recomendacion"
            : "tarjeta-recomendacion";

        const titulo = document.createElement("h3");
        titulo.textContent = recomendacion.titulo;

        const mensaje = document.createElement("p");
        mensaje.textContent = recomendacion.mensaje;

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(mensaje);

        contenedor.appendChild(tarjeta);

    });

    if (!datos.hayAgua) {

        estadoRecomendaciones.textContent =
            "Se detecta una condición que requiere revisar el depósito de agua.";

    } else if (datos.humedadSuelo <= 30) {

        estadoRecomendaciones.textContent =
            "La humedad del suelo está en el umbral de solicitud de riego. Consulta el estado del sistema.";

    } else {

        estadoRecomendaciones.textContent =
            "Las recomendaciones se han generado a partir de las lecturas actuales de los sensores.";

    }

}

const datosDemostracion = {

    humedadSuelo: 42,

    temperatura: 26,

    humedadAmbiente: 65,

    iluminacion: 78,

    bomba: false,

    valvula: false,

    buzzer: false,

    sombra: true,

    hayAgua: true,

    riegoSolicitado: false

};

actualizarPanel(datosDemostracion);
