
function actualizarIndicador(id, texto, tipo) {
    const elemento = document.getElementById(id);

    elemento.textContent = texto;
    elemento.className = "indicador " + tipo;
}

function actualizarPanel(datos) {

    // Lecturas de sensores
    document.getElementById("humedadSuelo").textContent =
        datos.humedadSuelo + " %";

    document.getElementById("temperatura").textContent =
        datos.temperatura + " °C";

    document.getElementById("humedadAmbiente").textContent =
        datos.humedadAmbiente + " %";

    document.getElementById("iluminacion").textContent =
        datos.iluminacion + " %";

    // Estados de los componentes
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

    // Resumen del sistema
    document.getElementById("resumenAgua").textContent =
        datos.hayAgua ? "Disponible" : "Sin agua";

    const estadoSistema = document.getElementById("estadoSistema");

    if (datos.hayAgua) {
        estadoSistema.textContent = "● Sistema operativo";
        estadoSistema.className = "indicador general";
    } else {
        estadoSistema.textContent = "● Revisar depósito";
        estadoSistema.className = "indicador alerta";
    }

    // Fecha y hora de actualización
    const ahora = new Date();

    document.getElementById("ultimaActualizacion").textContent =
        "Última actualización: " +
        ahora.toLocaleTimeString("es-PE", {
            hour12: false
        });
}

// Datos temporales de demostración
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

// Mostrar información de demostración
actualizarPanel(datosDemostracion);
