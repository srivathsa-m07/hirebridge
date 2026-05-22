import { API } from '@/api/axios';

export const userService = {
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return API.post('/users/upload-resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};
