# API Documentation

## 🎯 State Machine Payment API Specification

### Base URL
```
http://localhost:3000
```

### Content Type
All requests should use `Content-Type: application/json`

---

## 📋 Endpoints

### 1. Health Check

**GET** `/health`

Check API health and service information.

#### Response
```json
{
  "status": "OK",
  "service": "State Machine API", 
  "version": "1.0.0",
  "environment": "development",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Status Codes
- `200` - OK: API is healthy

---

### 2. API Documentation

**GET** `/`

Get API documentation and usage examples.

#### Response
```json
{
  "message": "Welcome to State Machine Payment API",
  "version": "1.0.0",
  "endpoints": {
    "health": "GET /health - Check API health",
    "payment": "POST /payment - Process payment with amount and user"
  },
  "examples": {
    "health": "GET /health",
    "payment": "POST /payment with body: {\"amount\": 100, \"user\": \"1x65hb78\"}",
    "validAmounts": "0.01 to 10000",
    "userFormat": "8 alphanumeric characters (example: 1x65hb78)"
  }
}
```

#### Status Codes
- `200` - OK: Documentation retrieved successfully

---

### 3. Process Payment

**POST** `/payment`

Process a payment with validation and state machine logic.

#### Request Body
```json
{
  "amount": 100,
  "user": "1x65hb78"
}
```

#### Parameters
| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `amount` | number | Yes | Payment amount in USD | 0.01 - 10000.00 |
| `user` | string | Yes | User identifier | Exactly 8 alphanumeric characters |

#### Success Response (200 OK)
```json
{
  "success": true,
  "amount": 100,
  "currency": "USD",
  "user": "1x65hb78",
  "state": {
    "isLoading": false,
    "isSuccess": true,
    "isError": false,
    "currentState": "SUCCESS"
  },
  "message": "✅ Payment of $100 processed successfully for user: 1x65hb78",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Error Responses

##### Missing Amount (400 Bad Request)
```json
{
  "success": false,
  "error": "MISSING_AMOUNT",
  "message": "Amount is required",
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": false,
    "currentState": "IDLE"
  },
  "example": { "amount": 100, "user": "1x65hb78" },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

##### Missing User (400 Bad Request)
```json
{
  "success": false,
  "error": "MISSING_USER",
  "message": "User is required",
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": false,
    "currentState": "IDLE"
  },
  "example": { "amount": 100, "user": "1x65hb78" },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

##### Invalid User Format (400 Bad Request)
```json
{
  "success": false,
  "error": "INVALID_USER_FORMAT",
  "message": "User must be 8 alphanumeric characters",
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": true,
    "currentState": "ERROR"
  },
  "details": {
    "received": "invalid",
    "expected": "8 alphanumeric characters",
    "example": "1x65hb78"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

##### Amount Too Low (400 Bad Request)
```json
{
  "success": false,
  "error": "AMOUNT_TOO_LOW",
  "message": "Amount must be greater than 0",
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": true,
    "currentState": "ERROR"
  },
  "details": {
    "received": -5,
    "minimum": 0.01
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

##### Amount Too High (400 Bad Request)
```json
{
  "success": false,
  "error": "AMOUNT_TOO_HIGH",
  "message": "Maximum amount is $10,000",
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": true,
    "currentState": "ERROR"
  },
  "details": {
    "received": 15000,
    "maximum": 10000
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

##### Invalid Amount Format (400 Bad Request)
```json
{
  "success": false,
  "error": "INVALID_AMOUNT_FORMAT",
  "message": "Amount must be a valid number",
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": true,
    "currentState": "ERROR"
  },
  "details": {
    "received": "invalid",
    "type": "string",
    "example": "100"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

##### Internal Server Error (500 Internal Server Error)
```json
{
  "success": false,
  "error": "INTERNAL_SERVER_ERROR",
  "message": "An unexpected error occurred while processing the payment",
  "state": {
    "isLoading": false,
    "isSuccess": false,
    "isError": true,
    "currentState": "ERROR"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

### 4. Not Found Handler

**ANY** `/*`

Handles requests to non-existent endpoints.

#### Response (404 Not Found)
```json
{
  "error": "Endpoint not found",
  "message": "Route /non-existent-route not found",
  "availableRoutes": ["GET /", "GET /health", "POST /payment"]
}
```

---

## 🔄 State Machine States

The payment processing follows a clear state machine pattern:

| State | Description | Properties |
|-------|-------------|------------|
| `IDLE` | Ready to process new payment | `isLoading: false`, `isSuccess: false`, `isError: false` |
| `LOADING` | Processing payment | `isLoading: true`, `isSuccess: false`, `isError: false` |
| `SUCCESS` | Payment completed successfully | `isLoading: false`, `isSuccess: true`, `isError: false` |
| `ERROR` | Payment failed or validation error | `isLoading: false`, `isSuccess: false`, `isError: true` |

### State Transitions
- `IDLE` → `LOADING` (when payment processing starts)
- `LOADING` → `SUCCESS` (when payment completes successfully)
- `LOADING` → `ERROR` (when payment fails or validation error occurs)
- `SUCCESS` → `IDLE` (ready for next payment)
- `ERROR` → `IDLE` (ready for next payment)

---

## 📝 Error Codes Reference

| Error Code | HTTP Status | Description | Cause |
|------------|-------------|-------------|--------|
| `MISSING_AMOUNT` | 400 | Amount field is missing or falsy | Request body lacks amount or amount is 0/null/undefined |
| `MISSING_USER` | 400 | User field is missing | Request body lacks user field |
| `INVALID_USER_FORMAT` | 400 | User format is invalid | User is not exactly 8 alphanumeric characters |
| `AMOUNT_TOO_LOW` | 400 | Amount is too low | Amount is negative or zero |
| `AMOUNT_TOO_HIGH` | 400 | Amount exceeds maximum | Amount is greater than $10,000 |
| `INVALID_AMOUNT_FORMAT` | 400 | Amount is not a valid number | Amount cannot be parsed as a number |
| `INTERNAL_SERVER_ERROR` | 500 | Unexpected server error | Unhandled exception during processing |

---

## 🧪 Testing Examples

### Using cURL

#### Valid Payment
```bash
curl -X POST http://localhost:3000/payment \
  -H "Content-Type: application/json" \
  -d '{"amount": 25.99, "user": "abc123de"}'
```

#### Invalid User Format
```bash
curl -X POST http://localhost:3000/payment \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "user": "invalid"}'
```

#### Amount Too High
```bash
curl -X POST http://localhost:3000/payment \
  -H "Content-Type: application/json" \
  -d '{"amount": 15000, "user": "test1234"}'
```

#### Health Check
```bash
curl http://localhost:3000/health
```

### Using JavaScript/Node.js

```javascript
const response = await fetch('http://localhost:3000/payment', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    amount: 100,
    user: '1x65hb78'
  })
});

const result = await response.json();
console.log(result);
```

### Using Python

```python
import requests

response = requests.post('http://localhost:3000/payment', 
  json={
    'amount': 100,
    'user': '1x65hb78'
  }
)

print(response.json())
```

---

## 🎯 Validation Rules Summary

### User Validation
- **Length**: Exactly 8 characters
- **Characters**: Only alphanumeric (a-z, A-Z, 0-9)
- **Case**: Case-sensitive
- **Examples**: `1x65hb78`, `abc123de`, `XYZ789FG`
- **Invalid**: `1x65hb7@` (special char), `1x65` (too short), `1x65hb789` (too long)

### Amount Validation
- **Type**: Must be a valid number
- **Range**: $0.01 to $10,000.00 (inclusive)
- **Precision**: Supports decimal values
- **Examples**: `0.01`, `25.99`, `100`, `10000`
- **Invalid**: `-100` (negative), `0` (zero), `10001` (too high), `"invalid"` (not a number)

---

## 🚀 Response Time & Performance

- **Health Check**: < 5ms
- **Documentation**: < 5ms  
- **Valid Payment**: ~1.5s (includes simulated processing delay)
- **Validation Errors**: < 10ms

The simulated processing delay demonstrates real-world payment processing behavior and state machine transitions.