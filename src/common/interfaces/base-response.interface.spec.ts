import { IBaseResponse } from './base-response.interface';

describe('base-response.interface.spec', () => {
  it('should create a base response structure', () => {
    const response: IBaseResponse<string> = {
      data: 'test data',
    };

    expect(response).toBeDefined();
    expect(typeof response).toBe('object');
    expect(response.data).toBe('test data');
  });

  it('should have these properties', () => {
    const response: IBaseResponse<any> = {
      data: { id: 1, name: 'Test Item' },
      meta: {
        pagination: {
          page: 1,
          lastPage: 10,
          totalRecords: 100,
          sortBy: 'name',
          sortOrder: 'ASC',
          name: 'search-name',
          search: 'test-search',
          status: 'active',
          isFeatured: true,
        },
      },
    };

    expect(JSON.stringify(response)).toEqual(
      '{"data":{"id":1,"name":"Test Item"},"meta":{"pagination":{"page":1,"lastPage":10,"totalRecords":100,"sortBy":"name","sortOrder":"ASC","name":"search-name","search":"test-search","status":"active","isFeatured":true}}}',
    );
  });

  it('should work with minimal structure', () => {
    const response: IBaseResponse<string> = {
      data: 'simple data',
    };

    expect(JSON.stringify(response)).toEqual('{"data":"simple data"}');
  });
});
