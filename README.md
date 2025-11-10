# TabManager

**Librería React para Gestión de Tabs con IFrames y Split View**

[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/sitic/tab-manager)
[![License](https://img.shields.io/badge/license-Private-red.svg)]()

## Descripción

TabManager es una librería React empresarial diseñada para gestionar múltiples aplicativos distribuidos dentro de una misma aplicación web mediante tabs con iframes. Proporciona funcionalidades avanzadas como **sistema inteligente de tres estados** (Active, Sleeping, Virtualized), split view, drag & drop, persistencia de estado, y comunicación bidireccional entre aplicativos.

### Caso de Uso Principal

Esta librería fue diseñada para el proyecto principal de SITIC, un sistema web empresarial que integra múltiples módulos independientes (facturación, inventario, clientes, reportes, etc.). Cada módulo es un aplicativo distribuido con su propia URL que se carga en un iframe dentro de tabs gestionadas por TabManager.

## Características Principales

### 🎯 Gestión Avanzada de Tabs con Sistema de Tres Estados

- **Hasta 20 tabs simultáneas** con límite configurable
- **Sistema de 3 Estados Inteligente**:
  - 🟢 **Active**: Tab visible y completamente funcional
  - 🟡 **Sleeping**: Tab oculta (`display: none`), iframe en DOM pero pausado
  - ☁️ **Virtualized**: Tab destruida del DOM, estado capturado para restauración posterior
- **Virtualización configurable** con timeout de inactividad (default: 10 min)
- **Límite de tabs activas** en DOM simultáneamente (configurable)
- **Captura automática de estado**: URL, scroll, screenshot, metadata
- **Restauración transparente** al reactivar tabs virtualizadas
- **Tabs pinneadas** para módulos frecuentes (inmunes a virtualización)
- **Historial de tabs cerradas** durante la sesión
- **Indicadores visuales** por estado: reloj (sleeping), nube (virtualized), spinner (loading)

### 📱 Split View Responsive

- **2 paneles** en pantallas medianas/grandes
- **3 paneles** en ultra-wide screens (2xl)
- **Deshabilitado en mobile** automáticamente
- **Redimensionamiento libre** mediante divisores arrastrables
- **Split views pinneados** para layouts frecuentes

### 🎨 Drag & Drop Completo

- **Reordenar tabs** en el header
- **Crear split views** arrastrando a bordes
- **Gestión visual** mediante Tab Manager modal
- **Touch support** para dispositivos móviles
- **Powered by Pragmatic Drag & Drop** de Atlassian

### 💬 Comunicación PostMessage

- **Bidireccional** entre layout y aplicativos
- **Validación de origen** para seguridad
- **Sistema de mensajería robusto** (considerando librería separada)
- **Integración con Session Service Context** (WebSocket backend)

### ⌨️ Shortcuts Configurables

- `Ctrl+Alt+T` - Nueva tab
- `Ctrl+Alt+W` - Cerrar tab actual
- `Ctrl+Arrow` - Navegar entre tabs
- `Ctrl+Alt+Y` - Abrir Tab Manager
- `Ctrl+Alt+Arrow Right/Left` - Crear split view
- **Totalmente personalizables** por el consumidor

### 🎨 Diseño con SiticTheme

- **SiticTheme incluido** localmente en la librería (no requiere instalación separada)
- **Dark mode** automático controlado por el consumidor
- **Componentes UI** de SiticTheme como building blocks
- **Tokens CSS** disponibles para personalización avanzada
- **Breakpoints responsive**: 600px, 960px, 1280px, 1920px, 2560px
- **JavaScript utilities** re-exportadas para conveniencia

### 📊 Tab Manager (Vista de Administración)

- **Grid de thumbnails** de todas las tabs
- **Screenshots automáticos** de iframes
- **Acciones rápidas**: cerrar, pinnear, renombrar, recargar
- **Gestión de split views** visual
- **Drag & Drop** para reorganizar

## Instalación

### Desde Gitea Registry (Privado)

```bash
# Configurar registry de Gitea
echo "@sitic-web:registry=https://ferre.gitea.com/api/packages/SiticWeb/npm/" >> .npmrc

# Instalar (incluye SiticTheme integrado)
bun add @sitic-web/tab-manager
```

**Nota**: Usar `bun` en lugar de `npm` para mejor compatibilidad.

### Peer Dependencies

```json
{
  "react": "^19.0.0",
  "react-dom": "^19.0.0",
  "@sitic-web/sitic-theme": "^1.0.0"
}
```

## Uso Básico

````tsx
import { TabManager } from '@sitic-web/tab-manager'
import '@sitic-web/tab-manager/styles.css'

function App() {
  return (
    <TabManager
      config={{
        maxTabs: 20,
        defaultAllowSleep: true,
        // Configuración de virtualización (NUEVO)
        virtualization: {
          enabled: true,              // Activar virtualización
          inactivityTimeout: 600000,  // 10 minutos
          maxActiveTabs: 10,          // Máximo tabs en DOM
          excludePinned: true,        // Tabs pinned no se virtualizan
          captureScreenshot: true     // Capturar screenshot antes de virtualizar
        },
        shortcuts: {
          newTab: 'Ctrl+Alt+T',
          closeTab: 'Ctrl+Alt+W',
          navigateTabs: 'Ctrl+Arrow',
          openTabManager: 'Ctrl+Alt+Y',
          splitRight: 'Ctrl+Alt+ArrowRight',
          splitLeft: 'Ctrl+Alt+ArrowLeft'
        },
        splitView: {
          enabled: true,
          maxPanels: {
            mobile: 1,
            tablet: 2,
            desktop: 2,
            ultrawide: 3
          }
        }
      }}
      onTabOpen={(tab) => console.log("Tab abierto:", tab)}
      onTabClose={(tabId) => console.log("Tab cerrado:", tabId)}
      onTabVirtualized={(tabId) => console.log("Tab virtualizada:", tabId)}  // NUEVO
      onTabRestored={(tabId) => console.log("Tab restaurada:", tabId)}      // NUEVO
      onMessageFromTab={(tabId, message) => {
        // Manejar mensajes del iframe
        if (message.type === 'REQUEST_TOKEN') {
          // Enviar token al aplicativo
        }
        // Comunicar lock para prevenir virtualización
        if (message.type === 'SET_LOCK') {
          // Tab no será virtualizada mientras tenga lock
        }
      }}
    />
  )
}
````

## Uso Avanzado con Hooks

````tsx
import { useTabManager, useIFrameMessaging } from '@sitic-web/tab-manager'

function CustomTabInterface() {
  const {
    tabs,
    openTab,
    closeTab,
    setActiveTab,
    createSplitView
  } = useTabManager()

  const handleOpenModule = () => {
    const tabId = openTab('http://localhost:3001/facturacion', {
      title: 'Facturación',
      icon: '/icons/invoice.svg',
      pinned: false,
      config: {
        allowSleep: true,
        sandbox: 'allow-same-origin allow-scripts',
        allowedOrigins: ['http://localhost:3001']
      }
    })
  }

  return (
    <div>
      <button onClick={handleOpenModule}>Abrir Facturación</button>
      {/* Tu UI personalizada */}
    </div>
  )
}
```

## Arquitectura Técnica

### Stack Tecnológico

- **React 19** con Hooks y Context API
- **TypeScript** (strict mode)
- **Vite** para build de librería
- **Pragmatic Drag & Drop** de Atlassian
- **SiticTheme** para diseño
- **Vitest** + React Testing Library para tests

### Estructura del Proyecto

```
TabManager/
├── src/                     # Código fuente de librería
│   ├── components/          # Componentes React
│   ├── contexts/            # Context API
│   ├── hooks/               # Custom hooks
│   ├── utils/               # Utilidades
│   ├── types/               # TypeScript types
│   └── index.ts             # Export principal
├── demo/                    # Aplicación de demostración
├── docs/                    # Docusaurus
├── stories/                 # Storybook
└── tests/                   # Tests unitarios y de componentes
```

### Componentes Principales

- **TabManager** - Contenedor principal y provider de contexto
- **TabHeader** - Barra superior con tabs
- **Tab** - Tab individual con estados visuales
- **TabPanel** - Contenedor de iframe
- **IFrameWrapper** - Wrapper optimizado del iframe
- **SplitView** - Layout de múltiples paneles
- **TabManagerModal** - Vista de administración con thumbnails

### Hooks Disponibles

- `useTabManager()` - Gestión completa de tabs (CRUD, estado)
- `useIFrameMessaging()` - Comunicación postMessage
- `useTabDragDrop()` - Lógica de drag & drop
- `useKeyboardShortcuts()` - Shortcuts de teclado
- `useBreakpoint()` - Detección de breakpoint responsive
- `useSwipeGesture()` - Gestos touch en mobile

## Optimización y Performance

### Sistema de Tres Estados

TabManager implementa un sistema inteligente de gestión del ciclo de vida de tabs:

#### 🟢 Estado Active (Activo)
- Tab visible y completamente funcional
- Iframe renderizado en el DOM
- PostMessage completamente habilitado
- Usuario puede interactuar normalmente

#### 🟡 Estado Sleeping (Dormido)
- Tab oculta con `display: none`
- Iframe permanece en DOM pero pausado
- JavaScript execution pausado (browser-dependent)
- Restauración **instantánea** al reactivar
- **No consume recursos visuales**

#### ☁️ Estado Virtualized (Virtualizado)
- Tab **destruida del DOM completamente**
- Estado capturado antes de destruir:
  - URL actual del iframe
  - Posición de scroll (si es accesible)
  - Screenshot/thumbnail para Tab Manager
  - Metadata del aplicativo (vía postMessage)
- Restauración automática al reactivar
- **Ahorro significativo de memoria**

### Flujo de Transición de Estados

```
Active → (usuario cambia tab) → Sleeping → (10 min inactivo) → Virtualized
                                    ↑                                 ↓
                                    └───────── (reactivación) ────────┘
```

### Configuración de Virtualización

```typescript
virtualization: {
  enabled: true,              // Activar sistema de virtualización
  inactivityTimeout: 600000,  // 10 minutos (en milisegundos)
  maxActiveTabs: 10,          // Máximo de iframes en DOM simultáneamente
  excludePinned: true,        // Tabs pinned no se virtualizan
  captureScreenshot: true     // Capturar screenshot antes de virtualizar
}
```

### Tabs Inmunes a Virtualización

Las siguientes tabs **nunca** se virtualizan:
- ✅ Tab actualmente activa (obviamente)
- ✅ Todas las tabs en split view visible
- ✅ Tabs pinneadas (si `excludePinned: true`)
- ✅ Tabs con lock activo del Session Service Context (WebSocket)

### Captura y Restauración de Estado

**Al virtualizar (automático):**
1. Capturar URL actual del iframe
2. Intentar capturar posición de scroll (si CORS lo permite)
3. Generar screenshot para thumbnail
4. Solicitar metadata al aplicativo vía postMessage
5. Destruir iframe del DOM
6. Marcar tab como `virtualized: true`

**Al restaurar (automático):**
1. Crear nuevo iframe con URL guardada
2. Mostrar indicador de loading
3. Esperar evento `load` del iframe
4. Restaurar scroll position (si disponible)
5. Enviar metadata capturada al aplicativo
6. Marcar tab como `active: true`
7. Disparar callback `onTabRestored`

### Límites y Notificaciones

- **75% del límite de tabs**: Toast de advertencia (SiticTheme)
- **100% del límite**: Modal bloqueante
- **Límite de tabs activas excedido**: Virtualización automática de las más antiguas
- **Configuración flexible** de todos los límites

## Persistencia

### SessionStorage (Durante Sesión)

- Historial de tabs cerradas
- Estado temporal de tabs

### LocalStorage (Permanente)

- Split views pinneados
- Configuraciones de usuario
- Layout guardados

## Comunicación PostMessage

### Arquitectura de Mensajería

```tsx
// Enviar mensaje desde Layout a Aplicativo
<TabManager
  onMessageFromTab={(tabId, message) => {
    switch (message.type) {
      case 'REQUEST_TOKEN':
        // Enviar token (funciona incluso si tab está virtualizada)
        sendMessageToTab(tabId, {
          type: 'AUTH_TOKEN',
          payload: { token: authToken }
        })
        // La librería automáticamente:
        // 1. Detecta si tab está virtualizada
        // 2. Re-crea el iframe desde estado guardado
        // 3. Espera a que cargue
        // 4. Envía el mensaje
        break

      case 'DOCUMENT_LOCKED':
        // Prevenir virtualización de esta tab
        updateTab(tabId, {
          config: { allowSleep: false },
          hasLock: true  // Esta tab no se virtualizará
        })
        break

      case 'PROVIDE_METADATA':
        // Aplicativo envía metadata antes de ser virtualizado
        // La librería lo captura automáticamente
        break
    }
  }}
/>
```

### Envío a Tab Virtualizada

Cuando se intenta enviar un mensaje a una tab virtualizada:

1. ✅ **Detección automática**: La librería detecta que la tab está virtualizada
2. ✅ **Re-creación**: Se recrea el iframe desde el `savedState`
3. ✅ **Cola de mensajes**: El mensaje se pone en cola durante la carga
4. ✅ **Envío post-carga**: Una vez que el iframe carga, se envían los mensajes en cola
5. ✅ **Callback**: Se dispara `onTabRestored` cuando el proceso termina

**No requiere lógica especial del consumidor** - todo es transparente.

### Validación de Seguridad

- **Whitelist de orígenes** configurables
- **Validación de formato** de mensajes
- **Timeout y reintentos** automáticos
- **Sandbox attributes** configurables por tab
- **Validación de estado**: Mensajes solo para tabs Active o en proceso de restauración

## Responsive Design

### Breakpoints (SiticTheme)

**IMPORTANTE:** TabManager usa los breakpoints de SiticTheme:

- **xs (0-600px)**: Mobile - Split view deshabilitado, swipe gestures
- **sm (600-960px)**: Mobile landscape - Máximo 1 panel
- **md (960-1280px)**: Tablets - Máximo 2 paneles
- **lg (1280-1920px)**: Desktops - Máximo 2 paneles
- **xl (1920-2560px)**: Large desktops - Máximo 2 paneles
- **2xl (2560px+)**: Ultra-wide/4K - Máximo 3 paneles

## Accesibilidad

- ✅ **Navegación completa por teclado**
- ✅ **ARIA labels** en todos los componentes
- ✅ **Focus management** adecuado
- ✅ **Indicadores visuales** claros de estado
- ✅ **Tooltips informativos**
- ✅ **Contraste de colores** según SiticTheme

## Testing

### Coverage

- **Mínimo 80%** de cobertura general
- **100%** en hooks críticos (useTabManager, useIFrameMessaging)

### Tipos de Tests

```bash
# Tests unitarios
npm run test

# Tests con UI
npm run test:ui

# Coverage
npm run test:coverage
```

## Desarrollo

### Scripts Disponibles

```bash
# Desarrollo (demo app)
npm run dev

# Build de librería
npm run build

# Build de demo
npm run build:demo

# Tests
npm run test
npm run test:ui

# Linting
npm run lint

# Type checking
npm run typecheck

# Storybook
npm run storybook

# Docusaurus
npm run docs:start
npm run docs:build
```

### Estructura de Desarrollo

El proyecto incluye:
- **Demo App**: Para probar features durante desarrollo
- **Storybook**: Documentación visual de componentes
- **Docusaurus**: Documentación completa
- **Mock Apps**: Apps HTML simples para testing

## CI/CD

### Drone CI

Pipeline automático en Gitea:
- ✅ Lint
- ✅ Type checking
- ✅ Tests unitarios
- ✅ Build
- ✅ Publish a registry (en tags)

### Versionado Semántico

```bash
# Patch (0.1.0 -> 0.1.1)
npm run release

# Minor (0.1.0 -> 0.2.0)
npm run release:minor

# Major (0.1.0 -> 1.0.0)
npm run release:major
```

## Roadmap

### v0.1.0 (Primera Versión - Sprint Actual)

- ✅ Gestión básica de tabs
- ✅ Split view (2-3 paneles)
- ✅ Drag & Drop completo
- ✅ Tab Manager modal
- ✅ Comunicación postMessage
- ✅ Sleeping optimization
- ✅ Shortcuts configurables
- ✅ Persistencia básica

### v0.2.0 (Futuro)

- ⏳ Grupos/workspaces de tabs
- ⏳ Layouts de split view guardados
- ⏳ Build UMD para CDN
- ⏳ Animaciones avanzadas
- ⏳ Temas personalizables
- ⏳ Exportar/importar configuraciones

### v1.0.0 (Producción)

- ⏳ Documentación completa
- ⏳ Tests E2E
- ⏳ Performance audits
- ⏳ Accessibility audit completo
- ⏳ Ejemplos reales de integración

## Contribución

Este es un proyecto privado de SITIC. Para contribuir:

1. Crea una branch desde `main`
2. Desarrolla tu feature
3. Asegúrate de que los tests pasen
4. Crea un Pull Request
5. Espera review del equipo

## Soporte

Para dudas o issues:
- **Gitea Issues**: [Crear issue](https://ferre.gitea.com/SiticWeb/tab-manager/issues)
- **Equipo de Arquitectura**: Consultar vía Drone CI
- **Documentación**: [Ver docs](https://ferre.gitea.com/SiticWeb/tab-manager/docs)

## Licencia

Propiedad privada de SITIC. Todos los derechos reservados.

---

**Versión**: 0.1.0
**Última actualización**: 2025-10-30
**Mantenido por**: Equipo SITIC
