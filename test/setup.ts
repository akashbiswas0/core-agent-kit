import { CoreAgent, type CoreAgentConfig } from '../src/CoreAgent.js';

export type CoreAgentType = CoreAgent;


export const createTestAgent = (config?: Partial<CoreAgentConfig>): CoreAgent => {
  if (!config?.privateKey) {
    throw new Error('privateKey is required in config');
  }

  const defaultConfig: CoreAgentConfig = {
    privateKey: config.privateKey,
    rpcUrl: config?.rpcUrl || 'https://rpc.test.btcs.network',
    model: config?.model || 'gpt-4o-mini',
    openAiApiKey: config?.openAiApiKey,
    anthropicApiKey: config?.anthropicApiKey,
  };

  return new CoreAgent(defaultConfig);
};


