# TK3 – KO Tournament Manager

Aplicación web para gestionar torneos de eliminación directa (KO).
Proyecto integrado de **Angular + Python (FastAPI) + MariaDB** · Optativa 2026–2027.

```
Angular (frontend)  →  HTTP/JSON  →  API Python (backend)  →  MariaDB
```

- **frontend/**: Angular 21 + Angular Material. Componentes para las vistas y un servicio (`ParticipantApi`) que centraliza las llamadas a la API.
- **backend/**: API REST con FastAPI, organizada por capas:
  - `api/`: rutas HTTP.
  - `services/`: reglas de negocio.
  - `repositories/`: acceso a datos con SQLAlchemy.
  - `schemas/`: contrato JSON con Pydantic.
  - `models/`: tablas.
- **database/schema.sql**: estructura de la base de datos. El backend crea las tablas al arrancar si no existen.

El frontend nunca accede a la base de datos: todo pasa por la API.

## Estado: Fase 1 · Participantes ✅

- Crear, consultar y editar participantes con **nick** y **logo** (un emoji).
- Activar y desactivar participantes. **Desactivar no borra**: el participante conserva su historial y no hay endpoint de borrado.
- La interfaz distingue los estados: etiqueta Activo/Inactivo, tarjeta apagada y filtros Todos/Activos/Inactivos.
- Los datos se guardan en MariaDB y se mantienen al reiniciar.
- Validaciones en el backend: nick obligatorio de 2 a 40 caracteres, nick único y logo obligatorio.

## Estado: Fase 2 · Torneos y cuadro KO ✅

- Asistente de 3 pasos para crear un torneo:
  1. Nombre.
  2. Selección de jugadores: solo aparecen los activos.
  3. Resumen con jugadores, rondas y BYE.
- Estados del torneo:
  - **Preparación**: se puede editar o eliminar.
  - **Cuadro generado**: ya no admite cambios.
- **Sorteo aleatorio** en el backend, con una animación de tragaperras en el frontend.
- **BYE**: si el número de jugadores no es potencia de 2, los huecos libres se convierten en pases directos a la segunda ronda. Se reparten a lo largo del cuadro: con 6 jugadores hay 2 BYE, uno en cada mitad.
- **Cuadro en árbol**: una columna por ronda, unida con líneas. Las rondas futuras aparecen como "???" y los jugadores con BYE ya figuran en la segunda ronda.
- **Reglas que comprueba el backend**:
  - Mínimo 2 jugadores.
  - Solo jugadores activos.
  - Sin duplicados.
  - El cuadro no se puede generar dos veces.
  - No se puede sortear si algún jugador se ha desactivado después de inscribirse.

## Estado: Fase 3 · Combates, rondas y campeón ✅

- **Jugar un combate:** se pulsa sobre un combate pendiente del cuadro (o se selecciona con el teclado y se pulsa Intro) y empieza directamente una partida. Un resultado no se puede deshacer.
  - **Piedra, papel o tijera:** los dos jugadores eligen por turnos en la misma pantalla, sin que el otro mire, y luego se revelan las jugadas. Si hay empate se repite.
  - **Ganador a mano:** opción secundaria del mismo diálogo para elegir el ganador sin jugar.
  - El minijuego se resuelve en el frontend (`core/rps.ts`) y envía el ganador al mismo endpoint de siempre. El backend sigue validando que el ganador pertenece al combate.
- **Reglas que comprueba el backend:**
  - El ganador debe ser uno de los dos jugadores del combate.
  - Un combate resuelto o un BYE no admite resultado.
  - No se pueden registrar resultados en un torneo finalizado.
- **Avance automático de ronda:** cuando todos los combates de la ronda tienen ganador, el backend crea la siguiente. Respeta el orden del cuadro: los ganadores de los combates 2k y 2k+1 se enfrentan en el combate k.
- **Campeón:** al resolverse la final, el torneo pasa a **Finalizado**, guarda el campeón y la fecha, y se muestra la pantalla de campeón.
- **Estados del torneo:** Preparación → Cuadro generado → En curso → Finalizado.
- **Migración:** al arrancar, el backend añade a `tournaments` las columnas nuevas (`champion_id`, `finished_at`) si la tabla ya existía.

## Estado: Fase 4 · Informes ✅

- **Página de estadísticas** (los informes de esta fase; ruta `/estadisticas`): clasificación de participantes con combates, victorias, derrotas, porcentaje de victorias y torneos ganados.
- **Estadísticas de cada jugador:** al pulsar su tarjeta en la página de participantes.
- **Historial de combates de un torneo:** se consulta en la página de estadísticas, eligiendo el torneo, junto al cuadro en modo solo lectura (el mismo componente que en la página del torneo). También aparece en la página de cada torneo, donde se actualiza con cada resultado.
- **Los BYE no cuentan** como combate ni como victoria, y los participantes desactivados conservan sus estadísticas.
- Las estadísticas no se guardan: el backend las calcula a partir de los combates almacenados, así que no pueden quedar desincronizadas.
- **Mensajes de carga y error** en todas las pantallas, incluido el caso de tener el backend parado.

Pendiente: grabar el vídeo de la entrega final.

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Comprueba la API y la conexión con MariaDB |
| GET | `/api/participants?active=true\|false` | Lista participantes, con filtro opcional por estado |
| GET | `/api/participants/{id}` | Detalle de un participante |
| POST | `/api/participants` | Crea `{ "nick": "...", "logo": "🦊" }` |
| PUT | `/api/participants/{id}` | Edita el nick y el logo |
| PATCH | `/api/participants/{id}/active` | Activa o desactiva `{ "active": false }` |
| GET | `/api/tournaments` | Lista de torneos |
| GET | `/api/tournaments/{id}` | Torneo con sus jugadores y combates |
| POST | `/api/tournaments` | Crea `{ "name": "...", "participant_ids": [1, 2, 3] }` en preparación |
| PUT | `/api/tournaments/{id}` | Edita nombre y jugadores (solo en preparación) |
| DELETE | `/api/tournaments/{id}` | Elimina el torneo (solo en preparación) |
| POST | `/api/tournaments/{id}/bracket` | Sorteo aleatorio de la primera ronda |
| PUT | `/api/matches/{id}/winner` | Registra el ganador `{ "winner_id": 3 }` y avanza la ronda si está completa |
| GET | `/api/stats/participants` | Victorias y derrotas por participante, de mejor a peor |
| GET | `/api/participants/{id}/stats` | Estadísticas de un participante |
| GET | `/api/tournaments/{id}/history` | Combates jugados en un torneo, sin contar los BYE |

La documentación interactiva está en http://localhost:8000/docs.

## Puesta en marcha

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env      # rellenar DB_HOST, DB_PORT, DB_NAME, DB_USER y DB_PASSWORD
python -m uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm start                 # http://localhost:4200 (el proxy redirige /api al puerto 8000)
```

### Tests del backend

```bash
cd backend
python -m pytest
```

Los tests usan una base de datos SQLite temporal y no tocan los datos de MariaDB.
