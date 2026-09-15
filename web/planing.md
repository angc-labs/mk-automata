# Arquitectura Y Diseño Del Frontend (`web`)

Este documento establece la arquitectura, diseño de componentes, protocolos de estado y especificaciones de interfaz para el frontend interactivo de la librería de autómatas finitos ([`mk-automata-lib`](../common)).

La interfaz adopta un modelo inspirado en **Jupyter Notebook**, permitiendo al usuario crear celdas de experimentación donde ingresar expresiones regulares, visualizar sus autómatas equivalentes y ejecutar simulaciones paso a paso de cadenas de entrada, con persistencia automática en `localStorage`.

---

## 1. Principios De Diseño Y Stack Tecnológico

1. **Desacoplamiento Estricto De Grafos**:
   - Todo lo relacionado con `@xyflow/react` (React Flow) y `@dagrejs/dagre` se confina a un módulo especializado (`src/modules/automata`).
   - El resto de la interfaz solo interactúa con componentes de alto nivel (`<AutomataViewer />`, `<SimulationPlayer />`), sin acoplamiento a la API interna de React Flow.

2. **Stack Tecnológico**:
   - **Framework**: React 19 + TypeScript + Vite.
   - **Visualización De Grafos**: React Flow (`@xyflow/react`) + `@dagrejs/dagre` para layout automático jerárquico (`rankdir: 'LR'`).
   - **Estilos Y Componentes UI**: Tailwind CSS (con PostCSS) + Shadcn UI (Radix UI primitives).
   - **Iconografía**: Lucide React.
   - **Consumo Del Core**: Importación directa de `mk-automata-lib` como dependencia de monorepositorio (`workspace:*`).

---

## 2. Estructura Modular Del Proyecto

```text
web/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   │
│   ├── components/ui/                 # Componentes reutilizables de Shadcn UI
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── tabs.tsx
│   │   ├── badge.tsx
│   │   ├── slider.tsx
│   │   └── dialog.tsx
│   │
│   ├── modules/automata/              # Módulo especializado en React Flow
│   │   ├── components/
│   │   │   ├── automata-viewer.tsx    # Lienzo encapsulado de React Flow
│   │   │   └── simulation-player.tsx  # Controles multimedia (play, pause, step)
│   │   ├── nodes/
│   │   │   ├── state-node.tsx         # Nodo visual (simple, doble círculo, activo)
│   │   │   └── types.ts
│   │   ├── layout/
│   │   │   └── dagre-layout.ts        # Algoritmo de posicionamiento automático LR
│   │   ├── utils/
│   │   │   └── graph-converter.ts     # Transforma GraphJsonDto a Nodes y Edges de React Flow
│   │   └── index.ts                   # Exportación pública del módulo
│   │
│   ├── features/notebook/             # Lógica de experiencia Jupyter Notebook
│   │   ├── components/
│   │   │   ├── notebook-view.tsx      # Vista general del cuaderno de trabajo
│   │   │   ├── notebook-cell.tsx      # Celda de experimento individual
│   │   │   ├── empty-notebook.tsx     # Estado vacío inicial con botón de crear autómata
│   │   │   ├── cell-toolbar.tsx       # Acciones (duplicar, limpiar, eliminar)
│   │   │   └── batch-dialog.tsx       # Modal para carga de archivos masivos (.txt)
│   │   ├── hooks/
│   │   │   ├── use-cell-automata.ts   # Orquesta compilación y simulación de la celda
│   │   │   └── use-notebook-store.ts  # Persistencia y gestión de celdas en localStorage
│   │   └── types.ts                   # DTOs de celdas y cuadernos
│   │
│   └── lib/
│       └── utils.ts                   # Utilidades generales (cn / clsx / tailwind-merge)
```

---

## 3. Módulo Especializado De Autómatas (`modules/automata`)

Este módulo encapsula toda la complejidad gráfica de los autómatas finitos.

### 3.1 Nodo de Estado (`state-node.tsx`)
Renderiza un estado matemático del autómata con soporte para variantes declarativas:
- **Estado Normal**: Círculo centrado con borde nítido y tipografía monospace.
- **Estado Inicial**: Flecha indicadora de entrada apuntando al estado.
- **Estado De Aceptación**: Doble círculo concéntrico idéntico al convenio formal de autómatas.
- **Estado Activo En Simulación**: Anillo exterior brillante y pulso animado (`ring-4 ring-emerald-500 animate-pulse bg-emerald-50`) cuando el estado pertenece al subconjunto activo actual.

### 3.2 Posicionamiento Jerárquico (`dagre-layout.ts`)
React Flow requiere coordenadas `{ x, y }` explícitas. Este servicio toma los nodos y aristas generados a partir de `GraphJsonDto` y ejecuta el layout de Dagre de izquierda a derecha (`rankdir: 'LR'`), garantizando que el flujo del autómata sea legible y fluido.

