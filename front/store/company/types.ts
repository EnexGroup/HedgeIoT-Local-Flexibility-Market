import { Company, User } from '@/types/auth';

export interface UserModal {
  user: Partial<User & { password?: string }>;
  status: boolean;
  type: 'edit' | 'create' | 'delete'; //todo: must make this enum and replace on code
}

export interface CompanyState {
  loading: boolean;
  companies: Company[];
  selectedCompany: Company | null;
  deleteCmpModal: boolean;
  userModal: UserModal;
  filters: {
    search?: string;
    role: any; //todo: fix type
  };
}

export interface CompanyGetters {
  getCompanies(): Company[];
}

export interface CompanyActions {
  list(): void;
  getCompanyInfo(companyId: number): void;
  editCompanyValue(obj: Partial<Company>): void;
  deleteCompany(companyId: number): void;
  deleteUser(userId: number): void;
  editUser(): void;
  addUser(): void;
  changeCompanyStatus(
    cmp_id: number,
    body: {
      accept?: boolean;
      reject?: boolean;
      pending?: boolean;
    }
  ): void;
}
