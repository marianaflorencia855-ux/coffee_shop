# Kōhi — lista de espera de una cafetería de especialidad

Aplicación web para anotarse en la lista de espera de la inauguración: registro, inicio de sesión y un panel con tu puesto en la fila y un QR ilustrativo (no escaneable).

Hecha con Node.js, Express, SQLite y HTML, CSS y JavaScript sin frameworks.


<img width="638" height="549" alt="Captura de pantalla 2026-12-14 a las 12 09 05 p  m" src="https://github.com/user-attachments/assets/f4978bb0-18fe-4732-b58d-208e88992da9" />


## Cómo lanzarlo

Necesitás [Node.js](https://nodejs.org/) 22.9 o superior y Git.

```bash
git clone https://github.com/marianaflorencia855-ux/coffee_shop.git
cd coffee_shop
npm install
npm start
```

Abrí <http://localhost:3000>. Para frenarlo, `Ctrl+C`.

La base de datos se crea sola en `data/kohi.db` la primera vez.

## Configuración (opcional)

Para desarrollo no hace falta configurar nada. Si querés cambiar algún valor:

```bash
cp .env.example .env
```

| Variable | Para qué sirve | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | Entorno (`development` o `production`) | `development` |
| `JWT_SECRET` | Clave para firmar las sesiones. **Obligatoria en producción** | clave de desarrollo |
| `DB_PATH` | Ruta de la base SQLite | `data/kohi.db` |

Para generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

En producción la cookie de sesión solo viaja por HTTPS.

## Desarrollo

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Inicia el servidor y lo reinicia cuando cambia el código |
| `npm test` | Corre los tests de validación de email |

## API

| Método y ruta | Descripción |
| --- | --- |
| `GET /api/health` | Indica que el servidor está activo |
| `POST /api/register` | Anota a una persona (`name`, `email`, `password`) |
| `POST /api/login` | Inicia sesión (`email`, `password`) |
| `POST /api/logout` | Cierra la sesión |
| `GET /api/me` | Datos y puesto del usuario autenticado |

La contraseña debe tener entre 8 y 72 caracteres, con al menos una mayúscula y un número.

## Estructura

```
src/      servidor: rutas, servicios, base de datos y validaciones
public/   páginas, estilos y JavaScript del navegador
test/     tests
```
