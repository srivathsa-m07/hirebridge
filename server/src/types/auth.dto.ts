export type UserRole = 'student' | 'recruiter';

export interface SignupBody {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface ChangePasswordBody {
  oldPassword: string;
  newPassword: string;
}
