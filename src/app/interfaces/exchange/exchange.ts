import { Project } from "../projects/project";

export interface Trade {
  balanceTokensProject?: BalanceTokensProject;
  tokenTradingSummary?: TokenTradingSummary;
}

export interface BalanceTokensProject {
  tokensBalance?: number;
  tokensAmount?:  number;
  project?:       Project;
}

export interface TokenTradingSummary {
  tradings?:          Tradings;
  lastPrice?:         number;
  circulatingSupply?: number;
}

export interface Tradings {
    buy?:            Buy[];
    sell?:           Buy[];
    buyPercentage?:  number;
    sellPercentage?: number;
}

export interface TokenPercentageResponse {
  percentage: number;
  currentPrice: number;
  previousPrice: number;
}

export interface CreateOrderRequest {
  walletId: string;
  maxPrice: number;
  amount: number;
  type: 'buy' | 'sell';
  project: {
    id: string;
  };
  investmentATM: boolean;
}

export interface CreateOrderResponse {
  success: boolean;
  message?: string;
  data?: any;
}

export interface SummaryTokenTrade {
    tradings?:          Tradings;
    lastPrice?:         number;
    circulatingSupply?: number;
}


export interface Buy {
    maxPrice?:     number;
    project?:      Project;
    type?:         string;
    volumen?:      number;
    totalVolumen?: number;
    percentage?:   number;
}
