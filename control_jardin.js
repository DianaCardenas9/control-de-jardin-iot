import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getDatabase,
    ref,
    onValue
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "TU_API_KEY",
    authDomain: "TU_AUTH_DOMAIN",
    databaseURL: "TU_DATABASE_URL",
    projectId: "TU_PROJECT_ID",
    storageBucket: "TU_STORAGE_BUCKET",
    messagingSenderId: "TU_MESSAGING_SENDER_ID",
    appId: "TU_APP_ID"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const rutaEstado = ref(database, "controlJardin/estadoActual");

let ultimaRecepcion = 0;
let datosRecibidos = false;

function obtenerElemento(id) {
    return document.getElementById(id);
}

function actualizarTexto(id, texto) {
    const elemento = obtenerElemento(id);

    if (elemento) {
        elemento.textContent = texto;
    }
}

function actualizarIndicador(id, texto, tipo) {
    const elemento = obtenerElemento(id);

    if (!elemento) return;

    elemento.textContent = texto;
    elemento.className = "indicador " + tipo;
}

function actualizarBarra(id, valor) {
    const elemento = obtenerElemento(id);

    if (!elemento) return;

    const numero = Number(valor);

    if (!Number.isFinite(numero)) {
        elemento.style.width = "0%";
        return;
    }

    elemento.style.width = Math.max(0, Math.min(100, numero)) + "%";
}

function obtenerBooleano(valor) {
    return valor === true ||
        valor === 1 ||
        valor === "1" ||
        valor === "true";
}

function obtenerNumero(valor) {
    const numero = Number(valor);

    return Number.isFinite(numero) ? numero : null;
}

function mostrarValor(valor, decimales = 1) {
    const numero = obtenerNumero(valor);

    if (numero === null) return "--";

    return numero.toFixed(decimales);
}

function actualizarConexion(conectado) {
    const punto = obtenerElemento("puntoConexion");

    if (punto) {
        punto.className = conectado
            ? "punto-conexion conectado"
            : "punto-conexion desconectado";
    }

    actualizarTexto(
        "estadoConexion",
        conectado ? "Sistema conectado" : "Sistema desconectado"
    );
}

function actualizarEstadoSuelo(valor) {
    if (valor === null) {
        actualizarTexto("estadoSuelo", "Sin lectura");
        return;
    }

    let estado;

    if (valor <= 10) {
        estado = "Humedad crítica";
    } else if (valor <= 30) {
        estado = "Suelo seco";
    } else if (valor < 50) {
        estado = "Humedad en recuperación";
    } else {
        estado = "Humedad adecuada";
    }

    actualizarTexto("estadoSuelo", estado);
}

function actualizarEstadoIluminacion(valor) {
    if (valor === null) {
        actualizarTexto("estadoIluminacion", "Sin lectura");
        return;
    }

    let estado;

    if (valor >= 75) {
        estado = "Iluminación alta";
    } else if (valor <= 50) {
        estado = "Iluminación baja";
    } else {
        estado = "Iluminación intermedia";
    }

    actualizarTexto("estadoIluminacion", estado);
}

function actualizarEstadoRiego(valor) {
    const estados = {
        0: {
            titulo: "Inactivo",
            descripcion: "El sistema no está realizando riego."
        },
        1: {
            titulo: "Regando",
            descripcion: "La bomba se encuentra en funcionamiento."
        },
        2: {
            titulo: "Pausa de absorción",
            descripcion: "El sistema espera la absorción del agua en el suelo."
        },
        3: {
            titulo: "Sin agua / llenando tanque",
            descripcion: "El sistema está verificando o recuperando la disponibilidad de agua."
        }
    };

    const estado = estados[valor];

    if (!estado) {
        actualizarTexto("estadoRiego", "Sin información");
        actualizarTexto("descripcionRiego", "Estado no reconocido");
        return;
    }

    actualizarTexto("estadoRiego", estado.titulo);
    actualizarTexto("descripcionRiego", estado.descripcion);
}

function actualizarAlerta(valor, hayAgua) {
    const contenedor = obtenerElemento("contenedorAlertas");

    let titulo = "Sistema sin alertas";
    let mensaje = "El sistema funciona sin alertas registradas.";
    let icono = "✅";
    let tipo = "normal";

    if (valor === 2) {
        titulo = "Humedad crítica del suelo";
        mensaje = "Se ha detectado una condición de emergencia que requiere riego.";
        icono = "🚨";
        tipo = "critica";
    } else if (valor === 1 || !hayAgua) {
        titulo = "Tanque sin agua";
        mensaje = "No hay disponibilidad de agua. El sistema debe recuperar el nivel del tanque.";
        icono = "⚠️";
        tipo = "advertencia";
    }

    if (contenedor) {
        contenedor.className = "tarjeta alertas " + tipo;
    }

    actualizarTexto("tituloAlerta", titulo);
    actualizarTexto("mensajeAlerta", mensaje);

    const elementoIcono = contenedor?.querySelector(".alerta-icono");

    if (elementoIcono) {
        elementoIcono.textContent = icono;
    }
}

