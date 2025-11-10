# Documentación Técnica: @sitic-web/tab-manager

Esta documentation está diseñada para ayudar a los desarrolladores a entender, mantener y contribuir a la biblioteca `@sitic-web/tab-manager`. Aquí encontrarás una descripción detallada de la arquitectura, los flujos de datos y las decisiones de diseño.

## 1. Introducción

`@sitic-web/tab-manager` es una biblioteca de React creada para gestionar aplicaciones web complejas distribuidas en múltiples pestañas. Su principal objetivo es ofrecer una experiencia de usuario fluida similar a la de un navegador, permitiendo la carga de contenido en `iframes` y ofreciendo funcionalidades avanzadas como:

- **Gestión dinámica de pestañas:** Abrir, cerrar, activar y reordenar pestañas.
- **Vista dividida (Split View):** Visualizar múltiples pestañas simultáneamente.
- **Funcionalidades avanzadas:** Fijar, "dormir" y "despertar" pestañas para optimizar el rendimiento.
- **Comunicación segura:** Canal de comunicación entre la aplicación principal y los `iframes` a través de `postMessage`.
- **Manejo de límites:** Controla el número máximo de pestañas para evitar la sobrecarga del sistema.

## 2. Conceptos Clave de la Arquitectura

Para asegurar un código mantenible, escalable y performante, la biblioteca se basa en los siguientes conceptos:

### a. Gestión de Estado con Zustand y "Slices"

El corazón de la biblioteca es un `store` centralizado gestionado por **Zustand**. Zustand es una biblioteca de gestión de estado minimalista que destaca por su simplicidad y rendimiento, ya que los componentes se suscriben únicamente a los cambios de estado que les interesan, evitando re-renders innecesarios.

Para mantener el `store` organizado y modular, se utiliza un patrón de **"slices"**. Cada `slice` es un trozo del estado global que agrupa lógica relacionada. La estructura actual incluye:

- **`tabOperations`:** Operaciones básicas CRUD (Crear, Leer, Actualizar, Borrar) para las pestañas.
- **`tabStateOperations`:** Lógica para cambiar estados específicos de las pestañas (ej. fijar, dormir).
- **`tabMessagingOperations`:** Manejo de la comunicación con los `iframes`.
- **`tabUtilities`:** Funciones de ayuda y selectores para consultar el estado.

Este enfoque facilita la localización del código y la adición de nuevas funcionalidades sin impactar otras partes del `store`.

### b. Manejo de Errores con el "Result Pattern"

En lugar de lanzar excepciones (`throw`), las operaciones críticas del `store` (como `openTab`) develen un objeto `Result`. Este patrón, inspirado en lenguajes funcionales, permite un manejo de errores explícito y seguro a nivel de tipos.

Un objeto `Result` puede ser de dos tipos:

- **`Success`:** Contiene el valor esperado si la operación fue exitosa.
- **`Error`:** Contiene un objeto de error con un código (`code`) y un mensaje si algo salió mal.

**Ejemplo de uso:**

```typescript
const result = openTab('https://example.com', 'Example');

if (result.success) {
  // Operación exitosa, puedes usar result.data
} else {
  // Error, puedes inspeccionar result.error
  console.error('Error al abrir la pestaña:', result.error.code);
}
```

Este enfoque obliga al consumidor de la API a manejar tanto el caso de éxito como el de error, resultando en un código más robusto y predecible.

## 3. Arquitectura Detallada

### a. Gestión del Estado: `useTabStore` (Zustand)

El estado global de la aplicación se gestiona a través del hook `useTabStore`. A continuación se detalla la estructura del estado y la responsabilidad de cada "slice".

#### Estructura del Estado (`State`)

El estado principal contiene tres elementos clave:

- **`tabs: Tab[]`**: Un array de objetos `Tab`, donde cada objeto representa una pestaña abierta. La estructura de un objeto `Tab` es fundamental y contiene propiedades como `id`, `url`, `title`, `state` (activa, dormida, etc.), `isPinned` y más.
- **`activeTabId: string | null`**: El `id` de la pestaña que está actualmente visible y activa.
- **`config: TabManagerConfig`**: Un objeto de configuración que define el comportamiento del gestor, como el número máximo de pestañas (`maxTabs`).

