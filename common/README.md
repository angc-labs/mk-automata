<div align="center">

# Núcleo de autómatas finitos (`common`)

Módulo de TypeScript para el procesamiento de expresiones regulares, construcción formal de autómatas finitos (AFN y AFD), minimización y simulación determinista mediante funciones puras y DTOs serializables.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Vitest-70%20passed-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-9+-F69220?style=for-the-badge&logo=pnpm&logoColor=white)](https://pnpm.io/)

</div>

---

## Tabla de contenido

- [Arquitectura y protocolos de datos](#arquitectura-y-protocolos-de-datos)
  - [Definición de DTOs en formato JSON](#definición-de-dtos-en-formato-json)
    - [1. `NfaDto` (Autómata Finito No Determinista)](#1-nfadto-autómata-finito-no-determinista)
    - [2. `DfaDto` (Autómata Finito Determinista)](#2-dfadto-autómata-finito-determinista)
    - [3. `SimulationResultDto` (Resultado de simulación paso a paso)](#3-simulationresultdto-resultado-de-simulación-paso-a-paso)
    - [4. `AutomataComparisonDto` (Validación comparativa entre autómatas)](#4-automatacomparisondto-validación-comparativa-entre-autómatas)
    - [5. `GraphJsonDto` (Estructura de grafo visual)](#5-graphjsondto-estructura-de-grafo-visual)
- [Especificación de algoritmos](#especificación-de-algoritmos)
  - [1. Preprocesamiento y notación postfix (Shunting-Yard)](#1-preprocesamiento-y-notación-postfix-shunting-yard)
  - [2. Construcción de Thompson (AFN)](#2-construcción-de-thompson-afn)
  - [3. Construcción de subconjuntos (AFN a AFD)](#3-construcción-de-subconjuntos-afn-a-afd)
  - [4. Minimización de Hopcroft y tabla de distinción](#4-minimización-de-hopcroft-y-tabla-de-distinción)
  - [5. Construcción directa de AFD (followpos)](#5-construcción-directa-de-afd-followpos)
  - [6. Motores de simulación](#6-motores-de-simulación)
- [Consumo mediante fachada (`AutomataEngine`)](#consumo-mediante-fachada-automataengine)
- [Instalación y ejecución](#instalación-y-ejecución)
  - [Opción 1: Script de inicio rápido (`start-dev`)](#opción-1-script-de-inicio-rápido-start-dev)
  - [Opción 2: Con Docker Compose (`docker compose up`)](#opción-2-con-docker-compose-docker-compose-up)
  - [Opción 3: Pruebas unitarias y compilación con pnpm](#opción-3-pruebas-unitarias-y-compilación-con-pnpm)

---

## Arquitectura y protocolos de datos

El flujo computacional se estructura en análisis léxico y sintáctico de la expresión regular, generación de autómatas finitos (no deterministas y deterministas), optimización de estados y simulación de cadenas de entrada.

### Definición de DTOs en formato JSON

Los objetos de transferencia de datos (DTOs) son serializables a formato JSON y modelan los componentes formales del autómata $M = (Q, \Sigma, \delta, q_0, F)$ y sus simulaciones:

#### 1. `NfaDto` (Autómata Finito No Determinista)

Codifica el autómata generado por el algoritmo de Thompson. Incluye transiciones con el símbolo vacío $\varepsilon$.

```json
{
  "type": "NFA",
  "states": ["q0", "q1", "q2", "q3"],
  "alphabet": ["a", "b"],
  "transitions": [
    { "from": "q0", "symbol": "a", "to": "q1" },
    { "from": "q1", "symbol": "ε", "to": "q2" },
    { "from": "q2", "symbol": "b", "to": "q3" }
  ],
  "initialState": "q0",
  "acceptStates": ["q3"],
  "epsilonSymbol": "ε"
}
```

#### 2. `DfaDto` (Autómata Finito Determinista)

Codifica los autómatas deterministas (Subconjuntos, Minimizado de Hopcroft y Directo). Provee una tabla de transiciones determinista y metadatos de subconjuntos de origen.

```json
{
  "type": "DFA",
  "states": ["S0", "S1", "S2"],
  "alphabet": ["a", "b"],
  "transitionTable": {
    "S0": { "a": "S1", "b": "S0" },
    "S1": { "a": "S1", "b": "S2" },
    "S2": { "a": "S1", "b": "S0" }
  },
  "transitions": [
    { "from": "S0", "symbol": "a", "to": "S1" },
    { "from": "S0", "symbol": "b", "to": "S0" },
    { "from": "S1", "symbol": "a", "to": "S1" },
    { "from": "S1", "symbol": "b", "to": "S2" },
    { "from": "S2", "symbol": "a", "to": "S1" },
    { "from": "S2", "symbol": "b", "to": "S0" }
  ],
  "initialState": "S0",
  "acceptStates": ["S2"],
  "originSubsets": {
    "S0": ["q0", "q1"],
    "S1": ["q1", "q2"],
    "S2": ["q3"]
  },
  "isMinimized": true
}
```

#### 3. `SimulationResultDto` (Resultado de simulación paso a paso)

Registra el veredicto de aceptación de una cadena $w$ y el historial detallado de estados visitados y símbolos consumidos.

```json
{
  "automatonType": "DFA",
  "inputString": "ab",
  "accepted": true,
  "finalStates": ["S2"],
  "executionTimeMs": 0.15,
  "executionSteps": [
    {
      "stepIndex": 0,
      "previousStates": null,
      "currentStates": ["S0"],
      "consumedSymbol": null,
      "remainingInput": "ab",
      "nextStates": ["S0"],
      "explanation": "Estado inicial S0"
    },
    {
      "stepIndex": 1,
      "previousStates": ["S0"],
      "currentStates": ["S1"],
      "consumedSymbol": "a",
      "remainingInput": "b",
      "nextStates": ["S1"],
      "explanation": "Transición de S0 a S1 con símbolo 'a'"
    },
    {
      "stepIndex": 2,
      "previousStates": ["S1"],
      "currentStates": ["S2"],
      "consumedSymbol": "b",
      "remainingInput": "",
      "nextStates": ["S2"],
      "explanation": "Transición de S1 a S2 con símbolo 'b' (Cadena aceptada)"
    }
  ]
}
```

#### 4. `AutomataComparisonDto` (Validación comparativa entre autómatas)

Compara de forma simultánea la evaluación de una cadena sobre las cuatro representaciones generadas.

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
    "executionTimeMs": 0.12,
    "executionSteps": []
  },
  "dfaMinimizedSimulation": {
    "automatonType": "MIN_DFA",
    "inputString": "ababb",
    "accepted": true,
    "finalStates": ["M3"],
    "executionTimeMs": 0.08,
    "executionSteps": []
  },
  "dfaDirectSimulation": {
    "automatonType": "DIRECT_DFA",
    "inputString": "ababb",
    "accepted": true,
    "finalStates": ["D3"],
    "executionTimeMs": 0.11,
    "executionSteps": []
  }
}
```

#### 5. `GraphJsonDto` (Estructura de grafo visual)

Formato JSON para renderizar nodos y aristas en librerías visuales como React Flow o Cytoscape.

```json
{
  "nodes": [
    { "id": "S0", "label": "S0", "isInitial": true, "isAccepting": false },
    { "id": "S1", "label": "S1", "isInitial": false, "isAccepting": false },
    { "id": "S2", "label": "S2", "isInitial": false, "isAccepting": true }
  ],
  "edges": [
    { "source": "S0", "target": "S1", "label": "a" },
    { "source": "S0", "target": "S0", "label": "b" },
    { "source": "S1", "target": "S2", "label": "b" }
  ]
}
```

---

## Especificación de algoritmos

### 1. Preprocesamiento y notación postfix (Shunting-Yard)
La expresión infix se tokeniza y normaliza insertando operadores explícitos de concatenación (`.`). Luego, una versión adaptada del algoritmo Shunting-Yard convierte los tokens a notación postfix por la precedencia formal: cerraduras unarias (`*`, `+`, `?`) con precedencia 3, concatenación (`.`) con precedencia 2, y unión (`|`) con precedencia 1.

### 2. Construcción de Thompson (AFN)
Aplica el algoritmo de Thompson procesando los tokens postfix mediante un stack de fragmentos. Soporta expresiones elementales para símbolos y transiciones vacías $\varepsilon$ (2 estados y 1 transición), unión en paralelo con bifurcaciones $\varepsilon$, concatenación compacta fusionando el estado final del primer operando con el inicial del segundo, y cerradura Kleene. 

### 3. Construcción de subconjuntos (AFN a AFD)
Transforma un AFN en un AFD determinista aplicando operaciones $\varepsilon\text{-closure}$ y $\text{move}$. El estado inicial del AFD se define como $\varepsilon\text{-closure}(\{q_0\})$. A partir de este, se descubren y nombran nuevos subconjuntos de estados ($S_0, S_1, \dots$) para cada símbolo de entrada hasta que todos los estados alcanzables hayan sido procesados.

### 4. Minimización de Hopcroft y tabla de distinción
Implementa el algoritmo de pares distinguibles y matriz triangular. Parte de una distinción básica entre estados de aceptación y no aceptación. Para las parejas restantes, evalúa las transiciones por cada símbolo y registra listas de dependencia $(\delta(p, a), \delta(q, a))$. La marcación de estados distinguibles se propaga recursivamente. Finalmente, los pares indistinguibles se condensan en clases de equivalencia para producir el autómata mínimo cociente.

### 5. Construcción directa de AFD (followpos)
Aumenta la expresión regular con el símbolo terminal $(r)\#$ y genera su árbol sintáctico. En un recorrido bottom-up, calcula las funciones booleanas $nullable$ y los conjuntos de posiciones $firstpos$ y $lastpos$ de cada nodo. A partir de las reglas de concatenación y cerradura Kleene, calcula la tabla de $followpos$. 

### 6. Motores de simulación
El simulador de AFN mantiene un conjunto activo de estados aplicando cerraduras $\varepsilon$ antes y después de cada símbolo leído. El simulador de AFD navega de forma directa la tabla determinista $\delta$. Ambos motores calculan tiempos de ejecución y emiten trazas paso a paso.

---

## Consumo mediante fachada (`AutomataEngine`)

La clase `AutomataEngine` proporciona el punto de entrada unificado para el consumo de la librería:

```typescript
import { AutomataEngine } from 'mk-automata-lib';

// Compilación completa de la expresión regular
const bundle = AutomataEngine.compile('(a|b)*abb');

// Simulación y validación cruzada
const resultado = bundle.simulate('ababb');
console.log(resultado.allAcceptedMatch); // true

console.log(bundle.jsonGraph.minDfa); // Grafo JSON para visualizadores
```

---

## Instalación y ejecución

### Opción 1: Script de inicio rápido (`start-dev`)

Desde la raíz del proyecto, ejecute el script automatizado para levantar el proyecto completo:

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

Para compilar y ejecutar todo el entorno en contenedores:

```bash
docker compose up --build
```

### Opción 3: Pruebas unitarias y compilación con pnpm

```bash
# Instalar dependencias
pnpm install

# Ejecutar la suite completa de 70 pruebas unitarias con Vitest
pnpm --prefix common test

# Compilar los tipos de TypeScript a JavaScript (dist/)
pnpm --prefix common build
```
