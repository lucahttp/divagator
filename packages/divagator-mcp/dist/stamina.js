export function createStamina(config = {}) {
    const full = {
        initial: config.initial ?? 1000,
        costPerStep: config.costPerStep ?? 100,
        minToStart: config.minToStart ?? 100,
    };
    return { current: full.initial, spent: 0, config: full };
}
export function canWander(state) {
    return state.current >= state.config.minToStart;
}
export function consumeStamina(state, tokens) {
    const spent = Math.min(state.current, tokens);
    return {
        ...state,
        current: state.current - spent,
        spent: state.spent + spent,
    };
}
export function stepStamina(state) {
    return consumeStamina(state, state.config.costPerStep);
}
export function staminaPercent(state) {
    return (state.current / state.config.initial) * 100;
}
