import { apiClient } from './api';
import { FieldWorker } from '@/types';
import { MOCK_FIELD_WORKERS } from '@/mock-data';

export const workerService = {
  async getWorkers(departmentId?: string): Promise<FieldWorker[]> {
    try {
      const response = await apiClient.get('/workers', { params: { departmentId } });
      return response.data;
    } catch {
      if (departmentId) {
        return MOCK_FIELD_WORKERS.filter((w) => w.departmentId === departmentId);
      }
      return MOCK_FIELD_WORKERS;
    }
  },
};
