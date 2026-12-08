const filasTablero = 7;
const columnasTablero = 7;

var tablero = Array.from({ length: filasTablero }, () => new Array(columnasTablero).fill(0));
var mapeo = Array.from({ length: filasTablero }, () => 
    Array.from({ length: columnasTablero }, () => ({ norte: false, sur: false, este: false, oeste: false }))
);
// Arreglo para guardar el historial de la ruta de ida
var historialRuta = [];

const canvas = obtenerElementoPorId("canvas");
const ctx = canvas.getContext("2d");

var origen = {
    "x": 6,
    "y": 6
};

var destino = {
    "x": 0,
    "y": 0
};

var cola = {
    items: [],

    // Añade un elemento al final de la cola
    enqueue: function(elemento){
        this.items.push(elemento);
    },

    // Elimina y devuelve el primer elemento de la cola
    dequeue: function(){
        return this.items.shift();
    },

    // Ve el primer elemento sin sacarlo (peek)
    front: function(){
        return this.items[0];
    },

    // Comprueba si está vacía
    isEmpty: function(){
        return this.items.length === 0;
    },

    // Devuelve el tamaño
    size: function(){
        return this.items.length;
    }
}

var micromouse = {
    "posX": 0,

    "posY": 0,

    "sensor1":{
        "estadoDeLectura": false,
        "anguloApuntado": 180,
        "direccionGlobal": "O"
    },

    "sensor2":{
        "estadoDeLectura": false,
        "anguloApuntado": 90,
        "direccionGlobal": "N"
    },

    "sensor3":{
        "estadoDeLectura": false,
        "anguloApuntado": 0,
        "direccionGlobal": "E"
    }
};

function obtenerElementoPorId(id){
    return document.getElementById(id);
}

function dibujarTablero(){
    const filas = tablero.length;
    const columnas = tablero[0].length;
    const espacio_px = 1;
    const anchoCasilla = (canvas.width - espacio_px * (columnas - 1)) / columnas;
    const altoCasilla = (canvas.height - espacio_px * (filas - 1)) / filas;

    dibujarRectangulo(0,0,canvas.width, canvas.height, "white");

    for (let fila = 0; fila < filas; fila++) {
        for (let columna = 0; columna < columnas; columna++) {
            dibujarRectangulo(
                columna * (anchoCasilla + espacio_px),
                fila * (altoCasilla + espacio_px),
                anchoCasilla,
                altoCasilla,
                "black"
            );
        }
    }
}

