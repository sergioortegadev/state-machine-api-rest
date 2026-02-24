export enum PaymentState {
    IDLE = 'IDLE',
    LOADING = 'LOADING',
    SUCCESS = 'SUCCESS',
    ERROR = 'ERROR'
}

export enum PaymentEvent {
    PAY = 'PAY',
    RESOLVE = 'RESOLVE',
    REJECT = 'REJECT'
}

export const machine: any = {
    IDLE: {
        PAY: PaymentState.LOADING
    },
    LOADING: {
        RESOLVE: PaymentState.SUCCESS,
        REJECT: PaymentState.ERROR
    }
}

export const transition = (currentState: PaymentState, event: PaymentEvent) : PaymentState => {
    if (!machine[currentState]) return currentState

    const nextState = machine[currentState][event]

    if (nextState) return nextState

    return currentState
}