#### Slices del Store

- **`createOperationsSlice`**:
  - **Responsabilidad:** Gestiona las operaciones básicas de las pestañas (CRUD).
  - **Funciones clave:** `openTab`, `closeTab`, `closeAllTabs`, `activateTab`, `updateTab`.
  - **Detalles:** Aquí se encuentra la lógica para añadir una nueva pestaña al array `tabs`, eliminar una, cambiar el `activeTabId`, etc.

- **`createStateOperationsSlice`**:
  - **Responsabilidad:** Maneja los cambios de estado de una pestaña individual.
  - **Funciones clave:** `pinTab`, `unpinTab`, `sleepTab`, `wakeTab`.
  - **Detalles:** Modifica propiedades booleanas de un objeto `Tab` específico, como `isPinned` o `isSleeping`.

- **`createVirtualizationSlice`**:
  - **Responsabilidad:** Optimiza el rendimiento "virtualizando" pestañas que no están activas.
  - **Funciones clave:** `virtualizeTab`, `devirtualizeTab`.
  - **Detalles:** Una pestaña "virtualizada" libera recursos, guardando su estado para ser restaurado más tarde. Esto es crucial para mantener la aplicación fluida con muchas pestañas abiertas.

- **`createMessagingSlice`**:
  - **Responsabilidad:** Facilita la comunicación bidireccional entre la aplicación principal y los `iframes` de las pestañas.
  - **Funciones clave:** `sendMessageToTab`, `registerIframe`.
  - **Detalles:** Utiliza la API `postMessage` para enviar y recibir mensajes de forma segura.

- **`createUtilitiesSlice`**:
  - **Responsabilidad:** Proporciona funciones de ayuda y selectores para acceder y calcular datos derivados del estado.
  - **Funciones clave:** `getTab`, `getLimitStatus`, `reorderTabs`.
  - **Detalles:** Estas funciones no modifican el estado, sino que lo leen y lo procesan para ser consumido por los componentes.

### b. Jerarquía de Componentes de React

La interfaz de usuario está construida con componentes de React que interactúan con el `store` de Zustand para mostrar y modificar el estado.

- **`TabManager` (Componente Raíz)**:
  - **Rol:** Es el orquestador principal. Inicializa el `store` con la configuración proporcionada y renderiza la estructura base de la interfaz.
  - **Conexión con el store:** Se suscribe a `tabs`, `activeTabId` y `config`. Llama a funciones como `openTab` y `setConfig`.
  - **Contiene a:** `TabHeader` y `TabPanel`.

- **`TabHeader`**:
  - **Rol:** Muestra la lista de pestañas abiertas y el botón para crear una nueva.
  - **Conexión con el store:** Lee el array `tabs` para renderizar cada `Tab`. Llama a `activateTab` al hacer clic en una pestaña y a `closeTab` al cerrarla. También maneja el reordenamiento (`reorderTabs`) mediante drag-and-drop.
  - **Contiene a:** Múltiples componentes `Tab`.

- **`Tab`**:
  - **Rol:** Representa una única pestaña en la barra de pestañas.
  - **Conexión con el store:** Recibe las propiedades de un objeto `Tab` (título, icono, estado de "fijado", etc.) y las muestra.

- **`TabPanel`**:
  - **Rol:** Es el contenedor donde se renderiza el contenido de la pestaña activa.
  - **Conexión con el store:** Se suscribe a `activeTabId` y al array `tabs`. Filtra la lista para encontrar la pestaña activa y renderiza su contenido.
  - **Contiene a:** `IFrameWrapper`.

- **`IFrameWrapper`**:
  - **Rol:** Gestiona el ciclo de vida de un `iframe`.
  - **Conexión con el store:** Recibe la `url` de la pestaña activa y la carga en un `iframe`. Se encarga de la lógica de "dormir" y "despertar" el `iframe` para optimizar recursos, y registra el `iframe` en el `messagingSlice` para permitir la comunicación.

## 4. Flujos de Datos Principales

Comprender cómo fluyen los datos durante las interacciones del usuario es clave para trabajar con la biblioteca. A continuación se describen los flujos más comunes.

