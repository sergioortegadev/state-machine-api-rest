// Global test setup
import { config } from 'dotenv';
import { jest } from '@jest/globals';

// Load test environment variables
config({ path: '.env.test' });

// Increase timeout for async operations
jest.setTimeout(10000);

// Mock console methods to reduce noise in tests (optional)
if (process.env.NODE_ENV === 'test') {
  console.log = jest.fn();
  console.error = jest.fn();
}