export interface Apps {
  id:              string;
  name:            string;
  description:     string;
  status:          boolean;
  createdAt:       Date | null;
  updatedAt:       Date | null;
  userApplication: UserApplication[];
}

export interface UserApplication {
  id:        string;
  createdAt: Date;
  updatedAt: Date;
}
