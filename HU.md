# Historia de Usuario - TabManager Library

## Información General

**Proyecto:** TabManager - Biblioteca de React para gestión de pestañas con iframes
**Cliente:** SITIC (Sistema Integral de Tecnología e Información Corporativa)
**Versión:** 0.1.0
**Fecha:** Octubre 2025
**Tecnologías:** React 19.1.1, TypeScript, Vite, Bun, SiticTheme

---

## Contexto del Negocio

SITIC está desarrollando un sistema empresarial principal que integra múltiples módulos independientes (facturación, inventario, clientes, reportes, recursos humanos, etc.). Cada módulo es una aplicación web distribuida que corre en su propio puerto/servidor pero dentro de la misma infraestructura.

### Desafío Principal

Los usuarios necesitan trabajar simultáneamente con múltiples módulos del sistema, alternando entre ellos de forma frecuente. La solución tradicional de abrir múltiples ventanas del navegador o pestañas nativas resulta en:

- **Pérdida de contexto:** Difícil mantener el flujo de trabajo entre aplicaciones
- **Desorganización:** Pestañas mezcladas con otras aplicaciones web
- **Falta de persistencia:** Estado perdido al cerrar pestañas accidentalmente
- **Sin comunicación:** Módulos aislados sin forma de compartir información
- **Rendimiento degradado:** 15-20 aplicaciones activas consumen demasiada memoria

### Solución Propuesta

Crear una biblioteca React que gestione las aplicaciones distribuidas dentro de un layout principal usando un sistema de pestañas con iframes, permitiendo:

- Hasta 20 pestañas simultáneas con gestión inteligente de recursos
- Organización visual mediante drag & drop
- Vistas divididas para comparar datos entre módulos
- Comunicación bidireccional entre layout y aplicaciones
- Persistencia de estado y configuraciones
- Optimización de rendimiento mediante virtualización

---

## Historias de Usuario

### Epic 1: Gestión Básica de Pestañas

#### HU-001: Abrir Módulo en Pestaña
**Como** usuario del sistema SITIC
**Quiero** abrir cualquier módulo del sistema en una nueva pestaña
**Para** acceder a su funcionalidad sin perder el contexto de mis otras pestañas abiertas

**Criterios de Aceptación:**
- Puedo hacer clic en un módulo del menú y se abre en nueva pestaña
- La pestaña muestra el título del módulo
- La pestaña muestra el ícono representativo del módulo
- El iframe carga la URL del módulo correctamente
- Se muestra un indicador de carga mientras el módulo se carga
- Si hay error al cargar, se muestra mensaje claro con opción de reintentar
- La nueva pestaña se activa automáticamente
- Máximo 20 pestañas simultáneas (configurable)

**Diseño Técnico:**
```typescript
// Consumer usage
const { openTab } = useTabManagerContext()
const moduleId = openTab('http://localhost:3001/facturacion', 'Facturación', '💰')
```

---

#### HU-002: Cambiar entre Pestañas
**Como** usuario
**Quiero** cambiar fácilmente entre las pestañas que tengo abiertas
**Para** alternar entre diferentes módulos según mi flujo de trabajo

**Criterios de Aceptación:**
- Puedo hacer clic en una pestaña para activarla
- Solo una pestaña está activa a la vez
- La pestaña activa tiene indicador visual destacado
- Las pestañas inactivas se atenúan visualmente
- Puedo usar `Ctrl+Flecha Izquierda/Derecha` para navegar
- Puedo usar gestos de deslizamiento en móvil
- El cambio entre pestañas es instantáneo (sin recarga)
- Las pestañas inactivas entran en modo "sleeping" automáticamente

**Diseño Técnico:**
```typescript
// Sleeping automático al cambiar
useEffect(() => {
  if (!isActive && !tab.sleeping && !tab.virtualized) {
    updateTab(tab.id, { sleeping: true })
  }
}, [isActive])
```

---

#### HU-003: Cerrar Pestañas
**Como** usuario
**Quiero** cerrar pestañas que ya no necesito
**Para** mantener mi espacio de trabajo organizado

**Criterios de Aceptación:**
- Puedo hacer clic en botón "×" de cada pestaña para cerrarla
- Puedo usar `Ctrl+Alt+W` para cerrar pestaña activa
- Si cierro la pestaña activa, se activa automáticamente la siguiente
- Las pestañas cerradas se guardan en historial de sesión
- Puedo reabrir pestañas cerradas desde el historial
- El historial mantiene hasta 50 pestañas cerradas (configurable)
- Al cerrar todas las pestañas, se muestra mensaje de estado vacío

