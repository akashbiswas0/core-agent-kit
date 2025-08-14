import { tool } from '@langchain/core/tools';
import { z } from 'zod';

// Import functions
import { transferNative } from './tools/core/nativeOperations.js';
import { transferErc20, burnErc20 } from './tools/core/erc20Operations.js';
import { getNativeBalance } from './tools/core/getNativeBalance.js';
import { getErc20Balance } from './tools/core/getErc20Balance.js';
import { deployContract } from './tools/core/deployContract.js';
import { setCurrentPrivateKey } from './core/client.js';

// Types
type CoreAgentInterface = {
  getCredentials: () => { privateKey: string };
};

/**
 * Wraps a function to inject the private key from the agent
 * @param fn - The function to wrap
 * @param agent - The CoreAgent instance containing credentials
 */
const withPrivateKey = <T>(
  fn: (params: T) => Promise<any>,
  agent: CoreAgentInterface,
) => {
  return (params: T) => {
    // Set the private key in the client before calling the function
    const credentials = agent.getCredentials();
    setCurrentPrivateKey(credentials.privateKey);
    return fn(params);
  };
};

// Schema definitions
const transferNativeSchema = z.object({
  toAddress: z.string().describe('The wallet address to transfer native tokens to'),
  amount: z.string().describe('The amount of native tokens to transfer'),
});

const transferErc20Schema = z.object({
  tokenAddress: z.string().describe('The ERC20 token contract address'),
  toAddress: z.string().describe('The wallet address to transfer tokens to'),
  amount: z.string().describe('The amount of tokens to transfer'),
});

const burnErc20Schema = z.object({
  tokenAddress: z.string().describe('The ERC20 token contract address'),
  amount: z.string().describe('The amount of tokens to burn'),
});

const getNativeBalanceSchema = z.object({
  walletAddress: z.string().nullable().optional().describe('The wallet address to check native token balance (optional, uses agent wallet if not provided)'),
});

const getErc20BalanceSchema = z.object({
  tokenAddress: z.string().describe('The ERC20 token contract address'),
  walletAddress: z.string().nullable().optional().describe('The wallet address to check balance (optional, uses agent wallet if not provided)'),
});

const deployContractSchema = z.object({
  abi: z.array(z.record(z.any())).describe('The contract ABI as an array of objects'),
  bytecode: z.string().describe('The contract bytecode'),
  args: z.array(z.union([z.string(), z.number(), z.boolean()])).nullable().optional().describe('Constructor arguments (optional)'),
});

/**
 * Creates and returns all tools with injected agent credentials
 */
export const createTools = (agent: CoreAgentInterface) => [
  tool(withPrivateKey(transferNative, agent), {
    name: 'transfer_native',
    description: 'Transfer native tokens to another wallet',
    schema: transferNativeSchema,
  }),

  tool(withPrivateKey(transferErc20, agent), {
    name: 'transfer_erc20',
    description: 'Transfer ERC20 tokens to another wallet',
    schema: transferErc20Schema,
  }),

  tool(withPrivateKey(burnErc20, agent), {
    name: 'burn_erc20',
    description: 'Burn ERC20 tokens (send to burn address)',
    schema: burnErc20Schema,
  }),

  tool(withPrivateKey(getNativeBalance, agent), {
    name: 'get_native_balance',
    description: 'Get native token balance of a wallet',
    schema: getNativeBalanceSchema,
  }),

  tool(withPrivateKey(getErc20Balance, agent), {
    name: 'get_erc20_balance',
    description: 'Get ERC20 token balance of a wallet',
    schema: getErc20BalanceSchema,
  }),

  tool(withPrivateKey(deployContract, agent), {
    name: 'deploy_contract',
    description: 'Deploy a smart contract to the network',
    schema: deployContractSchema,
  }),
];
