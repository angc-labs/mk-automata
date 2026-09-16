<div align="center">

# Frontend de MK Automata (`web`)

Aplicación web interactiva inspirada en cuadernos de trabajo tipo Jupyter Notebook para el diseño, simulación y visualización de autómatas finitos (AFN y AFD).

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React Flow](https://img.shields.io/badge/@xyflow/react-12.4-FF0072?style=for-the-badge&logo=reactflow&logoColor=white)](https://reactflow.dev/)
[![TanStack Router](https://img.shields.io/badge/TanStack_Router-1.170-FF4154?style=for-the-badge)](https://tanstack.com/router)
[![Zustand](https://img.shields.io/badge/Zustand-5.0-443E38?style=for-the-badge)](https://github.com/pmndrs/zustand)

</div>

---

## Tabla de contenido

- [Stack tecnológico del frontend](#stack-tecnológico-del-frontend)
- [Cómo consume la capa web el módulo `common`](#cómo-consume-la-capa-web-el-módulo-common)
- [Cómo se dibujan los diagramas con React Flow](#cómo-se-dibujan-los-diagramas-con-react-flow)
  - [1. Transformación de datos (`graph-converter.ts`)](#1-transformación-de-datos-graph-converterts)
  - [2. Disposición espacial automática con Dagre (`dagre-layout.ts`)](#2-disposición-espacial-automática-con-dagre-dagre-layoutts)
  - [3. Componente de estado personalizado (`state-node.tsx`)](#3-componente-de-estado-personalizado-state-nodetsx)
  - [4. Visualizador y reproductor de simulación](#4-visualizador-y-reproductor-de-simulación)
- [Arquitectura de la interfaz tipo Notebook](#arquitectura-de-la-interfaz-tipo-notebook)
- [Instalación y ejecución](#instalación-y-ejecución)
  - [Opción 1: Script de inicio rápido (`start-dev`)](#opción-1-script-de-inicio-rápido-start-dev)
  - [Opción 2: Con Docker Compose (`docker compose up`)](#opción-2-con-docker-compose-docker-compose-up)
  - [Opción 3: Ejecución manual con pnpm](#opción-3-ejecución-manual-con-pnpm)

---

## Stack tecnológico del frontend

| Tecnología | Rol en el sistema | Justificación técnica |
|---|---|---|
| **React 19** | Capa de componentes | Renderizado declarativo de celdas, reactividad optimizada y soporte moderno de hooks. |
| **Vite 6** | Bundler y servidor de desarrollo | Compilación ultrarrápida mediante ES Modules nativos y optimización de assets de producción. |
| **TypeScript 5** | Tipado estático | Contrato de tipos riguroso e integración directa con las interfaces y DTOs de `common`. |
| **Tailwind CSS 3** | Sistema de diseño | Estética terminal oscura (*cyberpunk / monospace*), layout responsivo y diseño atómico. |
| **@xyflow/react (React Flow 12)** | Motor visual de grafos | Canvas interactivo con soporte de zoom, paneo, nodos personalizados y aristas dinámicas. |
| **@dagrejs/dagre** | Motor de disposición espacial | Algoritmo jerárquico de grafos dirigidos para el cálculo automático de coordenadas $(x, y)$. |
| **@tanstack/react-router** | Enrutador de la aplicación | Enrutamiento tipado entre la vista general de cuadernos (`/`) y cada cuaderno individual (`/automata/$notebookId`). |
| **Zustand 5** | Gestor de estado y persistencia | Manejo del estado global de cuadernos y sincronización automática con `localStorage`. |
| **Lucide React** | Iconografía | Iconos SVG monocromáticos de alta resolución y peso mínimo. |

---

## Cómo consume la capa web el módulo `common`

El frontend se conecta a la librería algorítmica `common` (`mk-automata-lib`) a través de dependencias de workspace de pnpm (`"mk-automata-lib": "workspace:*"`).

El consumo es completamente **síncrono, puro y desacoplado**, utilizando la fachada principal `AutomataEngine` y el procesador de archivos `BatchProcessor`:

```typescript
import { AutomataEngine, BatchProcessor, type AutomataBundle } from 'mk-automata-lib';

// 1. Compilación completa de la expresión regular en una celda
const bundle: AutomataBundle = AutomataEngine.compile(cell.regex);
// bundle contiene:
// - bundle.nfa: AFN de Thompson
// - bundle.dfaSubset: AFD por Subconjuntos
// - bundle.dfaMinimized: AFD Mínimo de Hopcroft
// - bundle.dfaDirect: AFD Directo mediante followpos
// - bundle.jsonGraph: Grafos JSON para React Flow
// - bundle.postfix: Expresión regular en notación postfix

// 2. Simulación de una cadena de prueba sobre el autómata seleccionado
const simulation = AutomataEngine.simulate(bundle.dfaMinimized, cell.inputString);
// simulation entrega:
// - simulation.accepted (boolean)
// - simulation.executionSteps (trazas paso a paso con estados activos)
// - simulation.finalStates (estados alcanzados al consumir la cadena)

// 3. Validación comparativa entre las 4 representaciones
const comparison = AutomataEngine.compare(cell.regex, cell.inputString);
// comparison entrega:
// - comparison.allAcceptedMatch (valida si todos coinciden en el veredicto)
// - veredicto individual para colorear las pestañas en verde o rojo

// 4. Procesamiento de archivos de texto por lotes
const batchReport = BatchProcessor.processText(fileTextContent);
```

---

## Cómo se dibujan los diagramas con React Flow

La visualización de grafos de autómatas se encapsula dentro del módulo `web/src/modules/automata`, compuesto por cuatro capas especializadas:

### 1. Transformación de datos (`graph-converter.ts`)

Recibe el objeto `GraphJsonDto` generado por el compilador de `common` y lo convierte a la estructura requerida por React Flow (`Node[]` y `Edge[]`):

- **Agrupamiento de transiciones**: Si existen múltiples transiciones entre dos mismos estados (por ejemplo, con `'a'` y `'b'`), se agrupan en una única arista con la etiqueta combinada `"a, b"`.
- **Detección de bucles sobre sí mismo (*self-loops*)**: Cuando `source === target`, la arista se configura con tipo `smoothstep` conectando los puertos `top-source` y `right-target`.
- **Detección de transiciones hacia atrás (*backward edges*)**: Cuando el estado destino se encuentra a la izquierda del origen ($x_{\text{origen}} > x_{\text{destino}}$), la arista se enruta por la parte inferior (`bottom-source` $\to$ `bottom-target`) con tipo `smoothstep` para evitar que la línea atraviese los nodos intermedios.
- **Transiciones regulares hacia adelante**: Se dibujan como curvas suaves `bezier` conectando de izquierda a derecha (`right-source` $\to$ `left-target`).

### 2. Disposición espacial automática con Dagre (`dagre-layout.ts`)

Para que el autómata se dibuje de forma clara y ordenada sin que los estados queden encimados, se utiliza la librería Dagre:

```typescript
const g = new dagre.graphlib.Graph();
g.setGraph({
  rankdir: 'LR',     // Disposición horizontal de izquierda a derecha
  nodesep: 45,      // Separación vertical entre nodos
  ranksep: 75,      // Separación horizontal entre niveles
  marginx: 30,
  marginy: 30,
});
```

Dagre calcula las coordenadas $(x, y)$ óptimas de cada estado considerando la direccionalidad de las transiciones.

### 3. Componente de estado personalizado (`state-node.tsx`)

Cada estado del autómata se renderiza mediante un componente React personalizado registrado en React Flow:

- **Dimensiones y forma**: Círculo de $50 \times 50\text{ px}$ con borde sutil y tipografía monospace.
- **Estado inicial**: Si `isInitial: true`, renderiza a la izquierda una flecha indicadora verde (`▶`) que señala el ingreso al estado inicial.
- **Estado de aceptación**: Si `isAccepting: true`, dibuja un **doble círculo concéntrico** (anillo exterior de $50\text{ px}$ e interior de $38\text{ px}$), correspondiente a la notación formal de la teoría de autómatas.
- **Estado activo en simulación**: Si `isActive: true`, el nodo adquiere un borde dorado brillante, fondo ámbar y un anillo de resplandor pulsante (`ring-4 ring-amber-500/40 animate-pulse`).
- **Múltiples puertos de conexión (*Handles*)**: Cuenta con handles invisibles en las 4 caras (`left`, `right`, `top`, `bottom`) para permitir el enrutamiento limpio de aristas hacia adelante, bucles y retrocesos.

### 4. Visualizador y reproductor de simulación

- **`<AutomataViewer />`**: Monta el canvas de `<ReactFlow>` con fondo punteado (`BackgroundDots`), controles de zoom/paneo integrados y centrado automático con `fitView({ padding: 0.25 })`.
- **Resaltado dinámico de transiciones**: Al reproducir la simulación paso a paso, la arista por la que transita el autómata en el paso actual se ilumina en color ámbar (`#f59e0b`), aumenta su grosor y activa una animación de flujo continuo (`strokeDasharray: '6,4'`).
- **`<SimulationPlayer />`**: Barra de controles que permite avanzar paso a paso, retroceder, reiniciar o reproducir automáticamente la simulación a velocidad ajustable (0.5x a 2x).

---

## Arquitectura de la interfaz tipo Notebook

La aplicación está diseñada bajo el paradigma de celdas independientes:

1. **Gestión de celdas**: Cada celda almacena de forma aislada su expresión regular, cadena de prueba y la pestaña del autómata que se desea observar.
2. **Pestañas coloreadas por veredicto**:
   - **Verde esmeralda**: La cadena fue aceptada por el autómata correspondiente.
   - **Rojo coral**: La cadena fue rechazada.
   - **Contador de consenso**: Despliega en tipografía monospace la proporción de autómatas que aceptan la cadena (ej. `4/4`).
3. **Procesador de archivos por lotes**: Modal accesible desde la cabecera que permite cargar o pegar un archivo de texto con múltiples expresiones regulares para importarlas masivamente como celdas.

---

## Instalación y ejecución

### Opción 1: Script de inicio rápido (`start-dev`)

Desde la raíz del proyecto, ejecute el script automatizado que detecta su entorno y levanta la aplicación:

- **Linux / macOS**:
  ```bash
  chmod +x scripts/start-dev.sh
  ./scripts/start-dev.sh
  ```
- **Windows (PowerShell)**:
  ```powershell
  .\scripts\start-dev.ps1
  ```

### Opción 2: Con Docker Compose (`docker compose up`)

Para ejecutar la aplicación empaquetada en un contenedor Nginx optimizado:

```bash
docker compose up --build
```

Acceda desde su navegador a `http://localhost:5173` o `http://localhost:80`.

### Opción 3: Ejecución manual con pnpm

```bash
# Instalar dependencias del monorepo
pnpm install

# Compilar el core primero
pnpm --filter mk-automata-lib build

# Iniciar el frontend en desarrollo
pnpm --filter mk-automata-web dev

# Compilar para producción
pnpm --filter mk-automata-web build
```