---

#### HU-004: Fijar Pestañas Importantes
**Como** usuario
**Quiero** fijar las pestañas que uso más frecuentemente
**Para** que permanezcan disponibles y no se cierren accidentalmente

**Criterios de Aceptación:**
- Puedo hacer clic derecho en pestaña y seleccionar "Fijar"
- Las pestañas fijadas tienen indicador visual (📌)
- Las pestañas fijadas aparecen primero en la lista
- Las pestañas fijadas no se cierran con "Cerrar todo"
- Las pestañas fijadas persisten entre sesiones (localStorage)
- Las pestañas fijadas pueden ser inmunes a virtualización (configurable)
- Puedo desfijar una pestaña con el mismo menú contextual

---

### Epic 2: Sistema de Tres Estados y Optimización

#### HU-005: Modo Sleeping para Pestañas Inactivas
**Como** usuario
**Quiero** que las pestañas inactivas consuman menos recursos
**Para** que el sistema funcione fluidamente incluso con muchas pestañas abiertas

**Criterios de Aceptación:**
- Las pestañas inactivas entran automáticamente en modo "sleeping"
- En modo sleeping, el iframe permanece en DOM pero oculto (`display: none`)
- El navegador pausa automáticamente JavaScript del iframe (dependiente del navegador)
- La pestaña muestra ícono de reloj (🕐) cuando está sleeping
- Al activar una pestaña sleeping, se restaura instantáneamente
- No hay recarga del módulo al despertar
- El estado interno del módulo se preserva

**Diseño Técnico:**
```typescript
// Visual indicator
.tab--sleeping {
  opacity: 0.4;
  filter: grayscale(0.5);
}

.tabIcon::before {
  content: '🕐'; // Clock icon overlay
}
```

---

#### HU-006: Virtualización de Pestañas Inactivas
**Como** usuario con 15-20 pestañas abiertas
**Quiero** que las pestañas inactivas por más de 10 minutos se virtualicen
**Para** reducir significativamente el consumo de memoria del navegador

**Criterios de Aceptación:**
- Después de 10 minutos de inactividad (configurable), la pestaña se virtualiza automáticamente
- Antes de virtualizar, se captura:
  - URL actual del iframe
  - Posición de scroll (si es accesible)
  - Screenshot/thumbnail para el Tab Manager
  - Metadata enviada por la aplicación vía postMessage
- El iframe se destruye completamente del DOM
- La pestaña muestra ícono de nube (☁️) cuando está virtualizada
- Al activar una pestaña virtualizada, se recrea el iframe automáticamente
- Se muestra indicador de carga durante la restauración
- Se restaura la posición de scroll después de cargar
- Se envía metadata guardada de vuelta a la aplicación

**Inmunidad a Virtualización:**
- La pestaña actualmente activa nunca se virtualiza
- Pestañas en split view visible nunca se virtualizan
- Pestañas fijadas pueden ser inmunes (si `excludePinned: true`)
- Pestañas con "lock" del Session Service Context nunca se virtualizan

**Configuración:**
```typescript
<TabManager
  config={{
    virtualization: {
      enabled: true,
      inactivityTimeout: 600000, // 10 min
      maxActiveTabs: 10,
      excludePinned: true,
      captureScreenshot: true
    }
  }}
/>
```

---

#### HU-007: Límite de Pestañas con Alertas
**Como** administrador del sistema
**Quiero** limitar el número de pestañas que un usuario puede abrir
**Para** evitar degradación de rendimiento y confusión

**Criterios de Aceptación:**
- El límite por defecto es 20 pestañas (configurable)
- Al llegar a 75% del límite (15 pestañas), se muestra toast de advertencia
- Al llegar a 100% del límite, se bloquea la creación de nuevas pestañas
- Se muestra modal explicando que debe cerrar pestañas antes de abrir nuevas
- El modal sugiere cerrar pestañas inactivas o usar Tab Manager para organizar
- El consumidor puede configurar el límite según sus necesidades

---

### Epic 3: Vistas Divididas (Split View)

#### HU-008: Crear Vista Dividida
**Como** usuario
**Quiero** ver dos o más módulos lado a lado
**Para** comparar información o trabajar con datos relacionados simultáneamente

