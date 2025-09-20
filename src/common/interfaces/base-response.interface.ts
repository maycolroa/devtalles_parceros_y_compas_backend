export interface IBaseResponse<T = any> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      lastPage: number;
      sortBy?: string;
      sortOrder?: 'ASC' | 'DESC';
      name?: string;
    };
  };
}
