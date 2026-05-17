import { Country }        from "../country/country";
import { ProfileCompany } from "./profile-company";

export interface Company {
  id?: string;
  prog?: number;
  email?: string;
  phoneNumber?: string;
  userID?: string;
  pin?: string;
  status?: boolean;
  pinActive?: boolean;
  promoCode?: string;
  countryCode?: string;
  storeType?: string;
  subCategories?: null;
  rol?: string;
  createdAt?: string;
  updatedAt?: string;
  country?: Country;
  category?: null;
  profile?: ProfileCompany;
  type?: any;
  companyPassword?: any[];
  token?: string;
  // countryId?: string;
  // companyTypeId?: string;
  seat?: any;
  legalType?: any;
  freeNotification?: boolean;
  phoneNotificaction?: boolean;
  freeEmailNotificaction?: boolean;
  emails?: string[];
  phones?: string[];
}
