# Norbert Makeup - Tienda de Maquillaje Online (Frontend Full-Stack)

Aplicación web frontend de comercio electrónico desarrollada para **Norbert Makeup**, construida con **React 19**, **Next.js (App Router)**, **TypeScript** y **Bootstrap 5**. Está integrada de extremo a extremo con la API REST desarrollada en **Spring Boot** desplegada en **Render** y persistencia en **PostgreSQL (Supabase)**, incorporando autenticación mediante **JWT**, control de acceso basado en roles (**RBAC**), gestión de estado global para el carrito de compras y una suite de **32 pruebas unitarias automatizadas** con **Jasmine**, **Karma** e **Istanbul**.

---

## Arquitectura e Integración Full-Stack

El sistema opera bajo una arquitectura desacoplada cliente-servidor:

* **Frontend (`TiendaFrontendP2`):** Next.js (App Router) + React 19 + TypeScript + Bootstrap 5.
* **Backend (`TiendaBackendP3`):** API REST en Java / Spring Boot desplegada en Render:
  * **URL Base API:** [https://tiendabackendp3.onrender.com](https://tiendabackendp3.onrender.com)
  * **Documentación Interactiva (Swagger UI):** [https://tiendabackendp3.onrender.com/swagger-ui/index.html](https://tiendabackendp3.onrender.com/swagger-ui/index.html)
  * **Repositorio Backend:** [viceramirezl-uc/TiendaBackendP3](https://github.com/viceramirezl-uc/TiendaBackendP3)
* **Base de Datos:** PostgreSQL alojada en **Supabase** (catálogo real, usuarios, roles, boletas y descuento automático de stock).

> **Nota sobre activación inicial (Cold Start en Render):** El servicio backend en Render entra en reposo tras un período de inactividad. Si es la primera petición después de un rato sin uso, la carga inicial puede tardar entre **40 y 60 segundos** mientras el servidor despierta. Puedes activarlo previamente visitando [https://tiendabackendp3.onrender.com/](https://tiendabackendp3.onrender.com/).

---

## Características Principales

* **Catálogo Conectado a Base de Datos:** Carga en tiempo real de productos y categorías desde Supabase, con filtros por categoría, búsqueda y control visual de stock (`Disponible` / `Agotado`).
* **Autenticación JWT y Persistencia de Sesión:** Inicio de sesión con generación de token JWT almacenado en el cliente, manteniendo la sesión activa al recargar la página (`F5`).
* **Control de Acceso por Roles (RBAC):**
  * **Administrador (`/admin`):** Acceso al Dashboard con KPIs reales y gestión CRUD completa de productos, categorías, usuarios y estado de boletas/órdenes.
  * **Vendedor (`/vendedor`):** Acceso en modo lectura a productos y órdenes con detalle de boletas (acceso restringido con respuesta `403` si intenta ingresar a `/admin`).
  * **Cliente (`/checkout` y `/mis-pedidos`):** Flujo completo de compra conectado al backend que genera comprobante/boleta oficial, descuenta automáticamente el stock en Supabase y permite consultar el historial de pedidos.
* **Carrito de Compras Global (`CartContext`):** Gestión reactiva mediante React Context API para agregar ítems, eliminar productos, vaciar el carrito y calcular subtotales y totales en pesos chilenos (`CLP`).
* **Diseño Responsivo:** Interfaz adaptable a dispositivos móviles, tablets y escritorio utilizando el sistema de grillas de **Bootstrap 5** combinado con estilos personalizados (`globals.css`).
* **Testing Unitario y Cobertura:** Suite de **32 pruebas unitarias** ejecutadas en `ChromeHeadless` con reportes de cobertura generados por **Istanbul**.

---

## Stack Tecnológico

| Categoría | Tecnologías Utilizadas |
| --- | --- |
| **Framework & Librería UI** | Next.js (App Router), React 19 |
| **Lenguaje** | TypeScript (`.ts`, `.tsx`) |
| **Estilos y Responsividad** | Bootstrap 5, CSS3 Custom Variables |
| **Integración & Seguridad** | Fetch API / REST, JWT (JSON Web Tokens), RBAC |
| **Backend & Base de Datos** | Spring Boot (Render), PostgreSQL (Supabase) |
| **Testing & QA** | Jasmine, Karma, Webpack (`ts-loader`), Chrome Headless |
| **Cobertura de Código** | Istanbul (`@jsdevtools/coverage-istanbul-loader`) |

---

## Estructura del Proyecto

```text
TiendaFrontendP2/
├── app/
│   ├── admin/               # Panel de administración (KPIs y CRUD - Rol ADMINISTRADOR)
│   ├── blog/                # Sección de blog y consejos de maquillaje
│   ├── categorias/          # Filtrado y vista de productos por categoría
│   ├── checkout/            # Flujo de pago, generación de boleta y descuento de stock
│   ├── components/          # Componentes reutilizables (Navbar, Cart, ProductCatalog, etc.)
│   ├── contacto/            # Formulario de contacto con validaciones reactivas
│   ├── context/             # Estado global (CartContext, autenticación y sesión)
│   ├── login/               # Inicio de sesión con JWT
│   ├── mis-pedidos/         # Historial de boletas y compras del usuario autenticado
│   ├── nosotros/            # Información institucional de la marca
│   ├── ofertas/             # Productos destacados y promociones
│   ├── producto/[id]/       # Vista detallada dinámica por producto
│   ├── registro/            # Registro de nuevos usuarios cliente
│   ├── services/            # Cliente HTTP centralizado y servicios REST (api.ts)
│   ├── types/               # Contratos y DTOs TypeScript de la API (api.ts)
│   ├── utils/               # Funciones auxiliares, mappers y validaciones
│   ├── vendedor/            # Panel de consulta de productos y órdenes (Rol VENDEDOR)
│   ├── globals.css          # Estilos personalizados y paleta de colores
│   ├── layout.tsx           # Layout raíz con proveedores globales y Navbar
│   └── page.tsx             # Página principal (Catálogo + Carrito)
├── spec/                    # Suite de 32 pruebas unitarias y Mocks
│   ├── eft-semantics.spec.tsx # Pruebas de HTML5 semántico, Footer, imágenes, video y stock crítico
│   └── mocks.ts             # Datos simulados para aislamiento de pruebas
├── karma.conf.js            # Configuración de Karma, Webpack e Istanbul
├── tsconfig.json            # Configuración principal de TypeScript
├── tsconfig.karma.json      # Configuración de compilación para testing
└── package.json             # Dependencias y scripts del proyecto
```

---

## Instalación, Configuración y Ejecución Local

No es necesario levantar Java ni PostgreSQL localmente: el frontend viene configurado por defecto para conectarse directamente a la API desplegada en **Render**.

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/MiguelVillarroelBravo/TiendaFrontendP2.git
   cd TiendaFrontendP2
   ```

2. **Actualizar a la última versión de `main`:**

   ```bash
   git pull origin main
   ```

3. **Instalar las dependencias:**

   ```bash
   npm install
   ```

4. **Variables de entorno (opcional):**
   Si deseas apuntar a una instancia local del backend en lugar de Render, crea un archivo `.env.local` en la raíz con:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080
   ```

   *(Si no se define, la aplicación utiliza por defecto [https://tiendabackendp3.onrender.com](https://tiendabackendp3.onrender.com)).*

5. **Iniciar el servidor de desarrollo:**

   ```bash
   npm run dev
   ```

6. **Abrir en el navegador:**
   Visita [http://localhost:3000](http://localhost:3000) para utilizar la tienda.

---

## Cuentas Demo Precargadas

Para validar los distintos niveles de acceso (RBAC) y flujos en el entorno conectado a Render/Supabase:

| Rol | Correo Electrónico | Contraseña | Permisos Principales |
| --- | --- | --- | --- |
| **Administrador** | `admin@norbert.cl` | `Admin123!` | Dashboard con KPIs, CRUD completo de catálogo, usuarios y gestión de boletas (`/admin`). |
| **Vendedor** | `vendedor@norbert.cl` | `Vendedor123!` | Vista de solo lectura de productos y detalle de órdenes (`/vendedor`). |
| **Cliente** | `cliente@norbert.cl` | `Cliente123!` | Navegación de catálogo, uso de carrito y compras reales en `/checkout`. |

---

## Ejecución de Pruebas Unitarias y Cobertura

El proyecto cuenta con **32 pruebas unitarias** configuradas con **Jasmine** y **Karma**, verificando renderizado de componentes, flujo de contexto, validaciones de formularios, roles, páginas informativas, cálculos del carrito y requisitos técnicos EFT (`spec/eft-semantics.spec.tsx`).

Para ejecutar la suite de pruebas en modo headless y generar el reporte de cobertura:

```bash
npm test
```

*(O directamente mediante `npx karma start`)*

Al finalizar la ejecución, el reporte interactivo HTML de cobertura generado por **Istanbul** queda disponible en:
`coverage/report-html/index.html`

---

## Scripts Disponibles

* `npm run dev` — Inicia el entorno de desarrollo en `http://localhost:3000`.
* `npm run build` — Compila la aplicación para producción.
* `npm run start` — Inicia el servidor de producción de Next.js.
* `npm test` — Ejecuta las 32 pruebas unitarias con Karma + Jasmine y genera el reporte de cobertura con Istanbul.
