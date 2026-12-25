function registerSocketHandlers(io) {
    io.on('connection', (client) => {
        console.log('Usuario conectado');
        client.emit('enviarMensaje', {
            usuario: 'Administrador',
            mensaje: 'Bienvenido a esta aplicacion'
        });

        client.on('disconnect', () => {
            console.log('Usuario desconectado');
        });

        client.on('enviarMensaje', (data, acknowledge) => {
            const validMessage = data !== null && typeof data === 'object'
                && typeof data.usuario === 'string' && data.usuario.trim().length > 0
                && typeof data.mensaje === 'string' && data.mensaje.trim().length > 0;
            if (!validMessage) {
                if (typeof acknowledge === 'function') {
                    acknowledge({ ok: false, resp: 'Usuario y mensaje son obligatorios' });
                }
                return;
            }

            client.broadcast.emit('enviarMensaje', {
                usuario: data.usuario,
                mensaje: data.mensaje
            });

            if (typeof acknowledge === 'function') {
                acknowledge({ ok: true, resp: 'todo salio bien' });
            }
        });
    });
}

module.exports = { registerSocketHandlers };
