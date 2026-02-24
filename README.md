# State Machine - Payment API 🚀

API REST en TypeScript que implementa una **máquina de estados** para procesamiento de pagos con usuarios.

## 🚀 Características

- ✅ **REST API POST** con Express.js y TypeScript estricto
- ✅ **Variables de entorno** - Puerto configurable desde .env
- ✅ **State Machine Pattern** - Manejo profesional de estados
- ✅ **User validation** - IDs de usuario de 8 caracteres alfanuméricos 
- ✅ **ES Modules** - Estándar moderno de JavaScript
- ✅ **Validaciones robustas** - Input validation automática
- ✅ **Compilación ES2022** con source maps
- ✅ **Hot reload** en desarrollo con tsx
- ✅ **Documentación automática** - Endpoint self-documenting
- ✅ **Manejo de errores** - HTTP status codes apropiados

## 🌐 API Endpoints

- `GET /` - Documentación de la API
- `GET /health` - Health check  
- `POST /payment` - Procesar pago con amount y user

**Servidor:** `http://localhost:3000` (configurable en .env)

## 📋 Estructura de Request

```json
{
  "amount": 100,
  "user": "1x65hb78"
}
```

**Validaciones:**
- `amount`: Número entre 0.01 - 10,000 USD
- `user`: Exactamente 8 caracteres alfanuméricos

## 🚀 Inicio rápido

### 1. **Instalar dependencias:**
```bash
npm install
```

### 2. **Configurar entorno (opcional):**
```bash
# Crear .env si quieres cambiar puerto
echo "PORT=3000" > .env
```

### 3. **Iniciar API:**
```bash
npm run api          # Compilar y ejecutar
# O separado:
npm run build        # Compilar
npm start           # Ejecutar servidor
```

### 4. **Desarrollo con hot reload:**
```bash
npm run dev
```

### 5. **Probar la API:**
```bash
# Health check
curl http://localhost:3000/health

# Procesar pago exitoso
curl -X POST http://localhost:3000/payment \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "user": "1x65hb78"}'

# Ver documentación
curl http://localhost:3000/
```

## 📁 Estructura del proyecto

```
state-machine/
├── src/
│   └── index.ts          # Punto de entrada principal
├── dist/                 # Archivos compilados (generado)
├── node_modules/         # Dependencias (generado)
├── package.json          # Configuración del proyecto
├── tsconfig.json         # Configuración de TypeScript
├── .gitignore           # Archivos ignorados por git
└── README.md            # Este archivo
```

## 🛠️ Scripts disponibles

### Desarrollo
```bash
npm run dev              # Ejecutar en modo desarrollo con hot reload
```

### Compilación
```bash
npm run build           # Compilar TypeScript a JavaScript
npm run clean           # Limpiar directorio dist
```

### Producción
```bash
npm start               # Ejecutar versión compilada
```

## 📦 Dependencias

### DevDependencies
- `typescript` - Compilador de TypeScript
- `tsx` - Ejecutor de TypeScript con hot reload
- `@types/node` - Tipos de Node.js

## 🚀 Inicio rápido

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

3. **Compilar para producción:**
   ```bash
   npm run build
   npm start
   ```

## 🏗️ Desarrollo

El archivo principal está en [src/index.ts](src/index.ts). Aquí puedes agregar tu lógica de state machine y cualquier funcionalidad adicional.

## 📝 Notas

- El proyecto usa módulos ES (`"type": "module"`)
- TypeScript está configurado con modo strict activado
- Los archivos compilados se generan en el directorio `dist/`
- Se incluyen source maps para debugging

---

¡Feliz coding! 🎉