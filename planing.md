# Arquitectura y Diseño del Core de Autómatas Finitos (`automata-custom-lib`)

Este documento establece la arquitectura, protocolos de comunicación, estructuras de datos (DTOs) y especificaciones algorítmicas para el desarrollo de la librería agnóstica de autómatas finitos, cumpliendo con los requerimientos de la cátedra de **Teoría de la Computación (CC2019)** de la Universidad del Valle de Guatemala (Proyecto #1) y con soporte extensible para:
1. **Frontend Web / Visualizador Interactivo** (Cytoscape.js, Graphviz/SVG, React/Vue/Svelte).
2. **Herramientas para Servidor MCP (Model Context Protocol)** y consumo por Agentes de Inteligencia Artificial.
3. **Procesamiento por Lotes (Batch CLI / Files)** para evaluación masiva de expresiones regulares y cadenas.

---

## 1. Filosofía y Principios de Diseño

1. **Agnosticismo Total de Entorno (Universal JS / TS)**:
   - Cero dependencias de DOM (`document`, `window`).
   - Cero dependencias exclusivas de Node.js en los módulos de cálculo puro (sin `fs` o `path` en el núcleo computacional).
   - Compatible nativamente con Node.js, Deno, Bun y Browsers.

2. **Funciones Puras e Inmutabilidad**:
   - Toda transformación toma una entrada y produce un nuevo objeto/DTO sin mutar el original (`regex -> postfix -> NFA -> DFA -> MinDFA`).
   - Facilita pruebas unitarias reproducibles y prevención de efectos secundarios.

3. **Separación Estricta: Computación vs. Presentación**:
   - El core computa autómatas, tablas de transición y trazas de simulación.
   - El módulo de visualización genera descripciones de grafo agnósticas (cadenas DOT Graphviz, diagramas Mermaid, o esquemas JSON de nodos y aristas para Cytoscape/D3). La renderización gráfica real es delegada al consumidor (Frontend, CLI o visor externo).

4. **Trazabilidad y Capacidad Pedagógica**:
   - Además del resultado booleano (`acepta` / `no acepta`), las funciones de simulación y construcción retornan trazas detalladas paso a paso (`SimulationTrace`, mapas de subconjuntos, tablas de followpos). Esto es crítico para la visualización interactiva y para agentes MCP que deban explicar el razonamiento.

5. **Interoperabilidad Serializable (DTO-First)**:
   - Todas las estructuras de datos que representan estados, autómatas y resultados son DTOs serializables en JSON estándar sin referencias circulares ni métodos acoplados.

---

## 2. Diagrama General de Arquitectura

```mermaid
graph TD
    subgraph "Entrada / API"
        InRegex["Expresión Regular (Infix)"]
        InChain["Cadena de Entrada w"]
        BatchFile["Archivo de RegEx (.txt)"]
    end

    subgraph "Capa de Parser (src/parser)"
        Tokenizer["Tokenizer / Escapado"]
        ExplicitConcat["Preprocesador de Concatenación Implícita"]
        ShuntingYard["Shunting Yard (Infix -> Postfix)"]
        ASTBuilder["Constructor de Árbol Sintáctico (AST)"]
    end

    subgraph "Capa de Autómatas (src/automata)"
        ThompsonEngine["Construcción de Thompson (AFN)"]
        SubsetEngine["Construcción de Subconjuntos (AFN -> AFD)"]
        HopcroftEngine["Minimización de Hopcroft (AFD -> AFD Min)"]
        DirectEngine["Construcción Directa de AFD (followpos / AST)"]
    end

    subgraph "Capa de Simulación (src/simulation)"
        NFASimulator["Simulador de AFN (ε-closure + move)"]
        DFASimulator["Simulador de AFD (δ directa)"]
    end

    subgraph "Capa de Visualización y DTOs (src/export)"
        DotExporter["Generador Graphviz DOT"]
        MermaidExporter["Generador Mermaid"]
        JsonGraphExporter["Generador Graph JSON (Cytoscape/D3)"]
        TableExporter["Generador de Tabla de Transiciones"]
    end

    subgraph "Consumidores Externos"
        MCP["MCP Server Tools (Agente AI)"]
        UI["Frontend Web (Visualizador)"]
        CLI["CLI Batch Runner"]
    end

    InRegex --> Tokenizer --> ExplicitConcat --> ShuntingYard
    ShuntingYard --> ThompsonEngine
    ShuntingYard --> ASTBuilder --> DirectEngine
    ThompsonEngine --> SubsetEngine --> HopcroftEngine
    
    ThompsonEngine --> NFASimulator
    SubsetEngine --> DFASimulator
    HopcroftEngine --> DFASimulator
    DirectEngine --> DFASimulator
    InChain --> NFASimulator
    InChain --> DFASimulator

    ThompsonEngine & SubsetEngine & HopcroftEngine & DirectEngine --> DotExporter & MermaidExporter & JsonGraphExporter & TableExporter
    
    DotExporter & MermaidExporter & JsonGraphExporter & NFASimulator & DFASimulator --> MCP & UI & CLI
    BatchFile --> CLI
```

---

## 3. Estructura Modular de Carpetas

```text
automata-custom-lib/
├── src/
│   ├── core/                        # Tipos fundamentales y DTOs
│   │   ├── types.ts                 # Interfaces de Autómatas, Estados y Símbolos
│   │   ├── dtos.ts                  # DTOs de NFA, DFA, Simulación y Trazas
│   │   └── constants.ts             # Constantes (EPSILON por defecto, operadores)
│   │
│   ├── parser/                      # Procesamiento de expresiones regulares
│   │   ├── alphabet.ts              # Extracción y validación del alfabeto Σ
│   │   ├── explicit-concat.ts       # Inserción de operador de concatenación explícito
│   │   ├── shunting-yard.ts         # Algoritmo Shunting-Yard (Infix a Postfix)
│   │   ├── syntax-tree.ts           # Árbol sintáctico para construcción directa
│   │   └── regex-validator.ts       # Validación de balanceo de paréntesis y sintaxis
│   │
│   ├── automata/                    # Algoritmos de construcción de autómatas
│   │   ├── nfa/
│   │   │   └── thompson.ts          # Construcción de Thompson (AFN)
│   │   ├── dfa/
│   │   │   ├── subset-construction.ts # Algoritmo de Subconjuntos (AFN -> AFD)
│   │   │   ├── hopcroft.ts          # Minimización de Hopcroft (AFD -> AFD Min)
│   │   │   ├── table-filling.ts     # Algoritmo alternativo / matriz triangular (tablita)
│   │   │   └── direct-dfa.ts        # Construcción directa de AFD (nullable, firstpos, etc.)
│   │   └── operations/
│   │       ├── epsilon-closure.ts   # Operaciones ε-closure(s) y ε-closure(T)
│   │       └── move.ts              # Función de transición move(T, a)
│   │
│   ├── simulation/                  # Motores de simulación y evaluación de cadenas
│   │   ├── nfa-simulator.ts         # Simulación de AFN con traza de subconjuntos
│   │   ├── dfa-simulator.ts         # Simulación de AFD determinista
│   │   └── comparative-runner.ts    # Ejecuta w sobre todos los autómatas y compara
│   │
│   ├── visualization/               # Exportadores a formatos de diagramación
│   │   ├── dot-generator.ts         # Generador de código Graphviz (.dot)
│   │   ├── mermaid-generator.ts     # Generador de diagramas Mermaid
│   │   ├── json-graph-generator.ts  # Exportador a Cytoscape.js / D3 nodes & edges
│   │   └── table-generator.ts       # Tablas de transición en Markdown y ASCII
│   │
│   ├── batch/                       # Procesamiento de archivos multi-regex
│   │   └── batch-processor.ts       # Lectura de streams/arrays línea por línea
│   │
│   └── facade/                      # Punto de entrada unificado y ergonómico
│       ├── automata-engine.ts       # Fachada principal con pipeline completo
│       └── index.ts                 # Exportaciones públicas de la librería
│
├── test/                            # Suite de pruebas automatizadas
│   ├── parser.test.ts
│   ├── thompson.test.ts
│   ├── subset.test.ts
│   ├── hopcroft.test.ts
│   ├── direct-dfa.test.ts
│   ├── simulation.test.ts
│   └── batch.test.ts
│
├── package.json
├── tsconfig.json
├── README.md
└── planing.md                       # Este documento
```

---

## 4. Definición Formal de Objetos y DTOs

De acuerdo con el documento de requisitos (`Proyecto 1 20261.pdf`) y la base teórica (`theory.pdf`), un autómata finito formal se modela como una 5-tupla:
$$M = (Q, \Sigma, \delta, q_0, F)$$
donde:
- $Q$: Conjunto finito de estados.
- $\Sigma$: Alfabeto formal (conjunto finito de símbolos de entrada).
- $\delta$: Función de transición ($Q \times (\Sigma \cup \{\varepsilon\}) \to \mathcal{P}(Q)$ para AFN; $Q \times \Sigma \to Q$ para AFD).
- $q_0 \in Q$: Estado inicial.
- $F \subseteq Q$: Conjunto de estados de aceptación o finales.

A continuación se detallan las interfaces TypeScript que representan fielmente este modelo formal en formato serializable.

### 4.1 Tipos Primitivos y Constantes

```typescript
/** Identificador único de un estado en el autómata (ej: "0", "1", "q0", "A") */
export type StateId = string;

/** Símbolo de entrada del alfabeto o símbolo especial */
export type SymbolChar = string;

/** Símbolo formal definido para representar la transición vacía (ε) */
export const DEFAULT_EPSILON = 'ε';

/** Símbolo utilizado para el operador de concatenación explícito en postfix */
export const CONCAT_OPERATOR = '.';
```

### 4.2 DTO de Transición y Autómata Finito No Determinista (AFN / NFA)

El AFN permite transiciones vacías ($\varepsilon$) y múltiples destinos para un mismo símbolo.

```typescript
/** Representación de una transición individual */
export interface TransitionDto {
  readonly from: StateId;
  readonly symbol: SymbolChar; // Incluye EPSILON si es vacía
  readonly to: StateId;
}

/** Representación de un estado individual con metadatos */
export interface StateMetadataDto {
  readonly id: StateId;
  readonly label?: string;
  readonly isInitial: boolean;
  readonly isAccepting: boolean;
}

/** Objeto DTO formal que codifica un AFN (Thompson) */
export interface NfaDto {
  readonly type: 'NFA';
  readonly states: StateId[];
  readonly alphabet: SymbolChar[];      // Σ excluyendo ε
  readonly transitions: TransitionDto[];
  readonly initialState: StateId;
  readonly acceptStates: StateId[];
  readonly epsilonSymbol: string;      // Símbolo considerado ε (ej: "ε")
}
```

### 4.3 DTO de Autómata Finito Determinista (AFD / DFA)

El AFD tiene una función de transición determinista $\delta(q, a)$, sin transiciones $\varepsilon$. Además, preserva la correspondencia de qué subconjuntos de estados del AFN dieron origen a cada estado del AFD (vital para explicación teórica y depuración).

```typescript
/** Mapa de transiciones deterministas: estado_origen -> { símbolo -> estado_destino } */
export type DfaTransitionTable = Record<StateId, Record<SymbolChar, StateId>>;

/** Mapeo de correspondencia de subconjuntos: ID de estado AFD -> Lista de IDs de estados AFN */
export type SubsetStateMap = Record<StateId, StateId[]>;

/** Objeto DTO formal que codifica un AFD (Subconjuntos, Hopcroft o Construcción Directa) */
export interface DfaDto {
  readonly type: 'DFA';
  readonly states: StateId[];
  readonly alphabet: SymbolChar[];
  readonly transitionTable: DfaTransitionTable;
  readonly transitions: TransitionDto[]; // Formato plano alternativo para grafos
  readonly initialState: StateId;
  readonly acceptStates: StateId[];
  
  /** Metadatos opcionales de construcción y procedencia */
  readonly originSubsets?: SubsetStateMap;   // Presente si proviene de Construcción de Subconjuntos
  readonly directPositions?: Record<StateId, number[]>; // Presente si proviene de Construcción Directa
  readonly isMinimized?: boolean;           // Indica si ya fue procesado por Hopcroft
}
```

### 4.4 DTOs de Simulación y Trazas Paso a Paso

Para responder si una cadena $w$ pertenece al lenguaje y visualizar el recorrido:

```typescript
/** Paso individual en la simulación de un autómata */
export interface SimulationStepDto {
  readonly stepIndex: number;
  readonly currentStates: StateId[];   // Para AFN es un conjunto S; para AFD tiene 1 solo elemento
  readonly consumedSymbol: SymbolChar | null; // Símbolo leído en este paso (o null al inicio)
  readonly remainingInput: string;     // Cadena restante por procesar
  readonly nextStates: StateId[];      // Estados tras aplicar move y ε-closure
  readonly explanation?: string;       // Descripción textual amigable para agentes/UI
}

/** Resultado integral de la simulación de una cadena */
export interface SimulationResultDto {
  readonly automatonType: 'NFA' | 'DFA';
  readonly inputString: string;
  readonly accepted: boolean;
  readonly executionSteps: SimulationStepDto[];
  readonly finalStates: StateId[];
  readonly executionTimeMs: number;
}
```

### 4.5 DTOs para Construcción Directa (Árbol Sintáctico y Posiciones)

Requerido para la recuperación y puntos extra con el método de *nullable*, *firstpos*, *lastpos* y *followpos*:

```typescript
export interface SyntaxTreeNodeDto {
  readonly id: number;
  readonly value: string;             // Símbolo del alfabeto, operador ('.', '|', '*') o '#'
  readonly position?: number;         // Número de hoja (1..n), solo para hojas operando
  readonly nullable: boolean;
  readonly firstpos: number[];
  readonly lastpos: number[];
  readonly leftChildId?: number;
  readonly rightChildId?: number;
}

export interface DirectDfaAnalysisDto {
  readonly syntaxTree: SyntaxTreeNodeDto[];
  readonly followposTable: Record<number, { symbol: string; followpos: number[] }>;
  readonly endMarkerPosition: number; // Posición asignada a '#'
}
```

### 4.6 DTO de Comparación y Resultados de Lote (Batch Processing)

El proyecto requiere probar la cadena $w$ sobre cada autómata generado (AFN Thompson, AFD Subconjuntos, AFD Minimizado, y opcionalmente AFD Directo) y procesar un archivo con expresiones por línea.

```typescript
/** Comparativa de la simulación de una cadena sobre todas las variantes de autómatas */
export interface AutomataComparisonDto {
  readonly regex: string;
  readonly postfixRegex: string;
  readonly inputString: string;
  readonly nfaSimulation: SimulationResultDto;
  readonly dfaSubsetSimulation: SimulationResultDto;
  readonly dfaMinimizedSimulation: SimulationResultDto;
  readonly dfaDirectSimulation?: SimulationResultDto;
  readonly allAcceptedMatch: boolean; // Verifica consistencia (todos deben dar el mismo resultado booleano)
}

/** Resultado de procesamiento de una línea de un archivo batch */
export interface BatchLineResultDto {
  readonly lineNumber: number;
  readonly rawLine: string;
  readonly regex: string;
  readonly isValidRegex: boolean;
  readonly errorMessage?: string;
  readonly postfix?: string;
  readonly nfa?: NfaDto;
  readonly dfaSubset?: DfaDto;
  readonly dfaMinimized?: DfaDto;
  readonly dfaDirect?: DfaDto;
  readonly visualOutputs?: {
    readonly dotNfa: string;
    readonly dotDfa: string;
    readonly dotMinDfa: string;
    readonly mermaidNfa: string;
    readonly mermaidDfa: string;
  };
}
```

---

## 5. Especificación Algorítmica (Basada en `theory.pdf`)

### 5.1 Preprocesamiento de Expresión Regular y Shunting-Yard

1. **Definición de $\varepsilon$**:
   - Por defecto: `'ε'`.
   - Alternativas aceptadas en entrada: `'E'`, `''` (cadena vacía explícita en unión como `a|`).
2. **Inserción de Concatenación Explícita (`.`)**:
   - Se debe insertar el operador explícito `.` en las posiciones de yuxtaposición donde ocurre concatenación implícita:
     - `símbolo` seguido de `símbolo` (ej. `ab` $\to$ `a.b`).
     - `símbolo` seguido de `'('` (ej. `a(b)` $\to$ `a.(b)`).
     - `')'` seguido de `símbolo` (ej. `(a)b` $\to$ `(a).b`).
     - `')'` seguido de `'('` (ej. `(a)(b)` $\to$ `(a).(b)`).
     - Operador unario postfix (`*`, `+`, `?`) seguido de `símbolo` o `'('` (ej. `a*b` $\to$ `a*.b`).
3. **Jerarquía y Asociatividad de Operadores**:
   - `*`, `+`, `?` (Cerradura Kleene, positiva, opcional): Precedencia 3, Asociatividad Derecha a Izquierda (unarios postfix).
   - `.` (Concatenación): Precedencia 2, Asociatividad Izquierda a Derecha.
   - `|` (Unión / Alternancia): Precedencia 1, Asociatividad Izquierda a Derecha.
   - `(` y `)`: Agrupamiento con prioridad máxima en la pila de operadores.

### 5.2 Construcción de Thompson (AFN)

Se implementa mediante una pila de fragmentos de AFN evaluando la expresión en notación postfix:
- **Base (símbolo $a \in \Sigma$ o $\varepsilon$)**:
  - Crea estado inicial $s_i$ y final $s_f$. Transición $s_i \xrightarrow{a} s_f$.
- **Unión ($s | t$)**:
  - Nuevo inicio $s_0$ y nuevo fin $s_3$.
  - Transiciones $\varepsilon$: $s_0 \to s_1$, $s_0 \to s_2$, $f_1 \to s_3$, $f_2 \to s_3$.
- **Concatenación ($s \cdot t$)**:
  - El estado final de $s$ se fusiona con el estado inicial de $t$ (manteniendo un autómata compacto sin $\varepsilon$ innecesarios, tal como indica la teoría).
- **Cerradura Kleene ($s^*$)**:
  - Nuevo inicio $s_0$ y nuevo fin $s_f$.
  - Transiciones $\varepsilon$: $s_0 \to s_f$ (salto directo de 0 repeticiones), $s_0 \to s_{init}$, $s_{final} \to s_{init}$ (bucle de repetición), $s_{final} \to s_f$.

### 5.3 Simulación de AFN ($\varepsilon\text{-closure}$ y $\text{move}$)

- **$\varepsilon\text{-closure}(T)$**:
  ```text
  Meter todos los estados de T a una pila
  Inicializar resultado con T
  Mientras la pila no esté vacía:
      t = pila.pop()
      Para cada estado u alcanzable desde t por medio de ε:
          Si u ∉ resultado:
              resultado.add(u)
              pila.push(u)
  Retornar resultado
  ```
- **$\text{move}(T, a)$**:
  - Retorna $\{ u \mid \exists t \in T \text{ tal que } t \xrightarrow{a} u \}$.
- **Ciclo de Simulación**:
  ```text
  S = ε-closure({s0})
  Para cada caracter c en w:
      S = ε-closure(move(S, c))
  Retornar (S ∩ F ≠ ∅) ? "Aceptada" : "Rechazada"
  ```

### 5.4 Conversión de AFN a AFD (Construcción de Subconjuntos)

```text
Dstates = [ ε-closure({s0}) ] // Dstates no marcados
Mientras exista un estado T no marcado en Dstates:
    Marcar T
    Para cada símbolo a en el alfabeto Σ:
        U = ε-closure(move(T, a))
        Si U no está vacío:
            Si U ∉ Dstates:
                Agregar U a Dstates (sin marcar)
            Dtran[T, a] = U
```
- **Estados de aceptación del AFD**: Todo estado $T \in Dstates$ tal que $T \cap F_{AFN} \neq \emptyset$.

### 5.5 Minimización de AFD (Algoritmo de Hopcroft)

1. **Partición Inicial**:
   - $P = \{ F, Q \setminus F \}$ (separar estados de aceptación de los de no-aceptación). Si alguno es vacío, se omite.
2. **Refinamiento de Particiones**:
   - Para cada grupo $G \in P$:
     - Para cada símbolo $a \in \Sigma$:
       - Evaluar hacia qué grupo de $P$ transiciona cada estado $q \in G$ con el símbolo $a$.
       - Si los estados de $G$ transicionan a diferentes grupos destino, dividir $G$ en subgrupos que compartan el mismo grupo destino.
       - Si ocurre una división, actualizar $P$ y reiniciar la verificación hasta alcanzar un punto fijo (donde ningún grupo se divida).
3. **Construcción del AFD Mínimo (Autómata Cociente)**:
   - Cada clase de equivalencia (grupo de estados) se convierte en un único estado representativo del AFD mínimo.
   - El nuevo estado inicial es el grupo que contiene a $q_0$.
   - Los nuevos estados de aceptación son aquellos grupos formados por estados de $F$.

### 5.6 Construcción Directa de AFD (Árbol Sintáctico con Posiciones)

1. **Aumento de la Expresión**: $(r)\#$, donde $\#$ es el delimitador de fin de cadena.
2. **Cálculo de Propiedades en el Árbol Sintáctico**:
   - $\text{nullable}(n)$:
     - Hoja $\varepsilon$: `true`
     - Hoja símbolo o $\#$: `false`
     - Or ($c_1 \mid c_2$): $\text{nullable}(c_1) \lor \text{nullable}(c_2)$
     - Concat ($c_1 \cdot c_2$): $\text{nullable}(c_1) \land \text{nullable}(c_2)$
     - Star ($c^*$): `true`
   - $\text{firstpos}(n)$ y $\text{lastpos}(n)$: Calculados recursivamente según las reglas de la teoría.
   - $\text{followpos}(p)$:
     - Para cada nodo de concatenación $c_1 \cdot c_2$: Para todo $i \in \text{lastpos}(c_1)$, $\text{followpos}(i) \cup= \text{firstpos}(c_2)$.
     - Para cada nodo de cerradura $c_1^*$: Para todo $i \in \text{lastpos}(c_1)$, $\text{followpos}(i) \cup= \text{firstpos}(c_1)$.
3. **Construcción de Estados**:
   - Estado inicial $S_0 = \text{firstpos}(\text{raíz})$.
   - Para cada estado no marcado $S$ y cada símbolo $a \in \Sigma$:
     - $U = \bigcup_{p \in S, \text{symbol}(p) = a} \text{followpos}(p)$.
     - Si $U \notin Dstates$, agregarlo.
     - $Dtran[S, a] = U$.
   - Aceptación: Todo estado $S$ que contenga la posición de $\#$.

---

## 6. Salidas Visuales y Protocolos de Comunicación

La librería no genera imágenes binarias directamente (evitando dependencias pesadas de C++ o librerías de canvas nativas), sino representaciones declarativas universales:

### 6.1 Protocolo Graphviz DOT (`toDot()`)
Genera la especificación textual estándar que puede ser renderizada en el frontend con `@viz-js/viz`, en el CLI con `dot -Tpng`, o en visores online:

```dot
digraph NFA {
  rankdir=LR;
  node [shape = doublecircle]; q3;
  node [shape = circle];
  start [style=invis];
  start -> q0;
  q0 -> q1 [label="a"];
  q0 -> q2 [label="ε"];
  q1 -> q3 [label="b"];
  q2 -> q3 [label="ε"];
}
```

### 6.2 Protocolo Mermaid (`toMermaid()`)
Permite renderizar directamente en GitHub Markdown, editores, chats de agentes o UI con componentes Mermaid:

```mermaid
stateDiagram-v2
    [*] --> q0
    q0 --> q1: a
    q0 --> q2: ε
    q1 --> q3: b
    q2 --> q3: ε
    q3 --> [*]
```

### 6.3 Esquema JSON de Grafo para Frontend (`toJsonGraph()`)
Diseñado para consumo directo por librerías interactivas como Cytoscape.js o React Flow:

```json
{
  "nodes": [
    { "id": "0", "label": "q0", "isInitial": true, "isAccepting": false },
    { "id": "1", "label": "q1", "isInitial": false, "isAccepting": true }
  ],
  "edges": [
    { "source": "0", "target": "1", "label": "a" }
  ]
}
```

---

## 7. Integración con MCP Server y Agentes de IA

Para la fase posterior donde se implementarán las tools de Model Context Protocol (MCP), la librería ofrecerá funciones puras que mapean 1:1 con las herramientas de un agente:

1. `regex_to_postfix(regex: string, epsilon?: string)`: Retorna la expresión en notación postfix y el alfabeto detectado.
2. `regex_to_nfa(regex: string, epsilon?: string)`: Construye el AFN por Thompson y retorna su `NfaDto` y su representación DOT.
3. `nfa_to_dfa(nfa: NfaDto)`: Ejecuta la construcción de subconjuntos y retorna el `DfaDto` con el mapeo de subconjuntos.
4. `minimize_dfa(dfa: DfaDto)`: Ejecuta Hopcroft y retorna el `DfaDto` minimizado.
5. `regex_to_direct_dfa(regex: string)`: Construye el AFD directo por árbol sintáctico y followpos.
6. `simulate_automaton(automaton: NfaDto | DfaDto, input: string)`: Ejecuta la cadena y retorna el veredicto booleano con la lista detallada de pasos explicativos.
7. `compare_automata_pipeline(regex: string, input: string)`: Corre la cadena en todos los autómatas y valida la consistencia formal.
8. `process_regex_batch(fileContent: string)`: Procesa un conjunto de expresiones regulares y retorna el resumen tabular.

---

## 8. Hoja de Ruta de Implementación (Fase por Fase)

- [ ] **Fase 1: Infraestructura y Tipado (Core & Parser)**
  - Configurar TypeScript, Vitest/Jest para pruebas unitarias.
  - Implementar DTOs y tipos en `src/core/`.
  - Implementar preprocesamiento de regex (escapes, concatenación explícita, Shunting-Yard) en `src/parser/`.
- [ ] **Fase 2: AFN Thompson y Simulación de AFN**
  - Implementar `thompson.ts` con manejo modular de operadores (`|`, `.`, `*`, `+`, `?`).
  - Implementar operaciones de conjuntos: $\varepsilon\text{-closure}$ y $\text{move}$.
  - Implementar `nfa-simulator.ts` con registro de pasos de ejecución.
- [ ] **Fase 3: AFD por Subconjuntos y Simulación de AFD**
  - Implementar `subset-construction.ts` con asignación determinista de nombres de estados.
  - Implementar `dfa-simulator.ts`.
  - Pruebas cruzadas de simulación AFN vs AFD sobre mismas cadenas.
- [ ] **Fase 4: Minimización de AFD (Hopcroft)**
  - Implementar algoritmo de refinamiento de particiones de Hopcroft en `hopcroft.ts`.
  - Implementar exportador de la tabla de distinción de estados ("la tablita").
- [ ] **Fase 5: Construcción Directa de AFD (Recuperación / Árbol Sintáctico)**
  - Implementar AST para regex extendida $(r)\#$.
  - Calcular `nullable`, `firstpos`, `lastpos` y tabla de `followpos`.
  - Construir AFD directo y verificar equivalencia con AFD por subconjuntos minimizado.
- [ ] **Fase 6: Exportadores Visuales y Procesamiento Batch**
  - Generador DOT (Graphviz), Mermaid y JSON Graph.
  - Procesador de archivo por lotes (procesar archivo con una regex por línea y cadena $w$).
- [ ] **Fase 7: Fachada Unificada (`AutomataEngine`) y Preparación MCP/UI**
  - Exponer interfaz pública limpia y agnóstica para npm / importación directa.
