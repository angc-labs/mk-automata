# Interfaz web de automatas

Aplicación web interactiva inspirada en cuadernos de trabajo tipo Jupyter para el diseño, simulación y visualización de autómatas finitos.

## Caracteristicas

- Creación y edición de notebooks con guardado automático en el navegador.
- Celdas independientes para ingresar expresiones regulares y cadenas de prueba.
- Visualización de diagramas para AFN, AFD por subconjuntos, AFD mínimo y AFD directo.
- Simulación interactiva paso a paso con reproducción de transiciones.
- Importación y procesamiento de expresiones regulares por lotes.

## Ejemplo de notebook

Un notebook organiza el flujo de análisis en celdas individuales:

1. Ingrese una expresión regular en el campo de texto (por ejemplo `(a|b)*abb`).
2. Escriba una cadena de prueba en el campo adyacente (por ejemplo `ababb`).
3. Seleccione la pestaña del autómata deseado. Cada pestaña indica con color verde si la cadena fue aceptada o en rojo si fue rechazada.
4. Utilice la barra de simulación inferior para avanzar, retroceder o reproducir el recorrido de estados.

## Tecnologias utilizadas

- React y Vite para la interfaz de usuario.
- React Flow y Dagre para la renderización y disposición de diagramas.
- TanStack Router para el enrutamiento de páginas y cuadernos.
- Zustand para el manejo reactivo del estado y almacenamiento local.
- Tailwind CSS para los estilos visuales.

## Ejecucion local

Para iniciar el proyecto en entorno de desarrollo:

```bash
pnpm install
pnpm --filter mk-automata-web dev
```
