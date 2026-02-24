# State Machine Payment API

Una API REST construida en TypeScript que implementa una máquina de estados para procesamiento de pagos.

## 🚀 Iniciar el Servidor

```bash
# Compilar y ejecutar (producción)
npm run api

# O ejecutar paso a paso:
npm run build
npm start

# Desarrollo con hot reload
npm run dev
```

## 🌐 Servidor

- **URL Base:** `http://localhost:3000`
- **Puerto:** 3000 (configurable)

## 📋 Endpoints Disponibles

### 1. **Health Check**
```http
GET /health
```

**Respuesta:**
```json
{
  "status": "OK",
  "service": "State Machine API",
  "version": "1.0.0",
  "environment": "development",
  "timestamp": "2026-02-24T17:41:16.266Z"
}
```

### 2. **Procesar Pago**
```http
GET /payment/:amount
```

**Parámetros:**
- `amount` (number): Monto del pago en USD (0.01 - 10,000)

**Ejemplos:**
```bash
curl http://localhost:3000/payment/100
curl http://localhost:3000/payment/250.50
```

**Respuesta Exitosa (Simulada):**
```json
{
  "success": true,
  "amount": 100,
  "currency": "USD",
  "state": {
    "isLoading": false,
    "isSuccess": true,
    "isError": false
  },
  "message": "Payment of $100 processed successfully",
  "timestamp": "2026-02-24T17:41:38.669Z"
}
```

**Respuesta de Error (Simulada):**
```json
{
  "success": false,
  "amount": 150,
  "currency": "USD", 
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": true
  },
  "message": "Payment of $150 failed",
  "timestamp": "2026-02-24T17:41:38.669Z"
}
```

### 3. **Documentación API**
```http
GET /
```

Devuelve información sobre todos los endpoints disponibles.

### 4. **404 - Endpoint No Encontrado**
```http
GET /cualquier-ruta-inexistente
```

## ❌ Validaciones

### Monto Inválido
```bash
curl http://localhost:3000/payment/abc
# Response: 400 - "Amount must be a valid number"
```

### Monto Negativo o Cero
```bash
curl http://localhost:3000/payment/0
# Response: 400 - "Amount must be greater than 0"
```

### Monto Muy Grande  
```bash
curl http://localhost:3000/payment/15000
# Response: 400 - "Maximum amount is $10,000"
```

## 🎯 Códigos de Estado HTTP

- **200** - Pago procesado exitosamente
- **400** - Error de validación (monto inválido, negativo, o muy grande)
- **404** - Endpoint no encontrado
- **422** - Pago falló (simulación de error de procesamiento)
- **500** - Error interno del servidor

## 🔧 Arquitectura

- **Framework:** Express.js con TypeScript
- **Patrón:** State Machine para manejo de estados de pago
- **Estados:** `IDLE` → `LOADING` → `SUCCESS | ERROR`  
- **Validaciones:** Automáticas en cada request

## 🧪 Pruebas Rápidas

```bash
# Health check
curl http://localhost:3000/health

# Pago válido
curl http://localhost:3000/payment/100

# Casos de error
curl http://localhost:3000/payment/abc        # Inválido
curl http://localhost:3000/payment/-5         # Negativo
curl http://localhost:3000/payment/15000      # Muy grande
```

---

## 🎮 Estado de la State Machine

La API implementa los siguientes estados:

1. **IDLE** - Estado inicial
2. **LOADING** - Procesando pago  
3. **SUCCESS** - Pago exitoso
4. **ERROR** - Pago falló

**Transiciones:**
- `IDLE` --[PAY]--> `LOADING`
- `LOADING` --[RESOLVE]--> `SUCCESS`
- `LOADING` --[REJECT]--> `ERROR`