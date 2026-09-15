# Analizador y procesador de autómatas finitos

Monorepo para el diseño, simulación y visualización de autómatas finitos a partir de expresiones regulares.

## Core (`common`)

El paquete [`common`](./common) alberga toda la lógica del proyecto. Está implementado en TypeScript sin dependencias externas. 

### Caracteristicas

El módulo resuelve de forma determinista la conversión de expresiones regulares infix a postfix con Shunting-Yard, la construcción de AFN por el método de Thompson, la conversión a AFD mediante construcción de subconjuntos, la minimización de AFD con el algoritmo de Hopcroft y matriz triangular, y la construcción directa de AFD a partir del árbol sintáctico con la función followpos.

Integra simuladores paso a paso, validación comparativa de consistencia entre autómatas, exportadores de visualización y procesador por lotes para archivos con una expresión regular por línea.

### Test

```bash
pnpm --prefix common test
```

## Interfaz web (`web`)

El paquete [`web`](./web) contiene la aplicación web para interactuar con los autómatas mediante cuadernos de trabajo tipo Jupyter.

### Desarrollo

```bash
pnpm --prefix web dev
```
