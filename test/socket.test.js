const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');
const { createServer } = require('../server/server');
const connectClient = require(require.resolve('socket.io-client', {
    paths: [require.resolve('socket.io')]
}));

test('sirve la aplicación, saluda, confirma y difunde solo mensajes válidos', { timeout: 10000 }, async (context) => {
    const { server, io } = createServer();
    const clients = [];
    context.after(async () => {
        for (const client of clients) client.disconnect();
        await new Promise((resolve) => io.close(resolve));
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const response = await fetch(baseUrl);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /Programa de Colas/);
    const script = await fetch(baseUrl + '/js/socket-custom.js');
    assert.equal(script.status, 200);

    async function openClient() {
        const client = connectClient(baseUrl, { forceNew: true, reconnection: false, autoConnect: false });
        clients.push(client);
        const welcome = once(client, 'enviarMensaje');
        client.connect();
        assert.deepEqual((await welcome)[0], {
            usuario: 'Administrador', mensaje: 'Bienvenido a esta aplicacion'
        });
        return client;
    }
    const sender = await openClient();
    const receiver = await openClient();
    const received = [];
    const ownMessages = [];
    receiver.on('enviarMensaje', (message) => received.push(message));
    sender.on('enviarMensaje', (message) => ownMessages.push(message));

    const acknowledge = (payload) => new Promise((resolve) =>
        sender.emit('enviarMensaje', payload, resolve)
    );

    const nextMessage = once(receiver, 'enviarMensaje');
    assert.deepEqual(await acknowledge({ usuario: 'Demo', mensaje: 'Hola' }), {
        ok: true, resp: 'todo salio bien'
    });
    assert.deepEqual((await nextMessage)[0], { usuario: 'Demo', mensaje: 'Hola' });

    for (const invalidPayload of [null, {}, { usuario: '', mensaje: 'Hola' }, { usuario: 'Demo', mensaje: 4 }]) {
        assert.equal((await acknowledge(invalidPayload)).ok, false);
    }
    const withoutAck = once(receiver, 'enviarMensaje');
    sender.emit('enviarMensaje', { usuario: 'Demo', mensaje: 'Sin callback' });
    assert.deepEqual((await withoutAck)[0], { usuario: 'Demo', mensaje: 'Sin callback' });
    sender.emit('enviarMensaje', { usuario: ' ', mensaje: 'Inválido' });
    await delay(50);
    assert.deepEqual(received, [
        { usuario: 'Demo', mensaje: 'Hola' },
        { usuario: 'Demo', mensaje: 'Sin callback' }
    ]);
    assert.deepEqual(ownMessages, []);
});
