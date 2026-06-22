export interface StaminaConfig {
  initial: number;
  costPerStep: number;
  minToStart: number;
}

export interface StaminaState {
  current: number;
  spent: number;
  config: StaminaConfig;
}

export function createStamina(config: Partial<StaminaConfig> = {}): StaminaState {
  const full: StaminaConfig = {
    initial: config.initial ?? 1000,
    costPerStep: config.costPerStep ?? 100,
    minToStart: config.minToStart ?? 100,
  };
  return { current: full.initial, spent: 0, config: full };
}

export function canWander(state: StaminaState): boolean {
  return state.current >= state.config.minToStart;
}

export function consumeStamina(state: StaminaState, tokens: number): StaminaState {
  const spent = Math.min(state.current, tokens);
  return {
    ...state,
    current: state.current - spent,
    spent: state.spent + spent,
  };
}

export function stepStamina(state: StaminaState): StaminaState {
  return consumeStamina(state, state.config.costPerStep);
}

export function staminaPercent(state: StaminaState): number {
  return (state.current / state.config.initial) * 100;
}
