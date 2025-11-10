# Demo de PostMessage - TabManager

## 🎯 Descripción

Este demo muestra todas las funcionalidades del sistema de comunicación PostMessage implementado en la Fase 3 del TabManager.

## 🚀 Cómo Ejecutar el Demo

```bash
# Desde la raíz del proyecto
bun run dev
```

Luego abre http://localhost:5173 en tu navegador.

## 📡 Funcionalidades Disponibles

### 1. **Panel de Messaging** (Sidebar Izquierdo)

El panel de messaging incluye:

#### **Envío de Mensajes**
- **Target Tab:** Selecciona la tab destino (incluye tabs virtualizadas)
- **Message Type:** Tipo de mensaje a enviar
- **Payload:** JSON con datos del mensaje

#### **Quick Messages (Botones Rápidos)**
- **Ping:** Envía un PING para verificar conexión
- **Update Token:** Simula actualización de token de autenticación
- **Send Data:** Envía datos al iframe

#### **Mensajes Recibidos**
- Muestra los últimos 10 mensajes recibidos desde los iframes
- Incluye tipo, tab, timestamp y payload

#### **Connection Status**
- 🟢 Verde: Tab conectada (respondió con READY)
- 🔴 Rojo: Tab no conectada
- 🔒 Indica tab bloqueada (no se puede virtualizar)
- 📬 Muestra mensajes encolados para tabs virtualizadas

---

### 2. **Aplicación Mock: Facturación**

Dentro del iframe de Facturación encontrarás botones de testing:

#### **Botones Disponibles:**
- **🔒 Lock Tab:** Bloquea la tab (previene virtualización/sleeping)
- **🔓 Unlock Tab:** Desbloquea la tab
- **📥 Request Data:** Solicita datos al layout principal
- **⚠️ Send Error:** Envía un mensaje de error

---

## 🧪 Escenarios de Prueba

### **Escenario 1: Comunicación Básica**

1. Abre el módulo de "Facturación"
2. En el panel de messaging, selecciona la tab "Facturación"
3. Selecciona tipo de mensaje: `PING`
4. Click en "Send Message"
5. **Resultado esperado:** La tab responde con `PONG` (aparece en "Received Messages")

---

### **Escenario 2: Actualización de Token**

1. Abre cualquier módulo
2. Click en "Update Token" (Quick Message)
3. **Resultado esperado:**
   - El iframe recibe el token
   - Muestra un alert con el nuevo token
   - Aparece en "Received Messages" si el iframe responde

---

### **Escenario 3: Lock/Unlock de Tab**

1. Abre el módulo de "Facturación"
2. Dentro del iframe, click en "🔒 Lock Tab"
3. **Resultado esperado:**
   - Alert: "Tab bloqueada"
   - En Connection Status aparece el badge 🔒
   - La tab NO se puede virtualizar (aunque esté inactiva)
4. Click en "🔓 Unlock Tab"
5. **Resultado esperado:**
   - Alert: "Tab desbloqueada"
   - Desaparece el badge 🔒

---

### **Escenario 4: Auto-Restauración de Tab Virtualizada**

**Requisitos:** Habilitar virtualización en el VirtualizationPanel

1. Abre 3 tabs (Facturación, Inventario, Clientes)
2. Configura virtualización con `Max Active Tabs: 2`
3. Activa diferentes tabs hasta que una se virtualice (ícono ☁️)
4. En el panel de messaging, selecciona la tab virtualizada
5. Envía cualquier mensaje (ej: PING)
6. **Resultado esperado:**
   - La tab se devirtualiza automáticamente (☁️ → 🔵)
   - El mensaje se encola
   - Una vez cargado el iframe, se envía el mensaje
   - Aparece "✅ Sent (queued) (tab restored)"

---

### **Escenario 5: Cola de Mensajes**

1. Configura virtualización: `Max Active Tabs: 1`
2. Abre 3 tabs
3. Activa la tab 1 (las otras 2 se virtualizan)
4. Envía 3 mensajes a la tab 2 (virtualizada):
   - PING
   - UPDATE_TOKEN
   - SEND_DATA
5. **Resultado esperado:**
   - Los 3 mensajes se encolan
   - En Connection Status: "📬 3 queued"
6. Activa la tab 2
7. **Resultado esperado:**
   - La tab se devirtualiza
   - Los 3 mensajes encolados se envían automáticamente
   - Desaparece el badge "📬"

---

### **Escenario 6: Envío de Error desde Iframe**

1. Abre "Facturación"
2. Dentro del iframe, click en "⚠️ Send Error"
3. **Resultado esperado:**
   - Mensaje de tipo ERROR aparece en "Received Messages"
   - Incluye código de error y stack trace

