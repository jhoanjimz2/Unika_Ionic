import { Company } from "../roles/company";
import { User }    from "../roles/user";


export interface Contact {
  name?: string;
  phone?: string;
  user?: User;
  company?: Company;
  isBussines?: boolean;
}
