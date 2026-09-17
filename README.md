<div align="center">

# mk-automata

Análisis sintáctico de expresiones regulares, construcción de autómatas finitos (AFN y AFD), minimización, simulación determinista y visualización interactiva de grafos.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Vitest](https://img.shields.io/badge/Vitest-70%20passed-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

</div>

---

## Tabla de contenido

- [Instalación y ejecución](#instalación-y-ejecución)
  - [Opción 1: Script de inicio rápido (`start-dev`)](#opción-1-script-de-inicio-rápido-start-dev)
  - [Opción 2: Con Docker Compose (`docker compose up`)](#opción-2-con-docker-compose-docker-compose-up)
  - [Opción 3: Ejecución manual con pnpm](#opción-3-ejecución-manual-con-pnpm)
- [Video](#video)
- [Diseño o arquitectura del sistema](#diseño-o-arquitectura-del-sistema)
  - [Módulos definidos](#módulos-definidos)
  - [Protocolos de comunicación entre módulos](#protocolos-de-comunicación-entre-módulos)
- [Definición de los objetos que codifican AFDs y AFNs](#definición-de-los-objetos-que-codifican-afds-y-afns)
  - [1. Objeto que codifica un AFN (`NfaDto`)](#1-objeto-que-codifica-un-afn-nfadto)
  - [2. Objeto que codifica un AFD (`DfaDto`)](#2-objeto-que-codifica-un-afd-dfadto)
  - [3. Objeto de resultado de simulación (`SimulationResultDto`)](#3-objeto-de-resultado-de-simulación-simulationresultdto)
  - [4. Objeto de comparación cruzada (`AutomataComparisonDto`)](#4-objeto-de-comparación-cruzada-automatacomparisondto)
- [Requerimientos y algoritmos implementados](#requerimientos-y-algoritmos-implementados)

---

## Instalación y ejecución

### Opción 1: Script de inicio rápido (`start-dev`)

El proyecto cuenta con scripts de inicio automático que detectan Docker, pnpm o npm, compilan dependencias y levantan el entorno:

- **En Linux / macOS (Bash)**:
  ```bash
  chmod +x scripts/start-dev.sh
  ./scripts/start-dev.sh
  ```

- **En Windows (PowerShell)**:
  ```powershell
  .\scripts\start-dev.ps1
  ```

*Abrir la aplicación web automáticamente en `http://localhost:5173`.*

### Opción 2: Con Docker Compose (`docker compose up`)

```bash
docker compose up --build
```

La aplicación estará disponible de inmediato en `http://localhost:5173` o `http://localhost:80`.

Para detener los contenedores:
```bash
docker compose down
```

### Opción 3: Ejecución manual con pnpm

#### Requisitos previos
- Node.js 18.0 o superior
- pnpm 9.0 o superior

1. **Clonar e instalar dependencias**:
   ```bash
   git clone https://github.com/angc-labs/mk-automata.git
   cd mk-automata
   pnpm install
   ```

2. **Ejecutar pruebas unitarias del núcleo algorítmico**:
   ```bash
   pnpm --prefix common test
   ```

3. **Ejecutar la aplicación web interactiva**:
   ```bash
   pnpm --prefix web dev
   ```
   Abrir el navegador en `http://localhost:5173`.

4. **Compilar para producción**:
   ```bash
   pnpm --prefix web build
   ```

---

## Video 

- **Enlace**:

https://youtu.be/chFIRhFU9ng

---

## Diseño o arquitectura del sistema

El proyecto está estructurado como un **monorepo modular** en TypeScript administrado mediante `pnpm workspaces`, separando estrictamente la lógica algoritmica de la capa de presentación visual.

### Módulos definidos

1. **`common` (`mk-automata-lib`)**:
   - Módulo agnóstico a la ui y entorno.
   - Implementa los algoritmos teóricos de compiladores y autómatas utilizando funciones puras e inmutables, sin librerías externas para los algoritmos.
   - Cuenta con 70 pruebas unitarias automatizadas con Vitest.

2. **`web` (`mk-automata-web`)**:
   - Aplicación web hecha en Vite y React 19.
   - Utiliza React Flow y Dagre para renderizar y diagramar los autómatas.

### Protocolos de comunicación entre módulos

La comunicación entre el frontend y el core se rige por un orientado a datos:

- `AutomataEngine`: el módulo web no manipula las clases internas ni estructuras. Consume la interfaz `AutomataEngine`, la cual expone métodos síncronos:
  - `AutomataEngine.compile(regex)`: Recibe la expresión regular y devuelve un `AutomataBundle` que agrupa las 4 representaciones del autómata (`nfa`, `dfaSubset`, `dfaMinimized`, `dfaDirect`), la expresión postfix y los grafos en formato JSON, DOT y Mermaid.
  - `AutomataEngine.simulate(automaton, inputString)`: ejecuta la simulación determinista o no determinista de una cadena $w$, devolviendo el paso a paso con los estados activos.
  - `AutomataEngine.compare(regex, inputString)`: Ejecuta en paralelo la simulación de la cadena en los 4 autómatas y verifica formalmente la consistencia de aceptación/rechazo.
- **Procesamiento por lotes (`BatchProcessor`)**: expone `BatchProcessor.processText(content)` para procesar archivos de texto con una expresión regular por línea, generando resultado independientes.
- **DTOs**: los módulos utilizan tipos serializables, garantizando que los datos puedan almacenarse en `localStorage`.

---

## Definición de los objetos que codifican AFDs y AFNs

Matemáticamente, un autómata finito se modela como una 5-tupla formal:

$$M = (Q, \Sigma, \delta, q_0, F)$$

Donde:
- $Q$: conjunto finito de estados.
- $\Sigma$: alfabeto formal de símbolos de entrada.
- $\delta$: función de transición ($Q \times (\Sigma \cup \{\varepsilon\}) \to \mathcal{P}(Q)$ en AFN; $Q \times \Sigma \to Q$ en AFD).
- $q_0 \in Q$: estado inicial.
- $F \subseteq Q$: conjunto de estados de aceptación o finales.

En el sistema, estos componentes se codifican en los siguientes DTO en formato JSON:

### 1. Objeto que codifica un AFN (`NfaDto`)

Representa el autómata no determinista generado por la Construcción de Thompson. El símbolo formal de transición vacía está fijado como `ε` (`epsilonSymbol`). Las transiciones se modelan como una lista de tuplas `(from, symbol, to)`.

```json
{
  "type": "NFA",
  "states": ["q0", "q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10"],
  "alphabet": ["a", "b"],
  "transitions": [
    { "from": "q0", "symbol": "ε", "to": "q1" },
    { "from": "q0", "symbol": "ε", "to": "q7" },
    { "from": "q1", "symbol": "ε", "to": "q2" },
    { "from": "q1", "symbol": "ε", "to": "q4" },
    { "from": "q2", "symbol": "a", "to": "q3" },
    { "from": "q4", "symbol": "b", "to": "q5" },
    { "from": "q3", "symbol": "ε", "to": "q6" },
    { "from": "q5", "symbol": "ε", "to": "q6" },
    { "from": "q6", "symbol": "ε", "to": "q1" },
    { "from": "q6", "symbol": "ε", "to": "q7" },
    { "from": "q7", "symbol": "a", "to": "q8" },
    { "from": "q8", "symbol": "b", "to": "q9" },
    { "from": "q9", "symbol": "b", "to": "q10" }
  ],
  "initialState": "q0",
  "acceptStates": ["q10"],
  "epsilonSymbol": "ε"
}
```

### 2. Objeto que codifica un AFD (`DfaDto`)

Representa un autómata determinista (utilizado para el AFD por Subconjuntos, AFD Minimizado de Hopcroft y AFD Directo). 

Contiene una matriz determinista `transitionTable` donde cada estado y símbolo mapean a exactamente un estado destino ($\delta(q, a) = p$), transiciones planas `transitions` para visualización, y metadatos de trazabilidad como `originSubsets` (asociación de cada estado determinista con el subconjunto de estados del AFN original) o `directPositions` (posiciones del árbol sintáctico asociadas al estado).

```json
{
  "type": "DFA",
  "states": ["S0", "S1", "S2", "S3"],
  "alphabet": ["a", "b"],
  "initialState": "S0",
  "acceptStates": ["S3"],
  "transitionTable": {
    "S0": { "a": "S1", "b": "S0" },
    "S1": { "a": "S1", "b": "S2" },
    "S2": { "a": "S1", "b": "S3" },
    "S3": { "a": "S1", "b": "S0" }
  },
  "transitions": [
    { "from": "S0", "symbol": "a", "to": "S1" },
    { "from": "S0", "symbol": "b", "to": "S0" },
    { "from": "S1", "symbol": "a", "to": "S1" },
    { "from": "S1", "symbol": "b", "to": "S2" },
    { "from": "S2", "symbol": "a", "to": "S1" },
    { "from": "S2", "symbol": "b", "to": "S3" },
    { "from": "S3", "symbol": "a", "to": "S1" },
    { "from": "S3", "symbol": "b", "to": "S0" }
  ],
  "originSubsets": {
    "S0": ["q0", "q1", "q2", "q4", "q7"],
    "S1": ["q1", "q2", "q3", "q4", "q6", "q7", "q8"],
    "S2": ["q1", "q2", "q4", "q6", "q7", "q9"],
    "S3": ["q1", "q2", "q4", "q6", "q7", "q10"]
  },
  "isMinimized": false
}
```

### 3. Objeto de resultado de simulación (`SimulationResultDto`)

Registra el veredicto booleano de aceptación (`accepted`), los estados finales alcanzados, el tiempo de ejecución en milisegundos y el arreglo ordenado `executionSteps` para la reproducción paso a paso de transiciones.

```json
{
  "automatonType": "DFA",
  "inputString": "ababb",
  "accepted": true,
  "finalStates": ["S3"],
  "executionTimeMs": 0.18,
  "executionSteps": [
    {
      "stepIndex": 0,
      "previousStates": null,
      "currentStates": ["S0"],
      "consumedSymbol": null,
      "remainingInput": "ababb",
      "nextStates": ["S0"],
      "explanation": "Inicio en el estado inicial S0"
    },
    {
      "stepIndex": 1,
      "previousStates": ["S0"],
      "currentStates": ["S1"],
      "consumedSymbol": "a",
      "remainingInput": "babb",
      "nextStates": ["S1"],
      "explanation": "Transición de S0 a S1 consumiendo el símbolo 'a'"
    },
    {
      "stepIndex": 5,
      "previousStates": ["S2"],
      "currentStates": ["S3"],
      "consumedSymbol": "b",
      "remainingInput": "",
      "nextStates": ["S3"],
      "explanation": "Transición final a S3 con símbolo 'b'. Cadena aceptada (estado final alcanzado)."
    }
  ]
}
```

### 4. Objeto de comparación cruzada (`AutomataComparisonDto`)

Valida que las cuatro construcciones del autómata produzcan el mismo veredicto formal de aceptación/rechazo para cualquier cadena de prueba $w$.

```json
{
  "regex": "(a|b)*abb",
  "postfixRegex": "ab|*a.b.b.",
  "inputString": "ababb",
  "allAcceptedMatch": true,
  "nfaSimulation": {
    "automatonType": "NFA",
    "inputString": "ababb",
    "accepted": true,
    "finalStates": ["q10"],
    "executionTimeMs": 0.35,
    "executionSteps": []
  },
  "dfaSubsetSimulation": {
    "automatonType": "DFA",
    "inputString": "ababb",
    "accepted": true,
    "finalStates": ["S3"],
    "executionTimeMs": 0.14,
    "executionSteps": []
  },
  "dfaMinimizedSimulation": {
    "automatonType": "MIN_DFA",
    "inputString": "ababb",
    "accepted": true,
    "finalStates": ["M3"],
    "executionTimeMs": 0.09,
    "executionSteps": []
  },
  "dfaDirectSimulation": {
    "automatonType": "DIRECT_DFA",
    "inputString": "ababb",
    "accepted": true,
    "finalStates": ["D3"],
    "executionTimeMs": 0.12,
    "executionSteps": []
  }
}
```

---

## Requerimientos y algoritmos implementados

| Requerimiento | Algoritmo | Descripción |
|---|---|---|
| **Infix a Postfix** | Shunting-Yard extendido | Inserción automática del operador de concatenación (`.`). Respeta precedencias: unarios (`*`, `+`, `?`) > concatenación (`.`) > unión (`\|`). |
| **Generación de AFN** | Construcción de Thompson | Manejo de símbolos base, $\varepsilon$-transiciones, cerradura Kleene, unión alternativa y concatenación compacta. |
| **Generación de AFD** | Construcción de Subconjuntos | Aplicación iterativa de $\varepsilon\text{-closure}$ y función $\text{move}(T, a)$. Descubrimiento y etiquetado ordenado de estados alcanzables ($S_0, S_1, \dots$). |
| **Minimización de AFD** | Algoritmo de Hopcroft | Matriz triangular y listas de dependencia $(\delta(p,a), \delta(q,a))$. Propagación recursiva de marcas de distinguibilidad y condensación en clases de equivalencia mínima. |
| **AFD Directo** | Árbol sintáctico y $followpos$ | Aumento de la expresión con el delimitador final $(r)\#$. Cálculo bottom-up de funciones $nullable$, $firstpos$, $lastpos$ y tabla de posiciones de seguimiento ($followpos$). |
| **Simuladores** | AFN y AFD con pasos | El simulador de AFN computa cerraduras $\varepsilon$ por paso. El simulador de AFD navega la tabla determinista. Ambos generan pasos detallados. |
| **Procesamiento por lotes** | Procesador de archivos de texto | Importación masiva de archivos con una expresión regular por línea, ejecutando validación léxica. |