### Flujo 1: Abrir una Nueva Pestaña

1.  **Usuario:** Hace clic en el botón "Nueva Pestaña" en el componente `TabHeader`.
2.  **`TabHeader`:** Ejecuta la función `onNewTab` que recibió como `prop` desde `TabManager`.
3.  **`TabManager`:** Llama a la función `openTab` del `store` de Zustand (`useTabStore`).
4.  **`useTabStore` (`operationsSlice`):**
    a. Verifica si se ha alcanzado el límite de pestañas (`maxTabs`). Si es así, devuelve un `Result` de error.
    b. Si no hay límite, crea un nuevo objeto `Tab` con un `id` único, la `url` y el `title`.
    c. Añade el nuevo objeto `Tab` al array `tabs` del estado.
    d. Establece el `activeTabId` con el `id` de la nueva pestaña.
    e. Actualiza el estado con `setState`.
5.  **Re-render de Componentes:**
    - **`TabHeader`:** Detecta un cambio en el array `tabs` y renderiza la nueva pestaña en la barra de pestañas.
    - **`TabPanel`:** Detecta el cambio en `activeTabId`. Busca la nueva pestaña activa en el array `tabs` y renderiza un `IFrameWrapper` para ella.
    - **`IFrameWrapper`:** Carga la `url` de la nueva pestaña en un `iframe`.

### Flujo 2: Activar una Pestaña Existente

1.  **Usuario:** Hace clic en una pestaña inactiva en el `TabHeader`.
2.  **`TabHeader`:** El `onClick` de esa pestaña ejecuta la función `activateTab('id_de_la_pestaña')` del `store`.
3.  **`useTabStore` (`operationsSlice`):**
    a. Recibe el `id` de la pestaña a activar.
    b. Actualiza el estado, cambiando `activeTabId` al `id` proporcionado.
    c. No modifica el array `tabs`, solo el puntero de la pestaña activa.
4.  **Re-render de Componentes:**
    - **`TabHeader`:** Detecta el cambio en `activeTabId` y aplica los estilos de "activa" a la pestaña correspondiente.
    - **`TabPanel`:** Detecta el cambio en `activeTabId`, encuentra la pestaña ahora activa y renderiza su `IFrameWrapper`, que a su vez muestra el `iframe` correspondiente. Si el `iframe` estaba "dormido", el `IFrameWrapper` se encarga de "despertarlo".

### Flujo 3: Cerrar una Pestaña

1.  **Usuario:** Hace clic en el icono de cierre (X) de una pestaña en el `TabHeader`.
2.  **`TabHeader`:** El `onClick` del icono ejecuta la función `closeTab('id_de_la_pestaña')` del `store`.
3.  **`useTabStore` (`operationsSlice`):**
    a. Filtra el array `tabs`, eliminando la pestaña con el `id` proporcionado.
    b. **Lógica de activación:** Si la pestaña cerrada era la activa, decide cuál será la nueva pestaña activa (normalmente la anterior o la siguiente). Actualiza `activeTabId` en consecuencia. Si no quedan pestañas, lo establece en `null`.
    c. Actualiza el estado con el nuevo array `tabs` y el nuevo `activeTabId`.
4.  **Re-render de Componentes:**
    - **`TabHeader`:** Se re-renderiza con la lista de pestañas actualizada.
    - **`TabPanel`:** Se re-renderiza para mostrar el contenido de la nueva `activeTabId`.

## 5. Comunicación con IFrames (`postMessage`)

La comunicación entre el `TabManager` (la aplicación anfitriona) y el contenido de los `iframes` es un aspecto de seguridad y funcionalidad crítico. Esta biblioteca implementa un sistema de mensajería seguro utilizando la API nativa `window.postMessage`.

### El `MessagingSlice`

Toda la lógica de comunicación está encapsulada en el `createMessagingSlice` del `store` de Zustand.

- **`registeredIframes: Map<string, HTMLIFrameElement>`**: Este `Map` almacena una referencia al elemento `iframe` de cada pestaña, utilizando el `tabId` como clave. Esto es esencial para poder enviar mensajes al `iframe` correcto.

