import { Country } from '../country/country';
import { Profile } from './profile';

export interface User {
  prog?: number;
  email?: string;
  phoneNumber?: string;
  userID?: string;
  country?: Country;
  countryID?: string;
  countryCode?: string;
  createdAt?: string;
  updatedAt?: string;
  pin?: string;
  id?: string;
  pinActive?: boolean;
  status?: boolean;
  appName?: string;
  profile?: Profile;
  wallet?: any;
  token?: string;
  promoCode?: string;
  rol?: string;
  freeNotification?: boolean;
  phoneNotificaction?: boolean;
  freeEmailNotificaction?: boolean;
  emails?: string[];
  phones?: string[];
  userApplication?: UserAplication[];
  levelRange?: number;
}
export interface UserAplication {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  application: Application;
}

export interface Application {
  id: string;
  name: string;
  description: string;
  status: boolean;
  createdAt: Date;
  updatedAt: Date;
}
