
function actualizarPanel(datos) {

    document.getElementById("humedadSuelo").textContent =
        datos.humedadSuelo + " %";

    document.getElementById("temperatura").textContent =
        datos.temperatura + " °C";

    document.getElementById("humedadAmbiente").textContent =
        datos.humedadAmbiente + " %";

    document.getElementById("iluminacion").textContent =
        datos.iluminacion + " %";

    document.getElementById("bomba").textContent =
        datos.bomba ? "ENCENDIDA" : "APAGADA";

    document.getElementById("valvula").textContent =
        datos.valvula ? "ABIERTA" : "CERRADA";

    document.getElementById("buzzer").textContent =
        datos.buzzer ? "ACTIVADO" : "APAGADO";

    document.getElementById("sombra").textContent =
        datos.sombra ? "DESPLEGADO" : "RETRAÍDO";

    document.getElementById("hayAgua").textContent =
        datos.hayAgua ? "DISPONIBLE" : "SIN AGUA";

    document.getElementById("riegoSolicitado").textContent =
        datos.riegoSolicitado ? "SÍ" : "NO";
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
