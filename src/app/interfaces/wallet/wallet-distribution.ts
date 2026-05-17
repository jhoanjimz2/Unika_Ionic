export interface WalletDistribution {
    totalTokensBalance: number;
    tokensBalance:      number;
    greenTokensBalance: number;
    allProjects:        Project[];
    projects:           Project[];
    greenProjects:      Project[];
}

export interface Project {
  id:            string;
  name:          string;
  initial:       string;
  isGreen:       boolean;
  tokensBalance?:number;
  price?:number;
  tokensAmount?:number;
  percentage:    number;
  logo:          string;
  image:         string;
}