**Criterios de Aceptación:**
- Puedo arrastrar una pestaña al borde derecho de la pantalla para crear split view
- Puedo usar `Ctrl+Alt+Flecha Derecha/Izquierda` para crear splits
- La pantalla se divide verticalmente en dos paneles
- Cada panel puede tener su propio conjunto de pestañas
- Solo puedo ver las pestañas del panel activo en el TabHeader
- Los paneles son redimensionables arrastrando el divisor central
- El tamaño de los paneles se guarda en la configuración del split view

**Límites Responsivos:**
- Móvil (xs-sm): Split view deshabilitado
- Tablet/Desktop (md-xl): Máximo 2 paneles
- Ultra-wide (2xl): Máximo 3 paneles

---

#### HU-009: Fijar Configuración de Split View
**Como** usuario avanzado
**Quiero** guardar mis configuraciones de split view favoritas
**Para** recrearlas rápidamente cuando las necesite

**Criterios de Aceptación:**
- Puedo hacer clic en "Fijar split view" desde el Tab Manager
- Las configuraciones fijadas se guardan en localStorage
- Puedo asignar un nombre a cada configuración fijada
- Puedo recrear una configuración fijada con un clic
- Las configuraciones incluyen: qué pestañas, en qué orden, y tamaño de paneles
- Puedo eliminar configuraciones fijadas que ya no uso

---

### Epic 4: Comunicación entre Layout y Aplicaciones

#### HU-010: Enviar Mensajes a Módulos
**Como** desarrollador del layout principal
**Quiero** enviar mensajes a los módulos cargados en iframes
**Para** pasarles información como tokens de autenticación o datos contextuales

**Criterios de Aceptación:**
- Puedo usar `sendMessage(tabId, message)` desde el layout
- Los mensajes se envían vía `window.postMessage` con validación de origen
- Solo se aceptan orígenes en la whitelist configurada
- Los mensajes tienen formato validado: `{ type: string, ...data }`
- Si el módulo está virtualizado, se encola el mensaje
- Al restaurar la pestaña virtualizada, se envían los mensajes encolados
- Hay timeout y retry mechanism para mensajes críticos

**Ejemplo de Uso:**
```typescript
// Layout enviando token al módulo
tabManager.sendMessage(tabId, {
  type: 'AUTH_TOKEN_UPDATE',
  token: newJWTToken,
  expiresAt: timestamp
})

// Módulo recibiendo
window.addEventListener('message', (event) => {
  if (event.data.type === 'AUTH_TOKEN_UPDATE') {
    updateAuthToken(event.data.token)
  }
})
```

---

#### HU-011: Recibir Mensajes desde Módulos
**Como** desarrollador del layout
**Quiero** recibir mensajes desde los módulos
**Para** que me notifiquen eventos importantes o soliciten acciones

**Criterios de Aceptación:**
- Los módulos pueden usar `window.parent.postMessage()` para enviar mensajes
- El layout valida el origen del mensaje contra whitelist
- El layout valida el formato del mensaje
- Puedo registrar handlers para diferentes tipos de mensajes
- Los mensajes inválidos se loguean pero no bloquean el sistema

**Casos de Uso:**
- Módulo notifica que necesita refrescar datos
- Módulo indica que tiene cambios sin guardar (prevenir sleeping)
- Módulo solicita "lock" para evitar virtualización
- Módulo envía metadata antes de ser virtualizado

---

### Epic 5: Tab Manager Modal - Gestión Visual

#### HU-012: Abrir Tab Manager Modal
**Como** usuario
**Quiero** ver todas mis pestañas en una vista de cuadrícula
**Para** gestionar, organizar y encontrar pestañas fácilmente

**Criterios de Aceptación:**
- Puedo usar `Ctrl+Alt+Y` para abrir el Tab Manager
- Se muestra modal a pantalla completa con grid de tarjetas
- Cada tarjeta muestra:
  - Thumbnail/screenshot del módulo (o ícono de fallback)
  - Título de la pestaña
  - Estado visual (activa/sleeping/virtualizada)
  - Indicador de pestaña fijada
  - Acciones: cerrar, fijar/desfijar, renombrar, recargar
- Las split views se muestran como tarjetas divididas
- Puedo buscar/filtrar pestañas por título
- Puedo ordenar por: más recientes, alfabético, tipo

---

#### HU-013: Reorganizar Pestañas con Drag & Drop
**Como** usuario
**Quiero** reorganizar mis pestañas arrastrándolas
**Para** tener un orden personalizado según mi flujo de trabajo

