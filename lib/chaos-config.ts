export type ChaosService = 'claude' | 'gpt4mini' | 'perfectcorp' | 'database';

export const chaosState: Record<ChaosService, boolean> = {
  claude: false,
  gpt4mini: false,
  perfectcorp: false,
  database: false,
};

export const getChaosState = (service: ChaosService | string): boolean =>
  chaosState[service as ChaosService] ?? false;

export const setChaosState = (service: ChaosService | string, value: boolean): void => {
  chaosState[service as ChaosService] = value;
};

export const getAllChaosState = (): Record<ChaosService, boolean> => ({ ...chaosState });
