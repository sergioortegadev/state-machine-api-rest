// Alternative implementation using command line arguments
// Usage: npm start 500

async function getPaymentAmountFromArgs(): Promise<number> {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('❌ Please provide amount: npm start <amount>');
    console.log('📖 Example: npm start 100');
    process.exit(1);
  }
  
  const amount = parseFloat(args[0]);
  
  if (isNaN(amount) || amount <= 0) {
    console.log('❌ Please provide a valid positive number');
    process.exit(1);
  }
  
  return amount;
}