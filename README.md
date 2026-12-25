# Notas:

Este es un pequeño servidor de express listo para ejecutarse y servir la carpeta public en la web.

Recuerden que deben de reconstruir los módulos de node con el comando

```
npm ci
```

## Ejecución y prueba local

```bash
npm ci
npm start
npm test
```

El servidor sirve el ejemplo en `http://127.0.0.1:3000` por defecto. El evento `enviarMensaje` conserva los campos `usuario` y `mensaje`: el servidor los valida y difunde los mensajes válidos a los demás clientes. Si el emisor proporciona un callback, recibe un objeto con `ok` y `resp`. Los mensajes inválidos no se difunden.

La prueba de integración usa el cliente Socket.IO que incluye la dependencia del servidor, dos conexiones de prueba y un puerto local temporal. Verificada con Node.js 24. Las dependencias antiguas se mantienen para conservar la compatibilidad con el ejercicio. No dispone de autenticación ni controles de producción; no exponer a redes públicas.