**Criterios de Aceptación:**
- Puedo arrastrar pestañas en el TabHeader para reordenarlas
- Puedo arrastrar pestañas en el Tab Manager modal
- Mientras arrastro, se muestra preview visual de la nueva posición
- Puedo arrastrar una pestaña a un borde para crear split view
- Puedo arrastrar al fondo del modal para cerrar la pestaña
- Funciona tanto con mouse como con touch en dispositivos móviles
- Usa Pragmatic Drag & Drop de Atlassian para la implementación

---

### Epic 6: Persistencia y Recuperación

#### HU-014: Historial de Pestañas Cerradas
**Como** usuario
**Quiero** recuperar pestañas que cerré accidentalmente
**Para** no perder mi trabajo o contexto

**Criterios de Aceptación:**
- Las pestañas cerradas se guardan en sessionStorage
- El historial mantiene hasta 50 pestañas (configurable)
- Puedo ver el historial en el Tab Manager modal
- Puedo hacer clic para reabrir una pestaña cerrada
- Las pestañas incluyen: URL, título, ícono, timestamp de cierre
- El historial se borra al cerrar el navegador (sessionStorage)

---

#### HU-015: Pestañas Fijadas Persistentes
**Como** usuario frecuente
**Quiero** que mis pestañas fijadas persistan entre sesiones
**Para** no tener que configurarlas cada vez que abro el sistema

**Criterios de Aceptación:**
- Las pestañas fijadas se guardan en localStorage
- Al cargar el sistema, se recrean automáticamente las pestañas fijadas
- Solo se guarda: URL, título, ícono, configuración
- No se guarda el estado interno del módulo (se recarga fresco)
- Puedo desactivar esta funcionalidad en la configuración

---

### Epic 7: Accesibilidad y UX

#### HU-016: Atajos de Teclado
**Como** usuario power user
**Quiero** usar atajos de teclado para todas las acciones comunes
**Para** trabajar más eficientemente sin usar el mouse

**Criterios de Aceptación:**
- `Ctrl+Alt+T` - Crear nueva pestaña
- `Ctrl+Alt+W` - Cerrar pestaña activa
- `Ctrl+Flecha Izquierda/Derecha` - Navegar entre pestañas
- `Ctrl+Alt+Y` - Abrir Tab Manager modal
- `Ctrl+Alt+Flecha Derecha` - Crear split view a la derecha
- `Ctrl+Alt+Flecha Izquierda` - Crear split view a la izquierda
- Todos los atajos son configurables por el consumidor
- Los atajos se muestran en tooltips y ayuda

---

#### HU-017: Soporte de Dark Mode
**Como** usuario que trabaja de noche
**Quiero** que el TabManager soporte modo oscuro
**Para** reducir la fatiga visual

**Criterios de Aceptación:**
- El consumidor controla el tema vía atributo `data-theme`
- Todos los colores usan variables CSS de SiticTheme
- Los colores se invierten automáticamente en dark mode
- Los screenshots/thumbnails mantienen sus colores originales
- Las transiciones entre temas son suaves (300ms)
- No requiere configuración adicional del consumidor

---

#### HU-018: Soporte Responsivo
**Como** usuario móvil
**Quiero** usar el TabManager en mi tablet o teléfono
**Para** acceder al sistema desde cualquier dispositivo

**Criterios de Aceptación:**
- Móvil (xs-sm):
  - Pestañas se pueden deslizar horizontalmente
  - Split view deshabilitado
  - Gestos de swipe para cambiar pestañas
  - Tab Manager modal optimizado para touch
- Tablet (md):
  - Hasta 2 paneles en split view
  - TabHeader con scroll horizontal
  - Botones más grandes para touch
- Desktop (lg+):
  - Funcionalidad completa
  - Hasta 3 paneles en ultra-wide

---

### Epic 8: Seguridad

#### HU-019: Validación de Orígenes
**Como** administrador de seguridad
**Quiero** que solo módulos autorizados puedan comunicarse vía postMessage
**Para** prevenir ataques XSS y inyección de código

**Criterios de Aceptación:**
- Cada pestaña tiene whitelist de orígenes permitidos
- Los mensajes de orígenes no autorizados se rechazan
- Los rechazos se loguean para auditoría
- Por defecto, solo se acepta `http://localhost:*` en desarrollo
- En producción, whitelist debe ser explícita
- El consumidor configura la whitelist global y por pestaña

---

#### HU-020: Atributos de Sandbox en IFrames
**Como** administrador de seguridad
**Quiero** controlar qué permisos tienen los iframes
**Para** limitar el acceso a APIs peligrosas del navegador

