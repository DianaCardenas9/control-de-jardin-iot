
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getDatabase,
    ref,
    onValue
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyB_qhdXewfHtyD5CJfJtC48h0gTaBRYErU",
    authDomain: "control-de-jardin-iot.firebaseapp.com",
    databaseURL: "https://control-de-jardin-iot-default-rtdb.firebaseio.com",
    projectId: "control-de-jardin-iot",
    storageBucket: "control-de-jardin-iot.firebasestorage.app",
    messagingSenderId: "913777988148",
    appId: "1:913777988148:web:47e1db17c969d6dbd5b061"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const referenciaEstado = ref(database, "controlJardin/estadoActual");

function actualizarIndicador(id, texto, tipo) {
    const elemento = document.getElementById(id);

    if (!elemento) return;

    elemento.textContent = texto;
    elemento.className = "indicador " + tipo;
}

function actualizarTexto(id, texto) {
    const elemento = document.getElementById(id);

    if (!elemento) return;

    elemento.textContent = texto;
}

function actualizarConexion(conectado, mensaje) {
    const punto = document.getElementById("puntoConexion");

    actualizarTexto("estadoConexion", mensaje);

    punto.className = conectado
        ? "punto conectado"
        : "punto desconectado";
}

function estadoRiegoTexto(estado) {
    switch (Number(estado)) {
        case 0:
            return {
                titulo: "Riego inactivo",
                detalle: "El sistema no está ejecutando un ciclo de riego."
            };

        case 1:
            return {
                titulo: "Riego en funcionamiento",
                detalle: "La bomba está ejecutando el proceso de riego."
            };

        case 2:
            return {
                titulo: "Pausa de absorción",
                detalle: "El sistema espera para permitir la absorción de agua."
            };

        case 3:
            return {
                titulo: "Verificación de agua / llenado",
                detalle: "El sistema está verificando la disponibilidad de agua o ejecutando el llenado."
            };

        default:
            return {
                titulo: "Estado desconocido",
                detalle: "No se reconoce el estado recibido."
            };
    }
}

function actualizarAlerta(alerta) {
    switch (Number(alerta)) {
        case 0:
            actualizarTexto("tituloAlerta", "Sistema sin alertas");
            actualizarTexto("detalleAlerta", "No se reportan alertas.");
            actualizarIndicador("nivelAlerta", "NORMAL", "activo");
            break;

        case 1:
            actualizarTexto("tituloAlerta", "Tanque sin agua");
            actualizarTexto("detalleAlerta", "El sensor de nivel indica que no hay agua disponible.");
            actualizarIndicador("nivelAlerta", "ADVERTENCIA", "advertencia");
            break;

        case 2:
            actualizarTexto("tituloAlerta", "Riego de emergencia");
            actualizarTexto("detalleAlerta", "La humedad del suelo ha alcanzado el umbral de emergencia.");
            actualizarIndicador("nivelAlerta", "EMERGENCIA", "error");
            break;

        default:
            actualizarTexto("tituloAlerta", "Alerta desconocida");
            actualizarTexto("detalleAlerta", "Revisar los datos recibidos.");
            actualizarIndicador("nivelAlerta", "REVISAR", "neutro");
    }
}

function actualizarPanel(datos) {
    actualizarTexto(
        "humedadSuelo",
        datos.humedadSuelo !== undefined
            ? datos.humedadSuelo + " %"
            : "-- %"
    );

    actualizarTexto(
        "temperatura",
        datos.temperatura !== undefined
            ? Number(datos.temperatura).toFixed(1) + " °C"
            : "-- °C"
    );

    actualizarTexto(
        "humedadAmbiente",
        datos.humedadAmbiente !== undefined
            ? Number(datos.humedadAmbiente).toFixed(1) + " %"
            : "-- %"
    );

    actualizarTexto(
        "iluminacion",
        datos.iluminacion !== undefined
            ? datos.iluminacion + " %"
            : "-- %"
    );

    actualizarIndicador(
        "estadoTanque",
        datos.hayAgua ? "AGUA DISPONIBLE" : "SIN AGUA",
        datos.hayAgua ? "activo" : "error"
    );

    actualizarIndicador(
        "estadoBomba",
        datos.bomba ? "ENCENDIDA" : "APAGADA",
        datos.bomba ? "activo" : "inactivo"
    );

    actualizarIndicador(
        "estadoValvula",
        datos.valvula ? "ABIERTA" : "CERRADA",
        datos.valvula ? "activo" : "inactivo"
    );

    actualizarIndicador(
        "estadoBuzzer",
        datos.buzzer ? "ACTIVADO" : "APAGADO",
        datos.buzzer ? "advertencia" : "inactivo"
    );

    const riego = estadoRiegoTexto(datos.estadoRiego);

    actualizarTexto("estadoRiego", riego.titulo);
    actualizarTexto("detalleRiego", riego.detalle);

    actualizarAlerta(datos.alerta);

    actualizarIndicador(
        "estadoToldo",
        datos.estadoToldo ? "SOMBRA ACTIVADA" : "SOMBRA RETIRADA",
        datos.estadoToldo ? "activo" : "inactivo"
    );

    actualizarTexto(
        "posicionToldo",
        datos.posicionToldo !== undefined
            ? datos.posicionToldo + " °"
            : "-- °"
    );

    const hora = new Date().toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });

    actualizarTexto("ultimaActualizacion", hora);
}

onValue(
    referenciaEstado,
    (snapshot) => {
        const datos = snapshot.val();

        if (!datos) {
            actualizarConexion(false, "Esperando datos del ESP32");
            return;
        }

        actualizarConexion(true, "Conectado a Firebase");
        actualizarPanel(datos);
    },
    (error) => {
        console.error("Error de Firebase:", error);
        actualizarConexion(false, "Error de conexión o permisos");
    }
);