---

### **Escenario 7: Request Data**

1. Abre "Facturación"
2. Dentro del iframe, click en "📥 Request Data"
3. **Resultado esperado:**
   - Mensaje REQUEST_DATA aparece en "Received Messages"
   - Incluye dataType: "invoices" y params

---

## 📋 Tipos de Mensajes Soportados

### **Layout → Iframe:**
- `INIT` - Inicialización con config y token
- `UPDATE_TOKEN` - Actualizar auth token
- `SEND_DATA` - Enviar datos a la app
- `PING` - Verificar conexión
- `CAPTURE_STATE` - Solicitar metadata antes de virtualizar
- `RESTORE_STATE` - Restaurar metadata después de devirtualizar

### **Iframe → Layout:**
- `READY` - Iframe listo (enviado al cargar)
- `PONG` - Respuesta a PING
- `REQUEST_DATA` - Solicitar datos al layout
- `ERROR` - Reportar error
- `LOCK_TAB` - Bloquear tab (previene virtualización)
- `UNLOCK_TAB` - Desbloquear tab

---

## 🔍 Debugging

### **Console Logs**

Abre las DevTools (F12) para ver:

```javascript
// Mensajes del TabManager
[IFrameMessaging] Received: {...}
[IFrameMessaging] Sent: {...}

// Mensajes del iframe
[Facturación] Received: {...}
[Facturación] Sent to parent: {...}
```

### **Zustand DevTools**

Si tienes Redux DevTools instalado:
1. Abre DevTools
2. Tab "Redux"
3. Podrás ver:
   - `lockedTabs` - Set de tabs bloqueadas
   - Todas las acciones del store

---

## 🎨 Indicadores Visuales

- **🟢 Verde** - Tab conectada (ha respondido con READY)
- **🔴 Rojo** - Tab no conectada
- **🔒 Lock Badge** - Tab bloqueada (inmune a virtualización)
- **📬 Queue Badge** - Mensajes encolados (tab virtualizada)
- **☁️ Cloud Icon** - Tab virtualizada
- **💤 Sleep Icon** - Tab dormida
- **🔵 Active** - Tab activa

---

## 📊 Estados de Tab y Messaging

| Estado Tab | Puede Recibir | Comportamiento |
|-----------|---------------|----------------|
| **Active** | ✅ Inmediato | Mensaje llega directamente |
| **Sleeping** | ✅ Inmediato | Iframe en DOM, recibe mensaje |
| **Virtualized** | ⚠️ Con delay | Tab se devirtualiza, mensaje se encola |
| **Locked** | ✅ Inmediato | No se puede virtualizar |

---

## ⚡ Características Avanzadas

### **Auto-Restauración**
- Cuando envías un mensaje a una tab virtualizada
- El sistema automáticamente la devirtualiza
- Los mensajes se encolan hasta que el iframe cargue
- Todo es transparente para el consumidor

### **Validación de Origen**
- Por defecto acepta todos los orígenes (`*`)
- En producción debería configurarse:
```typescript
const messaging = useIFrameMessaging({
  config: {
    allowedOrigins: ['https://app.example.com']
  }
})
```

### **Reintentos con Backoff**
- Máximo 3 reintentos por defecto
- Backoff exponencial (100ms, 1s, 2s, 5s)
- Timeout de 5 segundos por mensaje

---

## 🐛 Problemas Comunes

### **"No tab selected"**
- Asegúrate de tener al menos una tab abierta
- Selecciona la tab en el dropdown

### **"Origin not allowed"**
- Verifica que el origen del iframe esté en `allowedOrigins`
- En desarrollo, usa `['*']`

### **Mensajes no se reciben**
- Verifica que el iframe haya enviado READY
- Chequea que el tab esté conectado (🟢)
- Revisa la consola por errores

### **Tab no se devirtualiza**
- Verifica que `enableAutoRestore: true` en config
- Chequea que la tab no esté bloqueada permanentemente

---

## 📝 Notas

- Los mensajes persisten solo durante la sesión
- Las tabs bloqueadas previenen virtualización, pero no sleeping
- La cola tiene límite de 50 mensajes por tab
- Los mensajes expiran después de 1 minuto en cola

---

## 🔗 Recursos

- [Documentación de postMessage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
- [CLAUDE.md](../CLAUDE.md) - Guía completa del proyecto
- [Fase 3: Implementación](../docs/fase3-messaging.md)

---

**Última actualización:** 2025-01-10
**Versión TabManager:** 0.1.0 (Fase 3 Completa)