- **`registerIframe(tabId, iframeElement)`**:
  - **Propósito:** Permite que el componente `IFrameWrapper` registre el elemento `iframe` en el `store` una vez que ha sido montado.
  - **Flujo:** Cuando `IFrameWrapper` renderiza un `iframe`, obtiene una referencia a él y llama a esta función.

- **`sendMessageToTab(tabId, message)`**:
  - **Propósito:** Envía un mensaje desde la aplicación anfitriona a un `iframe` específico.
  - **Flujo:**
    1. Busca el `iframe` correspondiente en el `Map` `registeredIframes` usando el `tabId`.
    2. Si lo encuentra, utiliza el método `iframe.contentWindow.postMessage(message, targetOrigin)` para enviar el mensaje.
    3. `targetOrigin` se utiliza para asegurar que el mensaje solo se envíe si el `iframe` está en el origen esperado, previniendo ataques de seguridad.

### Recepción de Mensajes (Desde el IFrame)

La biblioteca también está preparada para recibir mensajes de los `iframes`.

- **Escucha de eventos:** La aplicación anfitriona debe tener un `useEffect` que añada un `event listener` al `window` para el evento `'message'`.
- **Validación:** Dentro del listener, es **crucial** validar el origen del mensaje (`event.origin`) para asegurarse de que proviene de una fuente de confianza.
- **Actuación:** Una vez validado, el `event.data` (el contenido del mensaje) puede ser utilizado para ejecutar acciones en el `store`, como actualizar el título de una pestaña, solicitar el cierre, etc.

### Ejemplo de Flujo de Comunicación

1.  **`IFrameWrapper`:** Monta un `iframe` para la pestaña activa y llama a `registerIframe` con el `tabId` y el elemento `iframe`.
2.  **Acción en la App Anfitriona:** Un componente de la app principal decide que necesita enviar datos al `iframe` (por ejemplo, un cambio de tema).
3.  **Llamada al Store:** El componente llama a `useTabStore.getState().sendMessageToTab('id_de_la_pestaña', { type: 'THEME_CHANGE', theme: 'dark' })`.
4.  **Dentro del IFrame:** El código JavaScript dentro del `iframe` tiene su propio `event listener` para `'message'`.
5.  **Recepción en el IFrame:** El listener se activa, valida que el origen es el esperado, y procesa el mensaje `{ type: 'THEME_CHANGE', theme: 'dark' }` para cambiar su apariencia.

## 6. Guía de Desarrollo

Esta sección contiene instrucciones para configurar el entorno de desarrollo y utilizar los scripts del proyecto.

### a. Requisitos Previos

- **Node.js**: Se recomienda la última versión LTS.
- **Bun**: Este proyecto utiliza `bun` como gestor de paquetes y ejecutor de scripts por su alta velocidad. Puedes instalarlo con `npm install -g bun`.

### b. Instalación

1.  Clona el repositorio.
2.  Instala las dependencias con `bun install`.

### c. Scripts Disponibles

Puedes ejecutar los siguientes scripts desde la raíz del proyecto:

- **`bun run dev`**:
  - Inicia un servidor de desarrollo con Vite para la aplicación de **demostración**.
  - La demo se encuentra en el directorio `/demo` y es la mejor manera de probar los cambios visualmente.
  - Incluye Hot-Module Replacement (HMR) para una experiencia de desarrollo fluida.

- **`bun run build`**:
  - Compila el código TypeScript a JavaScript.
  - Empaqueta la biblioteca para producción utilizando Vite.
  - El resultado final se genera en el directorio `/dist`, que es lo que se publica en npm.

- **`bun run test`**:
  - Ejecuta la suite de tests utilizando Vitest en modo de línea de comandos.

- **`bun run test:ui`**:
  - Inicia la interfaz de usuario de Vitest, que permite una visualización interactiva de los tests en el navegador.

- **`bun run test:coverage`**:
  - Ejecuta los tests y genera un informe de cobertura de código para identificar qué partes del código no están cubiertas por los tests.

- **`bun run lint`**:
  - Analiza el código en busca de problemas de estilo y posibles errores utilizando Biome.

- **`bun run format`**:
  - Formatea automáticamente todo el código del proyecto según las reglas definidas en la configuración de Biome.
