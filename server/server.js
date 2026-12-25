const express = require('express');
const socketIO = require('socket.io');
const http = require('http');
const path = require('path');
const { registerSocketHandlers } = require('./sockets/socket');

function createServer() {
    const app = express();
    const server = http.createServer(app);
    app.use(express.static(path.resolve(__dirname, '../public')));
    const io = socketIO(server);
    registerSocketHandlers(io);
    return { server, io };
}

if (require.main === module) {
    const port = Number(process.env.PORT ?? 3000);
    if (!Number.isInteger(port) || port < 0 || port > 65535) {
        console.error('PORT debe ser un entero entre 0 y 65535');
        process.exitCode = 1;
    } else {
        const { server } = createServer();
        server.on('error', (error) => {
            console.error('No se pudo iniciar el servidor:', error.message);
            process.exitCode = 1;
        });
        server.listen(port, '127.0.0.1', () => {
            console.log(`Servidor corriendo en puerto ${server.address().port}`);
        });
    }
}

module.exports = { createServer };
