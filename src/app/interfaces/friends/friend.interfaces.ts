import { SummaryCommunity } from "../community/summary-friends.interface";
import { User }             from "../roles/user";

export interface Friend {
  name: string;
  date: string;
  img: string;
  summary: SummaryCommunity;
  user: User;
  earnings: number;
}
