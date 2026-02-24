import { app, config } from './app.js';



/**
 * Start the server
 */
async function startServer(): Promise<void> {
  try {
    app.listen(config.port, () => {
      console.log('🚀 --- State Machine Payment API Started ---');
      console.log(`📦 Service: ${config.name} v${config.version}`);
      console.log(`🌍 Environment: ${config.environment}`);
      console.log(`🌐 Server running on: http://localhost:${config.port}`);
      console.log(`📖 API Docs: http://localhost:${config.port}/`);
      console.log(`❤️  Health Check: http://localhost:${config.port}/health`);
      console.log(`💳 Payment Endpoint: POST http://localhost:${config.port}/payment`);
      console.log(`📋 Example Body: {"amount": 100, "user": "1x65hb78"}`);
      console.log('✅ Ready to accept requests!\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the API server
startServer();