**Criterios de Aceptación:**
- Cada pestaña puede tener atributo `sandbox` personalizado
- Por defecto: `allow-scripts allow-same-origin`
- Puedo agregar: `allow-forms`, `allow-popups`, `allow-modals`, etc.
- La configuración se valida antes de aplicar
- Configuración incorrecta muestra advertencia en consola

---

## Arquitectura de la Solución

### Estructura de Componentes

```
TabManager (Componente Principal)
├── TabManagerContext (Provider de estado global)
├── TabHeader (Barra de pestañas superior)
│   ├── Tab (Componente individual de pestaña)
│   │   └── TabIcon (Indicadores visuales de estado)
│   └── NewTabButton (Botón para crear pestaña)
├── TabPanel (Contenedor de contenido)
│   └── IFrameWrapper (Envoltorio de cada iframe)
│       └── useIFrameLifecycle (Gestión de ciclo de vida)
├── SplitView (Vista dividida)
│   ├── SplitViewResizer (Divisor redimensionable)
│   └── TabPanel (para cada panel)
└── TabManagerModal (Modal de gestión)
    ├── TabCard (Tarjeta de pestaña)
    ├── SplitViewCard (Tarjeta de split view)
    └── TabRenameModal (Modal para renombrar)
```

### Hooks Principales

```typescript
useTabManager()           // Estado y operaciones centrales
useTabVirtualization()    // Lógica de virtualización
useInactivityTracker()    // Rastreo de inactividad
useIFrameMessaging()      // Comunicación postMessage
useKeyboardShortcuts()    // Atajos de teclado
useTabDragDrop()          // Drag & drop
useBreakpoint()           // Detección de breakpoint
```

### Utilidades

```typescript
// Captura y restauración de estado
captureTabState(iframeElement)
restoreTabState(iframeElement, savedState)
generateScreenshot(iframeElement)

// Persistencia
saveToSessionStorage(key, data)
loadFromSessionStorage(key)
saveToPinnedTabs(tabs)
loadPinnedTabs()

// Virtualización
virtualizationManager.shouldVirtualize(tab)
priorityCalculator.calculatePriority(tab)
```

---

## Flujo de Estados

### Ciclo de Vida de una Pestaña

```
[CREACIÓN]
   ↓
[ACTIVE] ←──────────────────┐
   ↓                         │
(Usuario cambia de pestaña)  │
   ↓                         │
[SLEEPING]                   │
   ↓                         │
(10 min de inactividad)      │
   ↓                         │
[VIRTUALIZED]                │
   ↓                         │
(Usuario activa pestaña)     │
   └─────────────────────────┘
```

### Estados y Transiciones

| Estado | iframe en DOM | JavaScript | Visible | Memoria |
|--------|---------------|------------|---------|---------|
| **ACTIVE** | ✅ Sí | ✅ Ejecutando | ✅ Visible | 🔴 Alta |
| **SLEEPING** | ✅ Sí | ⚠️ Pausado* | ❌ Oculto | 🟡 Media |
| **VIRTUALIZED** | ❌ No | ❌ Detenido | ❌ Destruido | 🟢 Baja |

*Depende del navegador

---

## Métricas de Éxito

### Técnicas
- ✅ Tiempo de cambio entre pestañas < 50ms
- ✅ Tiempo de restauración desde virtualizado < 2s
- ✅ Reducción de memoria del 60% con 15 pestañas (10 virtualizadas)
- ✅ 100% de tests unitarios para hooks críticos
- ✅ 80% de cobertura de código general
- ✅ 0 errores de TypeScript en modo strict
- ✅ 0 warnings de Biome críticos

### UX
- ✅ Usuarios pueden gestionar 15-20 pestañas sin lag
- ✅ 95% de usuarios encuentran pestañas en <5 segundos usando Tab Manager
- ✅ 80% de usuarios usan split view semanalmente
- ✅ 0 pérdida de datos por virtualización incorrecta
- ✅ Soporte completo en Chrome, Firefox, Edge, Safari

---

## Casos de Uso Reales

### Caso 1: Contador trabajando en cierre mensual
María (contadora) necesita:
- Módulo de Facturación (verificar facturas del mes)
- Módulo de Inventario (validar movimientos)
- Módulo de Reportes (generar balance)
- Vista dividida: Facturas + Reportes para comparar

**Flujo:**
1. Abre las 3 pestañas al inicio del día
2. Fija las pestañas para que persistan
3. Crea split view con Facturas + Reportes
4. Alterna entre pestañas según necesidad
5. Las pestañas inactivas se virtualizan después de 10min
6. Al final del día, cierra el navegador
7. Al día siguiente, las pestañas fijadas se recrean automáticamente

