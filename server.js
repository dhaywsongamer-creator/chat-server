const WebSocket = require('ws');

const wss = new WebSocket.Server({
    port: process.env.PORT || 8080
});

const usuarios = {};

console.log("Servidor WebSocket iniciado");

wss.on('connection', (ws) => {

    console.log("Nuevo cliente conectado");

    ws.on('message', (message) => {

        try {

            const data = JSON.parse(message);

            switch (data.accion) {

                case "registrar":

                    usuarios[data.codigo] = ws;

                    ws.codigoUsuario = data.codigo;

                    console.log(`Registrado: ${data.codigo}`);

                    break;

                case "verificar":

                    const existe =
                        usuarios[data.codigo_destino] !== undefined;

                    ws.send(JSON.stringify({
                        accion: "resultado_verificacion",
                        valido: existe
                    }));

                    break;

                case "enviar_mensaje":

                    const destino =
                        usuarios[data.destino];

                    if (
                        destino &&
                        destino.readyState === WebSocket.OPEN
                    ) {

                        destino.send(JSON.stringify({
                            accion: "mensaje",
                            de: ws.codigoUsuario,
                            texto: data.texto
                        }));

                    }

                    break;
            }

        } catch (error) {

            console.error(
                "Error procesando mensaje:",
                error
            );

        }
    });

    ws.on('close', () => {

        if (ws.codigoUsuario) {

            delete usuarios[ws.codigoUsuario];

            console.log(
                `Desconectado: ${ws.codigoUsuario}`
            );

        }
    });
});