function dibujarRectangulo(x, y, w, h, color){
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function dibujarPunto(x, y, color, radio){
    ctx.beginPath();
    ctx.arc(x, y, radio, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}

function dibujarLinea(x1, y1 , x2, y2, color, w){
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
}

function dibujarVectorPolar(x, y, magnitud, anguloGrados, color) {
    const headlen = 5; // Tamaño de la punta de la flecha
    
    // Convertir grados a radianes
    // Nota: En Canvas el eje Y apunta hacia abajo. Si quieres que ángulos positivos
    // suban (como en matemáticas), usa: const rad = (-anguloGrados * Math.PI) / 180;
    const rad = (-anguloGrados * Math.PI) / 180;

    // Calcular el punto final del vector
    const tox = x + magnitud * Math.cos(rad);
    const toy = y + magnitud * Math.sin(rad);

    // 1. Dibujar el cuerpo del vector
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tox, toy);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. Dibujar la punta de la flecha
    ctx.beginPath();
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(rad - Math.PI / 6), toy - headlen * Math.sin(rad - Math.PI / 6));
    ctx.lineTo(tox - headlen * Math.cos(rad + Math.PI / 6), toy - headlen * Math.sin(rad + Math.PI / 6));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

function dibujarMicromouse(fila, columna, anguloS1, anguloS2, anguloS3){
    const filas = tablero.length;
    const columnas = tablero[0].length;
    const espacio_px = 1;
    const color = "red";

    if (fila < 0 || fila >= filas || columna < 0 || columna >= columnas) {
        return;
    }

    const anchoCasilla = (canvas.width - espacio_px * (columnas - 1)) / columnas;
    const altoCasilla = (canvas.height - espacio_px * (filas - 1)) / filas;
    const centroX = columna * (anchoCasilla + espacio_px) + anchoCasilla / 2;
    const centroY = fila * (altoCasilla + espacio_px) + altoCasilla / 2;

    dibujarPunto(centroX, centroY, color, 5);
    dibujarVectorPolar(centroX, centroY, 20, anguloS1, color);
    dibujarVectorPolar(centroX, centroY, 20, anguloS2, color);
    dibujarVectorPolar(centroX, centroY, 20, anguloS3, color);
}

function borrarMicromouse(fila, columna){
    const filas = tablero.length;
    const columnas = tablero[0].length;
    const espacio_px = 1;
    const color = "black";

    if (fila < 0 || fila >= filas || columna < 0 || columna >= columnas) {
        return;
    }

    const anchoCasilla = (canvas.width - espacio_px * (columnas - 1)) / columnas;
    const altoCasilla = (canvas.height - espacio_px * (filas - 1)) / filas;
    const centroX = columna * (anchoCasilla + espacio_px) + anchoCasilla / 2;
    const centroY = fila * (altoCasilla + espacio_px) + altoCasilla / 2;

    dibujarPunto(centroX, centroY, color, 30);

}

function actualizarMicromouse(estado){
    if(estado == 1){
        dibujarMicromouse(
            micromouse.posX, 
            micromouse.posY, 
            micromouse.sensor1.anguloApuntado,
            micromouse.sensor2.anguloApuntado,
            micromouse.sensor3.anguloApuntado,
        );
    }else {
        borrarMicromouse(
            micromouse.posX,
            micromouse.posY
        );
    }
}

function moverMicromouse(fila, columna){
    micromouse.posX = fila;
    micromouse.posY = columna;
}

function moverMicromouseEnfrente(){
    detectarParedes(); //Detecta si hay paredes antes de moverse
    actualizarMapeoConSensores(); // Mapea en tiempo real al detectar paredes

    // Verificamos si el sensor frontal (sensor2) detectó una pared
    if (micromouse.sensor2.estadoDeLectura) {
        console.log("¡Pared detectada enfrente! No es posible avanzar.");
        return; // Detiene la ejecución de la función y evita el movimiento
    }

    const anguloApuntado = micromouse.sensor2.anguloApuntado;
    var posX = micromouse.posX;
    var posY = micromouse.posY;

    switch(anguloApuntado){
        case 0:
            if(micromouse.posY != 6){
                moverMicromouse(posX, posY+1);
            }else{
                console.log("No es posible");
            }
            break;
        case 90:
            if(micromouse.posX != 0){
                moverMicromouse(posX-1, posY);
            }else{
                console.log("No es posible");
            }
            break;
        case 180:
            if(micromouse.posY != 0){
                moverMicromouse(posX, posY-1);
            }else{
                console.log("No es posible");
            }
            break;
        case 270:
            if(micromouse.posX != 6){
                moverMicromouse(posX+1, posY);
            }else{
                console.log("No es posible");
            }
            break;
        case 360:
            if(micromouse.posY != 6){
                moverMicromouse(posX, posY+1);
            }else{
                console.log("No es posible");
            }
            break;
        default:
            console.log("No es posible");
            break;
    }

    detectarParedes(); //Actualiza el estado de sus sensores en la siguiente casilla
    calcularFloodfill();
}

function rotarMicromouse(angulo){
    var anguloS1 = micromouse.sensor1.anguloApuntado + angulo;
    var anguloS2 = micromouse.sensor2.anguloApuntado + angulo;
    var anguloS3 = micromouse.sensor3.anguloApuntado + angulo;

    if(anguloS1 >= 360){
        anguloS1 = anguloS1 - 360;
    }

    if(anguloS2 >= 360){
        anguloS2 = anguloS2 - 360;
    }

    if(anguloS3 >= 360){
        anguloS3 = anguloS3 - 360;
    }

    if(anguloS1 < 0){
        anguloS1 = 360 + anguloS1;
    }

    if(anguloS2 < 0){
        anguloS2 = 360 + anguloS2;
    }

    if(anguloS3 < 0){
        anguloS3 = 360 + anguloS3;
    }

    micromouse.sensor1.anguloApuntado = anguloS1;
    micromouse.sensor2.anguloApuntado = anguloS2;
    micromouse.sensor3.anguloApuntado = anguloS3;

    actualizarDireccionesGlobales();
    detectarParedes();
    actualizarMapeoConSensores();
}

function actualizarDireccionesGlobales(){
    const anguloS1 = micromouse.sensor1.anguloApuntado;
    const anguloS2 = micromouse.sensor2.anguloApuntado;
    const anguloS3 = micromouse.sensor3.anguloApuntado;

    const direccionGlobalS1 = verificarDireccionGlobal(anguloS1);
    const direccionGlobalS2 = verificarDireccionGlobal(anguloS2);
    const direccionGlobalS3 = verificarDireccionGlobal(anguloS3);

    micromouse.sensor1.direccionGlobal = direccionGlobalS1;
    micromouse.sensor2.direccionGlobal = direccionGlobalS2;
    micromouse.sensor3.direccionGlobal = direccionGlobalS3;

}

function verificarDireccionGlobal(angulo){
    switch(angulo){
        case 0: case 360: return "E";
        case 90: return "N";
        case 180: return "O";
        case 270: return "S";
        default: return "N";
    }
}

function quitarParedCasilla(casilla_i, casilla_j, pared){
    const filas = tablero.length;
    const columnas = tablero[0].length;
    const espacio_px = 1;
    const anchoCasilla = (canvas.width - espacio_px * (columnas - 1)) / columnas;
    const altoCasilla = (canvas.height - espacio_px * (filas - 1)) / filas;

    if(casilla_i > (filas - 1)){
        casilla_i = 0;
    }

    if(casilla_j > (columnas - 1)){
        casilla_j = 0;
    }

    if((casilla_i == 0) && (pared == 0)){
        return;
    }

    if((casilla_i == filas - 1) && (pared == 2)){
        return;
    }

    if((casilla_j == 0) && (pared == 3)){
        return;
    }

    if((casilla_j == columnas - 1) && (pared == 1)){
        return;
    }

    const inicioCasillaCanvas = {   "x": casilla_j * (anchoCasilla + espacio_px), 
                                    "y": casilla_i * (altoCasilla + espacio_px)
                                };

    const finalCasillaCanvas = {    "x": inicioCasillaCanvas.x + anchoCasilla - 1, 
                                    "y": inicioCasillaCanvas.y + altoCasilla - 1
                                };

    //dibujarRectangulo(inicioCasillaCanvas.x, inicioCasillaCanvas.y, 1, 1, "red");

    //dibujarRectangulo(finalCasillaCanvas.x, finalCasillaCanvas.y, 1, 1, "red");

    switch (pared){
        case 0:
            dibujarLinea(
                inicioCasillaCanvas.x, 
                inicioCasillaCanvas.y - 1, 
                finalCasillaCanvas.x + 1, 
                inicioCasillaCanvas.y - 1,
                "black",
                4
            );
            break;
        case 1:
            dibujarLinea(
                finalCasillaCanvas.x + 1, 
                finalCasillaCanvas.y + 1, 
                finalCasillaCanvas.x + 1, 
                inicioCasillaCanvas.y,
                "black",
                4
            );
            break;
        case 2:
            dibujarLinea(
                finalCasillaCanvas.x + 1, 
                finalCasillaCanvas.y + 1, 
                inicioCasillaCanvas.x, 
                finalCasillaCanvas.y + 1,
                "black",
                4
            );
            break;
        case 3:
            dibujarLinea(
                inicioCasillaCanvas.x - 1, 
                inicioCasillaCanvas.y, 
                inicioCasillaCanvas.x, 
                finalCasillaCanvas.y + 1,
                "black",
                4
            );
            break;
        default:
            dibujarLinea(
                inicioCasillaCanvas.x, 
                inicioCasillaCanvas.y - 1, 
                finalCasillaCanvas.x + 1, 
                inicioCasillaCanvas.y - 1,
                "black",
                4
            );
            break;
    }
}

function generarLaberintoAleatorio() {
    dibujarTablero();

    const filas = tablero.length;
    const columnas = tablero[0].length;
    const visitadas = Array.from({ length: filas }, () => new Array(columnas).fill(false));
    const direcciones = [
        { fila: -1, columna: 0, pared: 0, opuesta: 2 },
        { fila: 0, columna: 1, pared: 1, opuesta: 3 },
        { fila: 1, columna: 0, pared: 2, opuesta: 0 },
        { fila: 0, columna: -1, pared: 3, opuesta: 1 }
    ];
    const pendientes = [[0, 0]];
    visitadas[0][0] = true;

    while (pendientes.length > 0) {
        const [fila, columna] = pendientes[pendientes.length - 1];
        const opciones = direcciones
            .map(direccion => ({
                ...direccion,
                nuevaFila: fila + direccion.fila,
                nuevaColumna: columna + direccion.columna
            }))
            .filter(direccion =>
                direccion.nuevaFila >= 0 && direccion.nuevaFila < filas &&
                direccion.nuevaColumna >= 0 && direccion.nuevaColumna < columnas &&
                !visitadas[direccion.nuevaFila][direccion.nuevaColumna]
            );

        if (opciones.length === 0) {
            pendientes.pop();
            continue;
        }

        const direccion = opciones[Math.floor(Math.random() * opciones.length)];
        quitarParedCasilla(fila, columna, direccion.pared);
        quitarParedCasilla(direccion.nuevaFila, direccion.nuevaColumna, direccion.opuesta);
        visitadas[direccion.nuevaFila][direccion.nuevaColumna] = true;
        pendientes.push([direccion.nuevaFila, direccion.nuevaColumna]);
    }
}

function detectarParedes() {
    const filas = tablero.length;
    const columnas = tablero[0].length;
    const espacio_px = 1;
    
    if (micromouse.posX < 0 || micromouse.posX >= filas || micromouse.posY < 0 || micromouse.posY >= columnas) {
        return;
    }

    const anchoCasilla = (canvas.width - espacio_px * (columnas - 1)) / columnas;
    const altoCasilla = (canvas.height - espacio_px * (filas - 1)) / filas;
    
    // Obtener el centro actual de la celda del micromouse
    const centroX = micromouse.posY * (anchoCasilla + espacio_px) + anchoCasilla / 2;
    const centroY = micromouse.posX * (altoCasilla + espacio_px) + altoCasilla / 2;

    // Función auxiliar para determinar si un color RGB es cercano al blanco (bordes o paredes)
    function esColorBlanco(r, g, b) {
        // Umbral corregido a 200 para capturar tonos blancos o claros de las líneas/bordes
        return r > 90 && g > 90 && b > 90;
    }

    // Función que evalúa un rayo en la dirección del ángulo dado
    function revisarSensorEnAngulo(anguloGrados) {
        const rad = (-anguloGrados * Math.PI) / 180;
        
        // Aumentamos la distancia máxima para que alcance a tocar el borde exterior del canvas
        const distanciaMaxima = anchoCasilla; 
        const pasoMuestreo = 1; // Cantidad de píxeles que avanza el rayo en cada iteración

        for (let d = 0; d < distanciaMaxima; d += pasoMuestreo) {
            const x = Math.round(centroX + d * Math.cos(rad));
            const y = Math.round(centroY + d * Math.sin(rad));

            // Validar que las coordenadas estén dentro del canvas
            if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) {
                // Si el rayo sale de los límites del canvas, significa que ha tocado el borde exterior
                return true; 
            }

            // Obtener el píxel del canvas
            const pixel = ctx.getImageData(x, y, 1, 1).data;
            const r = pixel[0];
            const g = pixel[1];
            const b = pixel[2];

            if (esColorBlanco(r, g, b)) {
                return true; // ¡Pared interna o borde detectado!
            }
        }
        return false; // Libre de paredes en esa dirección
    }

    // Actualizar el estado de lectura de cada sensor del micromouse
    micromouse.sensor1.estadoDeLectura = revisarSensorEnAngulo(micromouse.sensor1.anguloApuntado);
    micromouse.sensor2.estadoDeLectura = revisarSensorEnAngulo(micromouse.sensor2.anguloApuntado);
    micromouse.sensor3.estadoDeLectura = revisarSensorEnAngulo(micromouse.sensor3.anguloApuntado);
}

