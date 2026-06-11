import {
  cleanup,
  fireEvent,
  render,
  waitFor,
  within,
  screen
} from '@testing-library/react';
import '../../src';
import {clearStoresCache, render as amisRender} from '../../src';
import {makeEnv as makeEnvRaw, replaceReactAriaIds, wait} from '../helper';
import rows from '../mockData/rows';
import type {RenderOptions} from '../../src';

afterEach(() => {
  cleanup();
  clearStoresCache();
  jest.useRealTimers();
});

/** 避免updateLocation里的console.error */
const makeEnv = (env?: Partial<RenderOptions>) =>
  makeEnvRaw({updateLocation: () => {}, ...env});

// 主要用来验证是否可以回显正确，如果外部存在同名变量是否不影响 filter
test('CRUD filter1', async () => {
  const mockFetcher = jest.fn().mockImplementation((api: any) => {
    return Promise.resolve({
      data: {
        status: 0,
        data: {
          items: [{id: 1, a: 'a1', b: 'b1'}]
        }
      }
    });
  });
  const {container} = render(
    amisRender(
      {
        type: 'page',
        data: {b: '2'},
        body: {
          type: 'crud',
          api: '/api/mock2/sample',
          filter: {
            body: [
              {
                type: 'input-text',
                name: 'a'
              },
              {
                type: 'input-text',
                name: 'b'
              }
            ]
          },
          columns: [
            {
              name: 'id',
              label: 'ID'
            },
            {
              name: 'a',
              label: 'A'
            },
            {
              name: 'b',
              label: 'B'
            }
          ]
        }
      },
      {
        location: {
          pathname: '/mock2/sample',
          search: '?a=1',
          query: ''
        } as any
      },
      makeEnv({fetcher: mockFetcher})
    )
  );
  await wait(500);
  const a = container.querySelector('input[name="a"]')!;
  const b = container.querySelector('input[name="b"]')!;
  expect(a).toBeTruthy();
  expect(a.nodeValue).not.toBe('1');

  // 因为数据不在 query 里面，所以不显示是正常的
  expect(b).toBeTruthy();
  expect(b.nodeValue).not.toBe('');
});

// 验证 autoGenerateFilter 模式是否表现一致
test('CRUD filter2', async () => {
  const mockFetcher = jest.fn().mockImplementation((api: any) => {
    return Promise.resolve({
      data: {
        status: 0,
        data: {
          items: [{id: 1, a: 'a1', b: 'b1'}]
        }
      }
    });
  });
  const {container} = render(
    amisRender(
      {
        type: 'page',
        data: {b: '2'},
        body: {
          type: 'crud',
          api: '/api/mock2/sample',
          autoGenerateFilter: true,
          columns: [
            {
              name: 'id',
              label: 'ID'
            },
            {
              name: 'a',
              searchable: true,
              label: 'A'
            },
            {
              name: 'b',
              searchable: true,
              label: 'B'
            }
          ]
        }
      },
      {
        location: {
          pathname: '/mock2/sample',
          search: '?a=1',
          query: ''
        } as any
      },
      makeEnv({fetcher: mockFetcher})
    )
  );
  await wait(500);
  const a = container.querySelector('input[name="a"]')!;
  const b = container.querySelector('input[name="b"]')!;
  expect(a).toBeTruthy();
  expect(a.nodeValue).not.toBe('1');

  // 因为数据不在 query 里面，所以不显示是正常的
  expect(b).toBeTruthy();
  expect(b.nodeValue).not.toBe('');
});