---

### Caso 2: Gerente de ventas revisando reportes
Juan (gerente) necesita:
- 5 módulos de Reportes diferentes (por vendedor)
- Comparar métricas entre vendedores
- Tomar decisiones basadas en datos

**Flujo:**
1. Abre 5 pestañas de reportes
2. Usa Tab Manager modal para ver thumbnails de todos
3. Reorganiza pestañas por prioridad (drag & drop)
4. Crea split view para comparar 2 vendedores
5. Las pestañas inactivas se virtualizan automáticamente
6. Rendimiento fluido a pesar de 5 reportes complejos
7. Usa atajos de teclado para navegar rápidamente

---

### Caso 3: Soporte técnico atendiendo tickets
Laura (soporte) necesita:
- Módulo de Tickets (cola de atención)
- Módulo de Clientes (datos de contacto)
- Módulo de Inventario (verificar stock)
- Módulo de Facturación (historial de compras)

**Flujo:**
1. Mantiene 4 módulos abiertos todo el día
2. Fija todas las pestañas
3. Cambia entre ellas constantemente (cada 2-3 min)
4. Las pestañas nunca se virtualizan por la actividad frecuente
5. Usa split view para ver Cliente + Ticket simultáneamente
6. Recibe notificaciones de nuevos tickets vía postMessage

---

## Riesgos y Mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Cross-origin impide captura de screenshot | Alta | Medio | Usar íconos de fallback, documentar limitación |
| Navegadores no pausan JS en sleeping | Media | Bajo | Virtualización forzada si memoria excede límite |
| Pérdida de estado al virtualizar | Media | Alto | Captura robusta, metadata de aplicación, tests exhaustivos |
| Latencia en restauración | Media | Medio | Precargar pestañas probables, cache de recursos |
| Conflictos de postMessage | Baja | Alto | Validación estricta de origen y formato |

---

## Roadmap de Implementación

### Fase 0: Setup (Días 1-2) ✅ COMPLETADO
- Configuración de TypeScript, Vite, Bun, Biome
- Configuración de SiticTheme local
- Tipos base y documentación

### Fase 1: Core Components (Días 3-6) 🔄 EN PROGRESO
- TabManager + Context
- TabPanel + IFrameWrapper
- Tab + TabHeader
- Captura de estado

### Fase 2: Tab Management Logic (Días 7-9)
- useTabManager completo
- Virtualización automática
- Límites y alertas

### Fase 3: Communication (Días 10-11)
- PostMessage con validación
- Cola de mensajes para virtualizados

### Fase 4: Split View (Días 12-14)
- Componentes de split view
- Redimensionamiento
- Persistencia de configuraciones

### Fase 5: Drag & Drop (Días 15-17)
- Integración Pragmatic DnD
- Drop zones
- Soporte touch

### Fase 6: Tab Manager Modal (Días 18-20)
- Grid de thumbnails
- Acciones por pestaña
- Búsqueda y filtros

### Fase 7: Advanced Features (Días 21-22)
- Keyboard shortcuts
- Swipe gestures
- Dark mode

### Fase 8: Polish (Días 23-24)
- Animaciones
- Error boundaries
- Toasts

### Fase 9: Demo & Docs (Días 25-27)
- App demo completa
- Storybook
- Docusaurus

### Fase 10: Build & CI/CD (Día 28)
- Build optimizado
- Drone CI
- Publicación en Gitea

---

## Conclusión

TabManager es una biblioteca crítica para el ecosistema SITIC que permite a los usuarios trabajar eficientemente con múltiples aplicaciones distribuidas. El sistema de tres estados (Active, Sleeping, Virtualized) garantiza un balance óptimo entre experiencia de usuario y rendimiento del sistema.

La biblioteca está diseñada siguiendo principios de programación funcional, separación de responsabilidades, y máxima testabilidad, asegurando mantenibilidad a largo plazo.

---

**Aprobaciones Requeridas:**
- [ ] Product Owner (Funcionalidad y UX)
- [ ] Arquitecto de Software (Diseño técnico)
- [ ] Security Officer (Validaciones y sandbox)
- [ ] QA Lead (Criterios de aceptación)

**Stakeholders:**
- Equipo de Desarrollo SITIC
- Usuarios Finales (Contadores, Gerentes, Soporte)
- Administradores de Sistema
- Equipo de Infraestructura
