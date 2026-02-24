import { PaymentEvent, PaymentState, transition } from "../machine/paymentMachine.js";

// Define custom error types for better error handling
export class PaymentValidationError extends Error {
    constructor(
        message: string,
        public statusCode: number,
        public errorCode: string,
        public details?: any
    ) {
        super(message);
        this.name = 'PaymentValidationError';
    }
}

export class PaymentProcessor {
    private state: PaymentState = PaymentState.IDLE

    /**
     * Process payment with the given amount and user
     * All validations are handled internally
     */
    async processPayment(amount: string | number, user: string): Promise<void> {
        // Transition to LOADING state
        this.state = transition(this.state, PaymentEvent.PAY);

        try {
            // All validation and processing logic is in apiCall
            await this.apiCall(amount, user);
            
            // Success - transition to SUCCESS state
            this.state = transition(this.state, PaymentEvent.RESOLVE);
            
        } catch (error) {
            // Error - transition to ERROR state
            this.state = transition(this.state, PaymentEvent.REJECT);
            
            // Re-throw the error to let the caller handle it
            throw error;
        }
    }

    /**
     * Internal API call with all validation and business logic
     */
    private async apiCall(amount: string | number, user: string): Promise<void> {
        console.log(`\n [Payment]: Starting validation and processing for user: ${user}...`);

        // 1. VALIDATION: Validate user format (8 alphanumeric characters)
        if (!/^[a-zA-Z0-9]{8}$/.test(user)) {
            throw new PaymentValidationError(
                'User must be 8 alphanumeric characters',
                400,
                'INVALID_USER_FORMAT',
                { received: user, expected: '8 alphanumeric characters', example: '1x65hb78' }
            );
        }
        
        // 2. VALIDATION: Convert to string for parsing (handle both string and number)
        const amountStr = String(amount);
        
        // 3. VALIDATION: Parse to number
        const amountNumber = parseFloat(amountStr);
        
        if (isNaN(amountNumber)) {
            throw new PaymentValidationError(
                'Amount must be a valid number',
                400,
                'INVALID_AMOUNT_FORMAT',
                { received: amountStr, type: typeof amount, example: '100' }
            );
        }
        
        // 3. VALIDATION: Check minimum amount
        if (amountNumber <= 0) {
            throw new PaymentValidationError(
                'Amount must be greater than 0',
                400,
                'AMOUNT_TOO_LOW',
                { received: amountNumber, minimum: 0.01 }
            );
        }
        
        // 4. VALIDATION: Check maximum amount
        if (amountNumber > 10000) {
            throw new PaymentValidationError(
                'Maximum amount is $10,000',
                400,
                'AMOUNT_TOO_HIGH',
                { received: amountNumber, maximum: 10000 }
            );
        }
        
        console.log(`💰 [Payment]: Processing payment of $${amountNumber} for user: ${user}...`);
        
        // 5. BUSINESS LOGIC: Simulate payment processing
        await this.simulatePaymentProcessing(amountNumber, user);
        
        console.log(`✅ [Payment]: Payment of $${amountNumber} for user: ${user} completed successfully`);
    }
    
    /**
     * Simulate the actual payment processing (replace with real payment logic)
     */
    private async simulatePaymentProcessing(amount: number, user: string): Promise<void> {
        return new Promise((resolve, reject) => {
            // Simulate processing time
            setTimeout(() => {
                // Simulate success/failure based on amount (for demo purposes)
                // Amounts ending in 5 will fail, others succeed
                if (amount.toString().endsWith('5')) {
                    reject(new PaymentValidationError(
                        `Payment processing failed for $${amount} by user: ${user}`,
                        422,
                        'PAYMENT_PROCESSING_FAILED',
                        { amount, user, reason: 'Simulated API error for demo' }
                    ));
                } else {
                    resolve();
                }
            }, 1500);
        });
    }

    // State getter methods
    getIsLoading(): boolean {
        return this.state === PaymentState.LOADING;
    }
    
    getIsError(): boolean {
        return this.state === PaymentState.ERROR;
    }
    
    getIsSuccess(): boolean {
        return this.state === PaymentState.SUCCESS;
    }
    
    getCurrentState(): PaymentState {
        return this.state;
    }
}