// picker 的话，不应该回显任何数据
test('Picker filter1', async () => {
  const mockFetcher = jest.fn().mockImplementation((api: any) => {
    return Promise.resolve({
      data: {
        status: 0,
        data: {
          items: [{id: 1, a: 'a1', b: 'b1'}]
        }
      }
    });
  });
  let container: HTMLElement;
  const renderResult: any = render(
    amisRender(
      {
        type: 'page',
        data: {b: '2'},
        body: {
          type: 'form',
          body: [
            {
              type: 'picker',
              name: 'xxx',
              source: '/api/mock2/sample',
              pickerSchema: {
                type: 'crud',
                filter: {
                  body: [
                    {
                      type: 'input-text',
                      name: 'a'
                    },
                    {
                      type: 'input-text',
                      name: 'b'
                    }
                  ]
                },
                columns: [
                  {
                    name: 'id',
                    label: 'ID'
                  },
                  {
                    name: 'a',
                    label: 'A'
                  },
                  {
                    name: 'b',
                    label: 'B'
                  }
                ]
              }
            }
          ]
        }
      },
      {
        location: {
          pathname: '/mock2/sample',
          search: '?a=1',
          query: ''
        } as any
      },
      makeEnv({fetcher: mockFetcher, getModalContainer: () => container} as any)
    )
  );
  container = renderResult.container;

  await wait(200);
  const pickerBtn = container.querySelector('span.cxd-Picker-btn')!;
  expect(pickerBtn).toBeTruthy();

  fireEvent.click(pickerBtn);

  await wait(1000);
  const a = container.querySelector('input[name="a"]')!;
  const b = container.querySelector('input[name="b"]')!;

  // picker 里面不应该自动回显任何数据
  expect(a).toBeTruthy();
  expect(a.nodeValue).not.toBe('');

  // picker 里面不应该自动回显任何数据
  expect(b).toBeTruthy();
  expect(b.nodeValue).not.toBe('');
});

// picker 的话，不应该回显任何数据
// autoGenerateFilter 模式也一样
test('Picker filter2', async () => {
  const mockFetcher = jest.fn().mockImplementation((api: any) => {
    return Promise.resolve({
      data: {
        status: 0,
        data: {
          items: [{id: 1, a: 'a1', b: 'b1'}]
        }
      }
    });
  });
  let container: HTMLElement;
  const renderResult: any = render(
    amisRender(
      {
        type: 'page',
        data: {b: '2'},
        body: {
          type: 'form',
          body: [
            {
              type: 'picker',
              name: 'xxx',
              source: '/api/mock2/sample',
              pickerSchema: {
                type: 'crud',
                autoGenerateFilter: true,
                columns: [
                  {
                    name: 'id',
                    label: 'ID'
                  },
                  {
                    name: 'a',
                    label: 'A',
                    searchable: true
                  },
                  {
                    name: 'b',
                    label: 'B',
                    searchable: true
                  }
                ]
              }
            }
          ]
        }
      },
      {
        location: {
          pathname: '/mock2/sample',
          search: '?a=1',
          query: ''
        } as any
      },
      makeEnv({fetcher: mockFetcher, getModalContainer: () => container} as any)
    )
  );
  container = renderResult.container;

  await wait(200);
  const pickerBtn = container.querySelector('span.cxd-Picker-btn')!;
  expect(pickerBtn).toBeTruthy();

  fireEvent.click(pickerBtn);

  await wait(1000);
  const a = container.querySelector('input[name="a"]')!;
  const b = container.querySelector('input[name="b"]')!;

  // picker 里面不应该自动回显任何数据
  expect(a).toBeTruthy();
  expect(a.nodeValue).not.toBe('');

  // picker 里面不应该自动回显任何数据
  expect(b).toBeTruthy();
  expect(b.nodeValue).not.toBe('');
});

