import { Role, User } from '~/types/auth';

export interface AuthState {
  formRendered: boolean;
  loading: boolean;
  user: User | null;
  roles: Role[];
  form: {
    company: {
      cmp_name: string | null;
      cmp_address: string | null;
      cmp_phone: string | null;
      cmp_country: string | null;
      cmp_vat: string | null;
      role: string | null;
    };
    user: {
      usr_name: string | null;
      usr_email: string | null;
      password: string | null;
      confirmPassword: string | null;
    };
    documents: {
      document1: any;
      document2: any;
      document3: any;
      document4: any;
    };
  };
}

export type AuthGetters = {
  isAdmin: (state: AuthState) => boolean;
  isDSO: (state: AuthState) => boolean;
  isTSO: (state: AuthState) => boolean;
  isSystemOperator: (state: AuthState) => boolean;
  isFSP: (state: AuthState) => boolean;
};

export interface AuthActions {
  login(): void;
  register(): void;
  logout(): void;
  refreshToken(): void;
  loadRoles(): void;
}