// NUEVA: Actualiza la matriz de paredes en tiempo real usando los sensores del micromouse
function actualizarMapeoConSensores() {
    const x = micromouse.posX;
    const y = micromouse.posY;
    const sensores = [micromouse.sensor1, micromouse.sensor2, micromouse.sensor3];

    sensores.forEach(sensor => {
        if (sensor.estadoDeLectura) {
            switch (sensor.direccionGlobal) {
                case "N":
                    mapeo[x][y].norte = true;
                    if (x > 0) mapeo[x - 1][y].sur = true;
                    break;
                case "E":
                    mapeo[x][y].este = true;
                    if (y < columnasTablero - 1) mapeo[x][y + 1].oeste = true;
                    break;
                case "S":
                    mapeo[x][y].sur = true;
                    if (x < filasTablero - 1) mapeo[x + 1][y].norte = true;
                    break;
                case "O":
                    mapeo[x][y].oeste = true;
                    if (y > 0) mapeo[x][y - 1].este = true;
                    break;
            }
        }
    });
}

// NUEVA: Implementación completa del algoritmo Floodfill usando la cola
function calcularFloodfill(metaFila = parseInt(destino.x), metaColumna = parseInt(destino.y)){
    const filas = tablero.length;
    const columnas = tablero[0].length;

    // 1. Inicializar todas las celdas con -1 (no alcanzadas)
    for (let i = 0; i < filas; i++) {
        for (let j = 0; j < columnas; j++) {
            tablero[i][j] = -1;
        }
    }

    if (metaFila < 0 || metaFila >= filas || metaColumna < 0 || metaColumna >= columnas) {
        console.log("Destino fuera de rango");
        return;
    }

    // 2. Establecer la celda meta con valor 0 y agregarla a la cola
    tablero[metaFila][metaColumna] = 0;
    cola.items = []; // Vaciar cola
    cola.enqueue({ x: metaFila, y: metaColumna });

    // Definición de movimientos (Norte, Este, Sur, Oeste)
    const direcciones = [
        { dr: -1, dc: 0, pared: 'norte' },
        { dr: 0, dc: 1, pared: 'este' },
        { dr: 1, dc: 0, pared: 'sur' },
        { dr: 0, dc: -1, pared: 'oeste' }
    ];

    // 3. Bucle principal de propagación (BFS)
    while (!cola.isEmpty()) {
        const actual = cola.dequeue();
        const r = actual.x;
        const c = actual.y;

        for (let dir of direcciones) {
            const nr = r + dir.dr;
            const nc = c + dir.dc;

            // Validar límites
            if (nr >= 0 && nr < filas && nc >= 0 && nc < columnas) {
                // Verificar si hay pared en esa dirección
                const hayPared = mapeo[r][c][dir.pared];

                // Si no hay pared y la celda vecina está en blanco (-1)
                if (!hayPared && tablero[nr][nc] === -1) {
                    tablero[nr][nc] = tablero[r][c] + 1;
                    cola.enqueue({ x: nr, y: nc });
                }
            }
        }
    }
}