// loadDataOnce + loadDataOnceFetchOnFilter=false 前端过滤模式
// 翻页后提交搜索，page 应重置为 1，不重新请求 API
test('CRUD filter loadDataOnce submit should reset page', async () => {
  const mockFetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        msg: '',
        data: {
          count: 10,
          rows: rows
        }
      }
    });
  });

  const {container, findByText} = render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'crud',
          api: '/api/mock2/sample',
          syncLocation: false,
          loadDataOnce: true,
          loadDataOnceFetchOnFilter: false,
          autoJumpToTopOnPagerChange: false,
          perPage: 5,
          filter: {
            body: [
              {
                type: 'input-text',
                name: 'engine',
                placeholder: 'engine'
              }
            ]
          },
          columns: [
            {name: 'engine', label: 'Engine', searchable: true},
            {name: 'browser', label: 'Browser'},
            {name: 'version', label: 'Version'}
          ]
        }
      },
      {},
      makeEnv({fetcher: mockFetcher})
    )
  );

  // 等待首次加载完成，第1页显示5条
  await waitFor(() => {
    expect(container.querySelectorAll('tbody>tr').length).toBe(5);
  });
  expect(mockFetcher).toHaveBeenCalledTimes(1);

  // 翻到第 2 页
  fireEvent.click(
    within(container.querySelector('.cxd-Pagination')!).getByText('2')
  );
  await wait(500);
  expect(
    container.querySelector('.cxd-Pagination-pager-item.is-active')!
  ).toHaveTextContent('2');

  // 确认第2页显示了后5条数据（Gecko 引擎）
  expect(container.querySelectorAll('tbody>tr').length).toBe(5);

  // 输入搜索条件并提交
  const input = container.querySelector('input[name="engine"]')!;
  fireEvent.change(input, {target: {value: 'Trident'}});
  await wait(100);

  const searchBtn = await findByText('搜索');
  fireEvent.click(searchBtn);
  await wait(500);

  // 不重新请求 API
  expect(mockFetcher).toHaveBeenCalledTimes(1);
  // 过滤后 Trident 引擎共 5 条，perPage=5 恰好 1 页
  // 重点：page 回到 1 后应显示全部 5 条 Trident 数据，而非空列表
  const trs = container.querySelectorAll('tbody>tr');
  expect(trs.length).toBe(5);
  // 确认显示的是 Trident 数据（第一行 engine 列）
  expect(trs[0].querySelector('td:first-child')!.textContent).toContain(
    'Trident'
  );
});

// loadDataOnce + loadDataOnceFetchOnFilter=false 前端过滤模式
// 翻页后清空搜索，page 应重置为 1，不重新请求 API
test('CRUD filter loadDataOnce reset should reset page', async () => {
  const mockFetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        msg: '',
        data: {
          count: 10,
          rows: rows
        }
      }
    });
  });

  const {container, findByText} = render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'crud',
          api: '/api/mock2/sample',
          syncLocation: false,
          loadDataOnce: true,
          loadDataOnceFetchOnFilter: false,
          autoJumpToTopOnPagerChange: false,
          perPage: 5,
          filter: {
            body: [
              {
                type: 'input-text',
                name: 'engine',
                placeholder: 'engine'
              }
            ],
            actions: [
              {type: 'submit', label: '搜索', level: 'primary'},
              {type: 'reset', label: '重置'}
            ]
          },
          columns: [
            {name: 'engine', label: 'Engine', searchable: true},
            {name: 'browser', label: 'Browser'},
            {name: 'version', label: 'Version'}
          ]
        }
      },
      {},
      makeEnv({fetcher: mockFetcher})
    )
  );

  // 等待首次加载完成
  await waitFor(() => {
    expect(container.querySelectorAll('tbody>tr').length).toBe(5);
  });
  expect(mockFetcher).toHaveBeenCalledTimes(1);

  // 翻到第 2 页
  fireEvent.click(
    within(container.querySelector('.cxd-Pagination')!).getByText('2')
  );
  await wait(500);
  expect(
    container.querySelector('.cxd-Pagination-pager-item.is-active')!
  ).toHaveTextContent('2');

  // 点击重置
  const resetBtn = await findByText('重置');
  fireEvent.click(resetBtn);
  await wait(500);

  // 不重新请求 API
  expect(mockFetcher).toHaveBeenCalledTimes(1);
  // page 回到 1
  expect(
    container.querySelector('.cxd-Pagination-pager-item.is-active')
  )?.toHaveTextContent('1');
  // 全量数据第 1 页（5条）
  expect(container.querySelectorAll('tbody>tr').length).toBe(5);
});
