// Alternative implementation using prompt-sync library
// First install: npm install prompt-sync @types/prompt-sync

import prompt from 'prompt-sync';

const input = prompt();

function getPaymentAmountSync(): number {
  while (true) {
    const answer = input('\n💰 Ingresa el monto del pago (USD): $');
    
    const amount = parseFloat(answer.trim());
    
    if (isNaN(amount)) {
      console.log('❌ Por favor ingresa un número válido');
      continue;
    }
    
    if (amount <= 0) {
      console.log('❌ El monto debe ser mayor a 0');
      continue;
    }
    
    return amount;
  }
}

// Usage in bootstrap:
// const amount = getPaymentAmountSync(); // Synchronous