var estadoMision = "IDA"; 
var ultimaPosicion = { x: -1, y: -1 }; 

function pasoAutonomo() {
    let metaFila, metaColumna;

    // 1. Determinar el objetivo según la fase actual
    if (estadoMision === "IDA") {
        metaFila = parseInt(destino.x);
        metaColumna = parseInt(destino.y);
    } else if (estadoMision === "VUELTA") {
        metaFila = parseInt(origen.x);
        metaColumna = parseInt(origen.y);
    } else if (estadoMision === "CAMINO_MAS_CORTO") {
        metaFila = parseInt(destino.x);
        metaColumna = parseInt(destino.y);
    }

    // 2. Verificar si hemos llegado al objetivo actual y actualizar la fase
    if (micromouse.posX === metaFila && micromouse.posY === metaColumna) {
        if (estadoMision === "IDA") {
            console.log("¡Llegó a la meta! Cambiando a VUELTA hacia el origen...");
            estadoMision = "VUELTA";
            metaFila = parseInt(origen.x);
            metaColumna = parseInt(origen.y);
            ultimaPosicion = { x: -1, y: -1 }; 
        } else if (estadoMision === "VUELTA") {
            console.log("¡Regresó al origen! Iniciando CAMINO_MAS_CORTO...");
            estadoMision = "CAMINO_MAS_CORTO";
            metaFila = parseInt(destino.x);
            metaColumna = parseInt(destino.y);
            ultimaPosicion = { x: -1, y: -1 };
        } else if (estadoMision === "CAMINO_MAS_CORTO") {
            console.log("¡Misión cumplida! Ha llegado a la meta por el camino más corto y se detiene.");
            return true; 
        }
    }

    // 3. Escanear sensores y actualizar mapa solo durante la exploración
    if (estadoMision !== "CAMINO_MAS_CORTO") {
        detectarParedes();
        actualizarMapeoConSensores();
    }
    
    // 4. Calcular el Floodfill hacia el objetivo activo
    calcularFloodfill(metaFila, metaColumna);

    const x = micromouse.posX;
    const y = micromouse.posY;
    const filas = tablero.length;
    const columnas = tablero[0].length;

    const movimientos = [
        { dr: -1, dc: 0, pared: 'norte', anguloObjetivo: 90 },  // Norte
        { dr: 0, dc: 1, pared: 'este', anguloObjetivo: 0 },    // Este
        { dr: 1, dc: 0, pared: 'sur', anguloObjetivo: 270 },   // Sur
        { dr: 0, dc: -1, pared: 'oeste', anguloObjetivo: 180 } // Oeste
    ];

    let candidatos = [];
    let candidatoAnterior = null;
    let menorValor = Infinity;

    // 5. Evaluar vecinos separando los caminos nuevos del camino de retroceso
    for (let m of movimientos) {
        const nx = x + m.dr;
        const ny = y + m.dc;

        if (nx >= 0 && nx < filas && ny >= 0 && ny < columnas) {
            const hayPared = mapeo[x][y][m.pared];
            const valorVecino = tablero[nx][ny];

            if (!hayPared && valorVecino !== -1) {
                const esAnterior = (nx === ultimaPosicion.x && ny === ultimaPosicion.y);

                if (valorVecino < menorValor) {
                    menorValor = valorVecino;
                    if (esAnterior) {
                        candidatoAnterior = { x: nx, y: ny, angulo: m.anguloObjetivo };
                        candidatos = [];
                    } else {
                        candidatos = [{ x: nx, y: ny, angulo: m.anguloObjetivo }];
                        candidatoAnterior = null;
                    }
                } else if (valorVecino === menorValor) {
                    if (esAnterior) {
                        candidatoAnterior = { x: nx, y: ny, angulo: m.anguloObjetivo };
                    } else {
                        candidatos.push({ x: nx, y: ny, angulo: m.anguloObjetivo });
                    }
                }
            }
        }
    }

    let mejorCelda = null;

    // 6. Jerarquía de selección: Prefiere caminos nuevos; si no hay, permite retroceder para salir del callejón sin salida
    if (candidatos.length > 0) {
        let enFrente = candidatos.find(c => c.angulo === micromouse.sensor2.anguloApuntado);
        mejorCelda = enFrente ? enFrente : candidatos[0];
    } else if (candidatoAnterior) {
        mejorCelda = candidatoAnterior; // Permite desandar los pasos para escapar de callejones sin salida
    }

    // 7. Ejecutar el movimiento físico
    if (mejorCelda) {
        actualizarMicromouse(0); 

        const diferenciaAngulo = mejorCelda.angulo - micromouse.sensor2.anguloApuntado;
        rotarMicromouse(diferenciaAngulo);

        ultimaPosicion = { x: micromouse.posX, y: micromouse.posY };
        moverMicromouse(mejorCelda.x, mejorCelda.y);

        actualizarMicromouse(1); 
        console.log(`[Fase: ${estadoMision}] Moviendo a: [${mejorCelda.x}, ${mejorCelda.y}] (Valor: ${menorValor})`);
        return false; 
    } else {
        console.log("¡Atrapado sin salida!");
        return true;
    }
}

