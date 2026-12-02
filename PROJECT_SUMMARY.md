# Resumen del Proyecto — Cambridge B2 First (FCE) Part 4 Trainer

> **Estado actual:** La rama **`main`** es ahora la rama principal y activa del proyecto. Funciona de forma **100% client-side (estática)** y se despliega automáticamente en **GitHub Pages** sin necesidad de Docker, servidor Python ni túneles.

---

## 1. Ramas del Repositorio

| Rama | Último Commit | Propósito y Estado |
| :--- | :--- | :--- |
| **`main`** *(actual)* | `a7212cf` | **Rama activa en producción.** Contiene exclusivamente la aplicación web estática (Vue 3 + Vite + Tailwind CSS + dataset JSON embebido) y el workflow de GitHub Actions para GitHub Pages. Sin Docker ni backend. |
| **`docker-deployment`** | `73aba49` | **Rama de respaldo (archivo).** Conserva intacta toda la infraestructura anterior: backend en Python (FastAPI + SQLModel + SQLite WAL), `Dockerfile`, `docker-compose.yml` y configuración de túneles (Cloudflare Tunnel y Ngrok con dominio estático). |

### Cómo volver a la versión Docker si alguna vez se necesita
```bash
git checkout docker-deployment
```
*(Y para volver a la rama actual de producción: `git checkout main`)*

---

## 2. Resumen de Todo lo Trabajado

### A. Migración de Arquitectura (Full-Stack $\rightarrow$ 100% Client-Side)
Originalmente la plataforma corría en un contenedor Docker (`fce-trainer`) con un backend FastAPI y una base de datos SQLite (`fce.db`) expuesta mediante Cloudflare Tunnel / Ngrok. Para eliminar la dependencia de tener una PC/servidor encendido y evitar bloqueos de DNS en redes móviles, se migró la aplicación completa al navegador:

1. **Exportación de Datos (`820 ejercicios`):**
   - Se extrajeron los 820 ejercicios verificados de `backend/data/fce.db` hacia [frontend/src/data/exercises.json](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/frontend/src/data/exercises.json).
   - Incluye todos los libros/fuentes: `Libro que usamos en clase`, `ENG Exam Tests`, `Flo-Joe Collection`, `ESL Lounge Worksheets` y `Cambridge Official Handbook`.
2. **Motor de Corrección en JavaScript:**
   - Se portó la lógica de evaluación desde Python (`engine.py`) a [frontend/src/services/grader.js](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/frontend/src/services/grader.js):
     - Verificación estricta de palabra clave (`keyword`) sin modificar.
     - Validación de longitud (2 a 5 palabras).
     - Equivalencia automática de contracciones (ej. `didn't` $\equiv$ `did not`).
     - Puntaje oficial Cambridge Part 4 (`0` o `2` marks).
3. **Servicios Locales y Persistencia (`localStorage`):**
   - Se creó [frontend/src/services/exerciseService.js](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/frontend/src/services/exerciseService.js) para reemplazar todos los endpoints `/api/*`.
   - El historial de exámenes, nombre del estudiante (`storage.js`) y sugerencias locales se guardan directamente en el navegador (`localStorage`).
4. **Actualización de Vistas Vue 3:**
   - Se adaptaron `PracticeView.vue`, `ExamView.vue`, `HistoryView.vue` y `AdminView.vue` para consumir los servicios locales sin llamadas HTTP.
   - Se mantuvieron las mejoras previas de UI/UX:
     - Título de página `Cambridge B2 First Rewrite` en `frontend/index.html`.
     - Selector de fuente/libro en `ExamView.vue` (por defecto `All sources`).
     - Placeholder actualizado en `StudentNameModal.vue`.

### B. Configuración de Build y GitHub Pages
- Se configuró `base: './'` en [frontend/vite.config.js](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/frontend/vite.config.js) para que las rutas de assets funcionen correctamente tanto en subdirectorios (`*.github.io/first-preparation/`) como en dominio propio.
- Se creó el archivo de CI/CD [.github/workflows/deploy.yml](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/.github/workflows/deploy.yml), que ante cada `git push` a `main` instala dependencias, compila Vite (`npm run build`) y publica `frontend/dist` en GitHub Pages.
- Se agregó un [package.json](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/package.json) en la raíz para ejecutar `npm run dev`, `npm run build` y `npm run preview` directamente desde el directorio principal.
- Se actualizó [README.md](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/README.md) con la documentación de esta arquitectura.

### C. DNS, Dominio y Red
- **Error 1033 resuelto:** Se reemplazaron los registros `Tunnel` antiguos en Cloudflare por los **4 registros `A`** oficiales de GitHub Pages (`185.199.108.153` – `185.199.111.153`) y el `CNAME` de `www` apuntando a `thiagourbizu.github.io` en modo **DNS only** (nube gris).
- **URL oficial de GitHub Pages:** `https://thiagourbizu.github.io/first-preparation/`
- **Dominio personalizado:** `https://thiagourbizu.dpdns.org`

---

## 3. Aclaraciones Importantes

1. **Sobre archivos locales en tu carpeta de Windows:**
   - Aunque en la rama `main` de Git ya se eliminaron `backend/`, `Dockerfile` y `docker-compose.yml`, en tu disco local pueden seguir existiendo carpetas/archivos ignorados por Git (como `backend/venv/`, `backend/data/fce.db`, `.env` y `.env.docker.backup`). No afectan al repositorio ni al deploy en GitHub Pages, y sirven como respaldo local de tus tokens y base de datos.
2. **Sobre el dominio `thiagourbizu.dpdns.org` en celulares (Argentina):**
   - Los dominios gratuitos `.dpdns.org` pueden fallar con `DNS_PROBE_FINISHED_NXDOMAIN` en operadoras móviles argentinas (Personal, Claro, Movistar) si el teléfono no usa DNS 1.1.1.1 / 8.8.8.8.
   - Si algún alumno tiene ese problema, puede usar directamente la URL oficial de GitHub Pages (`https://thiagourbizu.github.io/first-preparation/`), que resuelve en el 100% de las redes sin ninguna app adicional.
3. **Almacenamiento de historial y panel Admin:**
   - Al no haber servidor central, el historial de exámenes (`HistoryView`) y las ediciones temporales del panel Admin viven en el navegador de cada usuario (`localStorage` / memoria). Para agregar o modificar ejercicios de forma permanente para todos los alumnos, se edita [frontend/src/data/exercises.json](file:///d:/Users/Thiago/Desktop/first-preparation/first-preparation/frontend/src/data/exercises.json) y se hace `git push` a `main`.

---

## 4. Comandos Útiles (Desarrollo Local)

Desde la carpeta raíz (`first-preparation`):

```bash
# Instalar dependencias (solo la primera vez)
npm --prefix frontend install

# Levantar servidor local de desarrollo (http://localhost:3000)
npm run dev

# Compilar versión de producción en frontend/dist/
npm run build
```
