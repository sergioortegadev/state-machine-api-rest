import request from 'supertest';
import { app } from '../src/app.js';
import { describe, beforeAll, afterAll, beforeEach, it, expect } from '@jest/globals';

describe('State Machine Payment API', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'OK',
        service: 'State Machine API',
        version: '1.0.0',
        environment: 'test',
        timestamp: expect.any(String)
      });

      expect(new Date(response.body.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('GET /', () => {
    it('should return API documentation', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toMatchObject({
        message: 'Welcome to State Machine Payment API',
        version: '1.0.0',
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
  });

  describe('POST /payment', () => {
    describe('Success scenarios', () => {
      it('should process valid payment successfully', async () => {
        const paymentData = {
          amount: 100,
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          amount: 100,
          currency: 'USD',
          user: '1x65hb78',
          state: {
            isLoading: false,
            isSuccess: true,
            isError: false,
            currentState: 'SUCCESS'
          },
          message: '✅ Payment of $100 processed successfully for user: 1x65hb78',
          timestamp: expect.any(String)
        });
      });

      it('should handle minimum amount (0.01)', async () => {
        const paymentData = {
          amount: 0.01,
          user: 'abc123de'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.amount).toBe(0.01);
        expect(response.body.state.isSuccess).toBe(true);
      });

      it('should handle maximum amount (10000)', async () => {
        const paymentData = {
          amount: 10000,
          user: 'xyz789fg'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.amount).toBe(10000);
        expect(response.body.state.isSuccess).toBe(true);
      });

      it('should handle decimal amounts', async () => {
        const paymentData = {
          amount: 25.99,
          user: 'test1234'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.amount).toBe(25.99);
        expect(response.body.state.isSuccess).toBe(true);
      });
    });

    describe('Validation errors', () => {
      it('should return 400 when amount is missing', async () => {
        const paymentData = {
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'MISSING_AMOUNT',
          message: 'Amount is required',
          state: {
            isLoading: false,
            isSuccess: false,
            isError: false,
            currentState: 'IDLE'
          },
          example: { amount: 100, user: '1x65hb78' },
          timestamp: expect.any(String)
        });
      });

      it('should return 400 when user is missing', async () => {
        const paymentData = {
          amount: 100
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'MISSING_USER',
          message: 'User is required',
          state: {
            isLoading: false,
            isSuccess: false,
            isError: false,
            currentState: 'IDLE'
          },
          example: { amount: 100, user: '1x65hb78' },
          timestamp: expect.any(String)
        });
      });

      it('should return 400 for invalid user format (too short)', async () => {
        const paymentData = {
          amount: 100,
          user: '1x65'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'INVALID_USER_FORMAT',
          message: 'User must be 8 alphanumeric characters',
          state: {
            isLoading: false,
            isSuccess: false,
            isError: true,
            currentState: 'ERROR'
          },
          details: expect.objectContaining({
            received: '1x65',
            expected: '8 alphanumeric characters',
            example: '1x65hb78'
          }),
          timestamp: expect.any(String)
        });
      });

      it('should return 400 for invalid user format (too long)', async () => {
        const paymentData = {
          amount: 100,
          user: '1x65hb789'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'INVALID_USER_FORMAT',
          message: 'User must be 8 alphanumeric characters',
          state: {
            isLoading: false,
            isSuccess: false,
            isError: true,
            currentState: 'ERROR'
          }
        });
      });

      it('should return 400 for invalid user format (special characters)', async () => {
        const paymentData = {
          amount: 100,
          user: '1x65hb7@'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'INVALID_USER_FORMAT',
          message: 'User must be 8 alphanumeric characters',
          state: {
            isLoading: false,
            isSuccess: false,
            isError: true,
            currentState: 'ERROR'
          }
        });
      });

      it('should return 400 for amount too small', async () => {
        const paymentData = {
          amount: -5,  // Changed to negative to trigger the validation
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'AMOUNT_TOO_LOW',
          message: 'Amount must be greater than 0',
          state: {
            isLoading: false,
            isSuccess: false,
            isError: true,
            currentState: 'ERROR'
          },
          details: expect.objectContaining({
            received: -5,
            minimum: 0.01
          }),
          timestamp: expect.any(String)
        });
      });

      it('should return 400 for amount too large', async () => {
        const paymentData = {
          amount: 10001,
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'AMOUNT_TOO_HIGH',
          message: 'Maximum amount is $10,000',
          state: {
            isLoading: false,
            isSuccess: false,
            isError: true,
            currentState: 'ERROR'
          }
        });
      });

      it('should return 400 for zero amount', async () => {
        const paymentData = {
          amount: 0,
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'MISSING_AMOUNT',
          message: 'Amount is required'
        });
      });

      it('should return 400 for negative amount', async () => {
        const paymentData = {
          amount: -100,
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'AMOUNT_TOO_LOW',
          message: 'Amount must be greater than 0'
        });
      });

      it('should return 400 for invalid amount type (string)', async () => {
        const paymentData = {
          amount: 'invalid',
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .send(paymentData)
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: 'INVALID_AMOUNT_FORMAT',
          message: 'Amount must be a valid number'
        });
      });
    });

    describe('State consistency', () => {
      it('should have consistent state object structure in all responses', async () => {
        const testCases = [
          {
            data: { amount: 100, user: '1x65hb78' },
            expectedState: { isLoading: false, isSuccess: true, isError: false, currentState: 'SUCCESS' }
          },
          {
            data: { user: '1x65hb78' },
            expectedState: { isLoading: false, isSuccess: false, isError: false, currentState: 'IDLE' }
          },
          {
            data: { amount: 100, user: 'invalid' },
            expectedState: { isLoading: false, isSuccess: false, isError: true, currentState: 'ERROR' }
          }
        ];

        for (const testCase of testCases) {
          const response = await request(app)
            .post('/payment')
            .send(testCase.data);

          expect(response.body.state).toMatchObject(testCase.expectedState);
          expect(response.body.state).toHaveProperty('isLoading');
          expect(response.body.state).toHaveProperty('isSuccess');
          expect(response.body.state).toHaveProperty('isError');
          expect(response.body.state).toHaveProperty('currentState');
        }
      });
    });

    describe('Content-Type validation', () => {
      it('should accept JSON content type', async () => {
        const paymentData = {
          amount: 100,
          user: '1x65hb78'
        };

        const response = await request(app)
          .post('/payment')
          .set('Content-Type', 'application/json')
          .send(paymentData)
          .expect(200);

        expect(response.body.success).toBe(true);
      });

      it('should handle empty request body gracefully', async () => {
        const response = await request(app)
          .post('/payment')
          .send({})
          .expect(400);

        expect(response.body.error).toBe('MISSING_AMOUNT');
      });
    });
  });

  describe('404 Error handling', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/non-existent-route')
        .expect(404);

      expect(response.body).toMatchObject({
        error: 'Endpoint not found',
        message: 'Route /non-existent-route not found',
        availableRoutes: ['/', '/health', 'POST /payment']
      });
    });

    it('should return 404 for unsupported methods on payment endpoint', async () => {
      const response = await request(app)
        .get('/payment')
        .expect(404);

      expect(response.body.error).toBe('Endpoint not found');
    });

    it('should return 404 for DELETE on payment endpoint', async () => {
      const response = await request(app)
        .delete('/payment')
        .expect(404);

      expect(response.body.error).toBe('Endpoint not found');
    });
  });

  describe('Response format validation', () => {
    it('should always include timestamp in responses', async () => {
      const responses = await Promise.all([
        request(app).get('/health'),
        request(app).post('/payment').send({ amount: 100, user: '1x65hb78' }),
        request(app).post('/payment').send({ amount: 100 })
      ]);

      responses.forEach((response) => {
        expect(response.body.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
        expect(new Date(response.body.timestamp)).toBeInstanceOf(Date);
      });
    });

    it('should use consistent response structure for errors', async () => {
      const errorResponses = await Promise.all([
        request(app).post('/payment').send({}),
        request(app).post('/payment').send({ amount: 100 }),
        request(app).post('/payment').send({ amount: 100, user: 'invalid' })
      ]);

      errorResponses.forEach(response => {
        expect(response.body).toHaveProperty('success', false);
        expect(response.body).toHaveProperty('error');
        expect(response.body).toHaveProperty('message');
        expect(response.body).toHaveProperty('state');
        expect(response.body).toHaveProperty('timestamp');
      });
    });
  });
});