function iniciarRecorridoAutonomo() {
    const intervalo = setInterval(() => {
        let terminado = pasoAutonomo();
        if (terminado) {
            clearInterval(intervalo); // Detiene el ciclo al llegar
            imprimirTableroInfo();
        }
    }, 400); // Se mueve cada 400 milisegundos
}

// Puedes llamarlo después de inicializar todo:
// iniciarRecorridoAutonomo();

function imprimirMicromouseInfo(){
    console.log(micromouse);
}

function imprimirTableroInfo(){
    console.log(tablero);
}

function detectarInputTeclado(){
    document.addEventListener('keydown', (event) => {
        const tecla = event.key;

        if (tecla === "w") {
            actualizarMicromouse(0);
            moverMicromouseEnfrente();
            actualizarMicromouse(1);
        }

        if(tecla == "a"){
            actualizarMicromouse(0);
            rotarMicromouse(90);
            actualizarMicromouse(1);
        }

        if(tecla == "d"){
            actualizarMicromouse(0)
            rotarMicromouse(-90);
            actualizarMicromouse(1);
        }

        if(tecla == "s"){
            actualizarMicromouse(0);
            rotarMicromouse(180);
            actualizarMicromouse(1);
        }

        imprimirTableroInfo();
    });
}

detectarInputTeclado();
dibujarTablero();
generarLaberintoAleatorio();
actualizarDireccionesGlobales();
moverMicromouse(origen.x, origen.y);
actualizarMicromouse(1);
detectarParedes();
actualizarMapeoConSensores();
calcularFloodfill();
iniciarRecorridoAutonomo();