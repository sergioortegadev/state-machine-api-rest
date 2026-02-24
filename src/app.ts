import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { PaymentProcessor, PaymentValidationError } from "./domain/paymentProcessor.js";

interface AppConfig {
  name: string;
  version: string;
  environment: 'development' | 'production' | 'test';
  port: number;
}

const config: AppConfig = {
  name: 'State Machine API',
  version: '1.0.0',
  environment: (process.env.NODE_ENV as 'development' | 'production' | 'test') || 'development',
  port: parseInt(process.env.PORT || '3000', 10)
};

// Create Express app
const app = express();

// Middleware
app.use(express.json());

/**
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'OK',
    service: config.name,
    version: config.version,
    environment: config.environment,
    timestamp: new Date().toISOString()
  });
});

/**
 * Payment processing endpoint
 * POST /payment
 * All validation and business logic is handled by PaymentProcessor
 */
app.post('/payment', async (req: Request, res: Response): Promise<void> => {
  console.log(`🔄 Received payment request - Body:`, req.body);
  
  try {
    const { amount, user } = req.body;
    
    // Create processor instance early to have access to state in errors
    const processor = new PaymentProcessor();
    
    // Validate required fields
    if (!amount) {
      res.status(400).json({
        success: false,
        error: 'MISSING_AMOUNT',
        message: 'Amount is required',
        state: {
          isLoading: processor.getIsLoading(),
          isSuccess: processor.getIsSuccess(),
          isError: processor.getIsError(),
          currentState: processor.getCurrentState()
        },
        example: { amount: 100, user: '1x65hb78' },
        timestamp: new Date().toISOString()
      });
      return;
    }
    
    if (!user) {
      res.status(400).json({
        success: false,
        error: 'MISSING_USER',
        message: 'User is required',
        state: {
          isLoading: processor.getIsLoading(),
          isSuccess: processor.getIsSuccess(),
          isError: processor.getIsError(),
          currentState: processor.getCurrentState()
        },
        example: { amount: 100, user: '1x65hb78' },
        timestamp: new Date().toISOString()
      });
      return;
    }
    
    // Delegate all logic to processor
    await processor.processPayment(amount, user);
    
    // Success response (200 OK)
    const result = {
      success: true,
      amount: parseFloat(String(amount)),
      currency: 'USD',
      user: user,
      state: {
        isLoading: processor.getIsLoading(),
        isSuccess: processor.getIsSuccess(),
        isError: processor.getIsError(),
        currentState: processor.getCurrentState()
      },
      message: `✅ Payment of $${amount} processed successfully for user: ${user}`,
      timestamp: new Date().toISOString()
    };
    
    console.log(`✅ Payment completed: ${result.message}`);
    res.status(200).json(result);
    
  } catch (error) {
    // Handle PaymentValidationError with appropriate HTTP status
    if (error instanceof PaymentValidationError) {
      console.log(`❌ Payment validation failed: ${error.message}`);
      
      res.status(error.statusCode).json({
        success: false,
        error: error.errorCode,
        message: error.message,
        state: {
          isLoading: false,
          isSuccess: false,
          isError: true,
          currentState: 'ERROR'
        },
        details: error.details,
        timestamp: new Date().toISOString()
      });
      return;
    }
    
    // Handle unexpected errors
    console.error('❌ Unexpected payment processing error:', error);
    res.status(500).json({
      success: false,
      error: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred while processing the payment',
      state: {
        isLoading: false,
        isSuccess: false,
        isError: true,
        currentState: 'ERROR'
      },
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Root endpoint with API documentation
 */
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to State Machine Payment API',
    version: config.version,
    endpoints: {
      health: 'GET /health - Check API health',
      payment: 'POST /payment - Process payment with amount and user'
    },
    examples: {
      health: 'GET /health',
      payment: 'POST /payment with body: {"amount": 100, "user": "1x65hb78"}',
      validAmounts: '0.01 to 10000',
      userFormat: '8 alphanumeric characters (example: 1x65hb78)'
    }
  });
});

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: ['/', '/health', 'POST /payment']
  });
});

export { app, config };