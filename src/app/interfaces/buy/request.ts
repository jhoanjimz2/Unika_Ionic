export interface RequestBuy {
  amount:        number;
  walletFromAtm: string;
  project:       Project;
}

export interface Project {
  id: string;
}