### 3.3 Lienzo Autónomo (`automata-viewer.tsx`)
Componente que recibe las propiedades:
- `graph`: Datos estructurales `{ nodes, edges }` provenientes de `mk-automata-lib`.
- `activeStateIds`: Arreglo de IDs de los estados actualmente activos en la simulación.
- `interactive`: Booleano para permitir o bloquear paneo, zoom y arrastre de nodos.

---

## 4. Experiencia De Usuario Tipo Jupyter Notebook

### 4.1 Estado Inicial Vacío
Al iniciar la aplicación por primera vez, se presenta una interfaz despejada con:
- Encabezado minimalista: selector de cuaderno actual, botón para cargar archivo batch, y botón para crear nuevo cuaderno.
- Lienzo central vacío con ilustración amigable y botón destacado: **"Crear un autómata"**.

### 4.2 Anatomía De Una Celda (`notebook-cell.tsx`)
Cada celda representa un laboratorio interactivo para una expresión regular:
1. **Entrada De Expresión Regular ($r$)**: Campo de texto con validación en vivo de sintaxis.
2. **Selector De Autómata (Tabs Shadcn)**:
   - `AFN (Thompson)`
   - `AFD (Subconjuntos)`
   - `AFD Mínimo (Hopcroft)`
   - `AFD Directo (followpos)`
3. **Visor De Autómata**: Lienzo interactivo React Flow con controles de zoom y ajuste de vista (`fitView`).
4. **Entrada De Cadena De Prueba ($w$)**: Campo de texto para la cadena a verificar.
5. **Barra De Simulación (`simulation-player.tsx`)**:
   - Botón de reproducción automática (Play / Pausa).
   - Botón de retroceso de paso y avance de paso.
   - Botón de reinicio ("Repetir simulación").
   - Slider de velocidad de animación.
   - Veredicto visual: Insignia verde (`Aceptada`) o roja (`Rechazada`).
   - Traza explicativa: Texto explicativo del paso actual (ej. `Transición con 'b' hacia {S1, S3}`).
6. **Consistencia Cruzada**: Indicador de que las cuatro representaciones aceptan o rechazan idénticamente.

### 4.3 Persistencia En `localStorage` (`use-notebook-store.ts`)
- Estructura del cuaderno serializable en JSON conteniendo `id`, `title`, `updatedAt` y el arreglo de `cells`.
- Las celdas almacenan únicamente el estado fuente (`regex`, `inputString`, `activeTab`), evitando duplicar objetos computados que se regeneran instantáneamente mediante `AutomataEngine`.
- Sincronización transparente ante cada modificación.

---

## 5. Integración De Shadcn UI Y Tailwind CSS

### 5.1 Configuración De Tailwind y PostCSS
- `postcss.config.js` configurado con `tailwindcss` y `autoprefixer`.
- `tailwind.config.js` con soporte para temas, variables CSS HSL y animaciones suaves para la simulación.

### 5.2 Componentes Shadcn Utilizados
- `Button`: Botones primarios, secundarios y de iconos para controles de transporte.
- `Card`: Marco de cada celda de notebook con separación visual clara.
- `Input`: Campos de entrada de expresiones regulares y cadenas.
- `Tabs`: Selector ergonómico de variantes de autómatas.
- `Badge`: Etiquetas de estado de aceptación y resultados booleanos.
- `Slider`: Ajuste de velocidad de reproducción en milisegundos.
- `Dialog`: Ventana emergente para carga y procesamiento de archivos batch.

---

## 6. Hoja De Ruta De Implementación

1. **Fase 1: Configuración Del Entorno Frontend**
   - Inicializar proyecto Vite + React + TypeScript en `web/`.
   - Configurar Tailwind CSS, PostCSS y utilidades de Shadcn UI (`lib/utils.ts`).
   - Configurar workspace en monorepositorio con `pnpm-workspace.yaml`.
2. **Fase 2: Módulo Especializado De Autómatas**
   - Implementar `state-node.tsx` con soporte para círculos dobles y estados activos.
   - Implementar `dagre-layout.ts` y `graph-converter.ts`.
   - Implementar `automata-viewer.tsx` con React Flow.
3. **Fase 3: Controles De Simulación Interactiva**
   - Implementar `simulation-player.tsx` con timers y pasos hacia adelante/atrás.
4. **Fase 4: Modelo Y Celdas De Jupyter Notebook**
   - Implementar `empty-notebook.tsx` y `notebook-cell.tsx`.
   - Conectar con `AutomataEngine` de `mk-automata-lib`.
5. **Fase 5: Persistencia LocalStorage Y Carga Por Lotes**
   - Implementar `use-notebook-store.ts` para persistencia local.
   - Implementar diálogo de procesamiento batch para archivos `.txt`.
