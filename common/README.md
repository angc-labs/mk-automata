# Núcleo de autómatas finitos (`common`)

Módulo de TypeScript para el procesamiento de expresiones regulares, construcción, simulación y minimización de autómatas finitos. Agnóstico de entorno y opera mediante funciones puras y DTOs serializables.

## Arquitectura y protocolos de datos

El flujo computacional se estructura en análisis léxico y sintáctico de la expresión regular, generación de autómatas finitos (no deterministas y deterministas), optimización de estados y simulación de cadenas de entrada.

### Definición de DTOs

Los autómatas se modelan formalmente siguiendo la definición matemática estándar $M = (Q, \Sigma, \delta, q_0, F)$:

- `NfaDto`: codifica un Autómata Finito No Determinista. Contiene un array de estados `states`, el alfabeto formal `alphabet`, la lista de transiciones `transitions` (incluyendo transiciones vacías con `epsilonSymbol`), el estado inicial `initialState` y el conjunto de estados de aceptación `acceptStates`.

- `DfaDto`: codifica un Autómata Finito Determinista. Dispone de una tabla `transitionTable` donde cada par (estado, símbolo) mapea a un único estado destino, junto con metadatos de origen como `originSubsets` (subconjuntos del AFN original) o `directPositions`.

- `SimulationResultDto`: resultado de evaluar un string $w$. Almacena el resultado booleano `accepted`, los estados finales alcanzados y el desglose de `executionSteps` con la explicación de cada transición efectuada.

- `AutomataComparisonDto`: orquesta la evaluación paralela de un string sobre todas las representaciones generadas (AFN Thompson, AFD Subconjuntos, AFD Minimizado y AFD Directo).

## Especificación de algoritmos

### 1. Preprocesamiento y notación postfix (Shunting-Yard)
La expresión infix se tokeniza y normaliza insertando operadores explícitos de concatenación (`.`). Luego, una versión adaptada del algoritmo Shunting-Yard convierte los tokens a notación postfix por la precedencia formal: cerraduras unarias (`*`, `+`, `?`) con precedencia 3, concatenación (`.`) con precedencia 2, y unión (`|`) con precedencia 1.

### 2. Construcción de Thompson (AFN)
Aplica el algoritmo de Thompson procesando los tokens postfix mediante un stack de fragmentos. Soporta expresiones elementales para símbolos y transiciones vacías $\varepsilon$ (2 estados y 1 transición), unión en paralelo con bifurcaciones $\varepsilon$, concatenación compacta fusionando el estado final del primer operando con el inicial del segundo, y cerradura Kleene. 

### 3. Construcción de subconjuntos (AFN a AFD)
Transforma un AFN en un AFD determinista aplicando operaciones $\varepsilon\text{-closure}$ y $\text{move}$. El estado inicial del AFD se define como $\varepsilon\text{-closure}(\{q_0\})$. A partir de este, se descubren y nombran nuevos subconjuntos de estados ($S_0, S_1, \dots$) para cada símbolo de entrada hasta que todos los estados alcanzables hayan sido procesados.

### 4. Minimización de hopcroft y tabla de distinción
Implementa el algoritmo de pares distinguibles y matriz triangular. Parte de una distinción básica entre estados de aceptación y no aceptación. Para las parejas restantes, evalúa las transiciones por cada símbolo y registra listas de dependencia $(\delta(p, a), \delta(q, a))$. La marcación de estados distinguibles se propaga recursivamente. Finalmente, los pares indistinguibles se condensan en clases de equivalencia para producir el autómata mínimo cociente.

### 5. Construcción directa de AFD (followpos)
Aumenta la expresión regular con el símbolo terminal $(r)\#$ y genera su árbol sintáctico. En un recorrido bottom-up, calcula las funciones booleanas $nullable$ y los conjuntos de posiciones $firstpos$ y $lastpos$ de cada nodo. A partir de las reglas de concatenación y cerradura Kleene, calcula la tabla de $followpos$. 

### 6. Motores de simulación
El simulador de AFN mantiene un conjunto activo de estados aplicando cerraduras $\varepsilon$ antes y después de cada símbolo leído. El simulador de AFD navega de forma directa la tabla determinista $\delta$. Ambos motores calculan tiempos de ejecución y emiten trazas paso a paso.

## Consumo mediante fachada

La clase `AutomataEngine` proporciona el punto de entrada unificado para el consumo de la librería:

```typescript
import { AutomataEngine } from 'mk-automata-lib';

// Compilación completa de la expresión regular
const bundle = AutomataEngine.compile('(a|b)*abb');

// Simulación y validación cruzada
const resultado = bundle.simulate('ababb');
console.log(resultado.allAcceptedMatch); // true

console.log(bundle.jsonGraph.minDfa); // Grafo JSON para Cytoscape / D3
```