function actualizarToldo(datos) {
    const posicion = obtenerNumero(datos.posicionToldo);

    if (posicion !== null) {
        actualizarTexto("posicionToldo", mostrarValor(posicion, 0));
        actualizarBarra("barraToldo", (posicion / 180) * 100);
    } else {
        actualizarTexto("posicionToldo", "--");
        actualizarBarra("barraToldo", 0);
    }

    const sombraActiva = obtenerBooleano(datos.sombra) ||
        obtenerBooleano(datos.estadoToldo);

    if (sombraActiva) {
        actualizarIndicador("estadoToldo", "Desplegado", "activo");
        actualizarTexto("descripcionToldo", "El toldo está proporcionando sombra.");
    } else {
        actualizarIndicador("estadoToldo", "Retraído", "inactivo");
        actualizarTexto("descripcionToldo", "El toldo está en posición de reposo.");
    }
}

function actualizarPanel(datos) {
    if (!datos) return;

    const suelo = obtenerNumero(datos.humedadSuelo);
    const temperatura = obtenerNumero(datos.temperatura);
    const humedadAmbiente = obtenerNumero(datos.humedadAmbiente);
    const iluminacion = obtenerNumero(datos.iluminacion);

    actualizarTexto(
        "humedadSuelo",
        suelo === null ? "--" : mostrarValor(suelo)
    );

    actualizarTexto(
        "temperatura",
        temperatura === null ? "--" : mostrarValor(temperatura)
    );

    actualizarTexto(
        "humedadAmbiente",
        humedadAmbiente === null ? "--" : mostrarValor(humedadAmbiente)
    );

    actualizarTexto(
        "iluminacion",
        iluminacion === null ? "--" : mostrarValor(iluminacion)
    );

    actualizarTexto(
        "resumenSuelo",
        suelo === null ? "-- %" : mostrarValor(suelo) + " %"
    );

    actualizarTexto(
        "resumenTemperatura",
        temperatura === null ? "-- °C" : mostrarValor(temperatura) + " °C"
    );

    actualizarTexto(
        "resumenIluminacion",
        iluminacion === null ? "-- %" : mostrarValor(iluminacion) + " %"
    );

    actualizarBarra("barraSuelo", suelo);
    actualizarBarra("barraAmbiente", humedadAmbiente);
    actualizarBarra("barraIluminacion", iluminacion);

    actualizarEstadoSuelo(suelo);
    actualizarEstadoIluminacion(iluminacion);

    const hayAgua = obtenerBooleano(datos.hayAgua);
    const bomba = obtenerBooleano(datos.bomba);
    const valvula = obtenerBooleano(datos.valvula);
    const buzzer = obtenerBooleano(datos.buzzer);
    const solicitud = obtenerBooleano(datos.riegoSolicitado);

    if (hayAgua) {
        actualizarIndicador("estadoTanque", "Agua disponible", "activo");
        actualizarTexto("resumenAgua", "Disponible");
    } else {
        actualizarIndicador("estadoTanque", "Sin agua", "alerta");
        actualizarTexto("resumenAgua", "Sin agua");
    }

    actualizarIndicador(
        "estadoBomba",
        bomba ? "Encendida" : "Apagada",
        bomba ? "activo" : "inactivo"
    );

    actualizarIndicador(
        "estadoValvula",
        valvula ? "Abierta" : "Cerrada",
        valvula ? "activo" : "inactivo"
    );

    actualizarIndicador(
        "estadoBuzzer",
        buzzer ? "Activado" : "Apagado",
        buzzer ? "alerta" : "inactivo"
    );

    actualizarEstadoRiego(datos.estadoRiego);

    actualizarTexto(
        "solicitudRiego",
        solicitud ? "Solicitado" : "No solicitado"
    );

    actualizarAlerta(
        Number(datos.alerta ?? 0),
        hayAgua
    );

    actualizarToldo(datos);

    actualizarTexto(
        "ultimaActualizacion",
        new Date().toLocaleString("es-PE", {
            dateStyle: "short",
            timeStyle: "medium"
        })
    );

    ultimaRecepcion = Date.now();
    datosRecibidos = true;
    actualizarConexion(true);
}

onValue(
    rutaEstado,
    (snapshot) => {
        if (!snapshot.exists()) {
            actualizarConexion(false);
            actualizarTexto("ultimaActualizacion", "Sin datos disponibles");
            return;
        }

        const datos = snapshot.val();
        actualizarPanel(datos);
    },
    (error) => {
        console.error("Error de Firebase:", error);
        actualizarConexion(false);
    }
);

setInterval(() => {
    if (!datosRecibidos) {
        actualizarConexion(false);
        return;
    }

    const tiempoSinDatos = Date.now() - ultimaRecepcion;

    if (tiempoSinDatos > 10000) {
        actualizarConexion(false);
    }
}, 2000);
