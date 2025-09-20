export interface IBaseResponse<T = any> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      lastPage: number;
      totalRecords: number;
      sortBy?: string;
      sortOrder?: 'ASC' | 'DESC';
      name?: string;
      search?: string;
      status?: string;
      isFeatured?: boolean;
    };
  };
}
