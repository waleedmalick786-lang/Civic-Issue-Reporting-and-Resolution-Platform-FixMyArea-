import { apiClient, IS_DEMO_MODE } from './api';
import { IssueCategory } from '@/types';
import { ISSUE_CATEGORIES } from '@/constants';

export interface CreateCategoryInput {
  name: string;
  description: string;
  iconName?: string;
  color?: string;
}

export interface UpdateCategoryInput {
  name: string;
  description: string;
  iconName?: string;
  color?: string;
  isActive?: boolean;
}

export const categoryService = {
  async getCategories(includeInactive = false): Promise<IssueCategory[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<IssueCategory[]>('/categories', {
        params: includeInactive ? { includeInactive: true } : undefined,
      });
      return response.data;
    }
    return ISSUE_CATEGORIES;
  },

  async createCategory(input: CreateCategoryInput): Promise<IssueCategory> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<IssueCategory>('/categories', input);
      return response.data;
    }
    throw new Error('Real API required for managing categories.');
  },

  async updateCategory(id: string | number, input: UpdateCategoryInput): Promise<IssueCategory> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.put<IssueCategory>(`/categories/${id}`, input);
      return response.data;
    }
    throw new Error('Real API required for updating categories.');
  },

  async toggleCategoryStatus(id: string | number, isActive: boolean): Promise<IssueCategory> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.patch<IssueCategory>(`/categories/${id}/status`, null, {
        params: { isActive },
      });
      return response.data;
    }
    throw new Error('Real API required for toggling category status.');
  },

  async deleteCategory(id: string | number): Promise<void> {
    if (!IS_DEMO_MODE) {
      await apiClient.delete(`/categories/${id}`);
      return;
    }
    throw new Error('Real API required for deleting categories.');
  },
};
