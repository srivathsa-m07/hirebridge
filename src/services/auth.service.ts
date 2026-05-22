import { API } from '@/api/axios';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload extends LoginPayload {
  name: string;
  role: 'student' | 'recruiter';
}

export const authService = {
  login: (payload: LoginPayload) => API.post('/auth/login', payload),
  signup: (payload: SignupPayload) => API.post('/auth/signup', payload),
  getProfile: () => API.get('/auth/me'),
  changePassword: (oldPassword: string, newPassword: string) => API.post('/auth/change-password', { oldPassword, newPassword }),
};
