import {
  cleanup,
  fireEvent,
  render,
  waitFor,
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

/**
 * 获取当前表格中显示的 __id 值列表
 */
function getDisplayedIds(container: HTMLElement): number[] {
  const cells = container.querySelectorAll(
    'tbody tr td:first-child .cxd-PlainField'
  );
  return Array.from(cells).map(cell => parseInt(cell.innerHTML, 10));
}

// jsdom 不支持 scrollIntoView，需要 mock
beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
});

// loadDataOnce + loadDataOnceFetchOnFilter=false: 提交搜索表单应重置页码到第 1 页
test('loadDataOnce + loadDataOnceFetchOnFilter=false: filter submit resets page to 1', async () => {
  const mockFetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        data: {
          count: 10,
          rows
        }
      }
    });
  });

  const {container, getByText} = render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'crud',
          api: '/api/mock2/sample',
          syncLocation: false,
          loadDataOnce: true,
          loadDataOnceFetchOnFilter: false,
          perPage: 5,
          filter: {
            body: [
              {
                type: 'input-text',
                name: 'engine',
                label: 'Engine'
              }
            ]
          },
          columns: [
            {name: '__id', label: 'ID'},
            {name: 'engine', label: 'Engine'},
            {name: 'browser', label: 'Browser'}
          ]
        }
      },
      {},
      makeEnv({fetcher: mockFetcher})
    )
  );

  // 等待初始加载：10 条数据，perPage=5，第 1 页显示 __id 1-5
  await waitFor(() => {
    expect(container.querySelectorAll('tbody tr').length).toBe(5);
  });
  expect(getDisplayedIds(container)).toEqual([1, 2, 3, 4, 5]);

  // 翻到第 2 页
  const nextBtn = container.querySelector('.cxd-Pagination-next')!;
  fireEvent.click(nextBtn);
  await wait(300);
  expect(getDisplayedIds(container)).toEqual([6, 7, 8, 9, 10]);

  // 提交过滤表单：输入 engine=Gecko（匹配 __id 6-10，共 5 条）
  const engineInput = container.querySelector('input[name="engine"]')!;
  fireEvent.change(engineInput, {target: {value: 'Gecko'}});
  const searchBtn = getByText('搜索');
  fireEvent.click(searchBtn);
  await wait(300);

  // 应重置到第 1 页并显示过滤结果
  await waitFor(() => {
    expect(getDisplayedIds(container)).toEqual([6, 7, 8, 9, 10]);
  });

  // 不应重新请求 API（仅初始化时请求了 1 次）
  expect(mockFetcher).toHaveBeenCalledTimes(1);
});

// loadDataOnce + loadDataOnceFetchOnFilter=false: 清空搜索应重置页码到第 1 页
test('loadDataOnce + loadDataOnceFetchOnFilter=false: filter reset resets page to 1', async () => {
  const mockFetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        data: {
          count: 10,
          rows
        }
      }
    });
  });

  const {container, getByText} = render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'crud',
          api: '/api/mock2/sample',
          syncLocation: false,
          loadDataOnce: true,
          loadDataOnceFetchOnFilter: false,
          perPage: 5,
          filter: {
            body: [
              {
                type: 'input-text',
                name: 'engine',
                label: 'Engine'
              }
            ],
            actions: [
              {type: 'submit', label: '搜索', level: 'primary'},
              {type: 'reset', label: '重置'}
            ]
          },
          columns: [
            {name: '__id', label: 'ID'},
            {name: 'engine', label: 'Engine'},
            {name: 'browser', label: 'Browser'}
          ]
        }
      },
      {},
      makeEnv({fetcher: mockFetcher})
    )
  );

  // 等待初始加载
  await waitFor(() => {
    expect(container.querySelectorAll('tbody tr').length).toBe(5);
  });
  expect(getDisplayedIds(container)).toEqual([1, 2, 3, 4, 5]);

  // 先提交过滤：engine=Gecko（匹配 __id 6-10）
  const engineInput = container.querySelector('input[name="engine"]')!;
  fireEvent.change(engineInput, {target: {value: 'Gecko'}});
  const searchBtn = getByText('搜索');
  fireEvent.click(searchBtn);
  await wait(300);

  await waitFor(() => {
    expect(getDisplayedIds(container)).toEqual([6, 7, 8, 9, 10]);
  });

  // 点击重置按钮，清空搜索条件
  const resetBtn = getByText('重置');
  fireEvent.click(resetBtn);
  await wait(300);

  // 应重置到第 1 页并显示全量数据
  await waitFor(() => {
    expect(getDisplayedIds(container)).toEqual([1, 2, 3, 4, 5]);
  });

  // 不应重新请求 API
  expect(mockFetcher).toHaveBeenCalledTimes(1);
});

// loadDataOnce + loadDataOnceFetchOnFilter=false + autoGenerateFilter: 搜索应重置页码
test('loadDataOnce + loadDataOnceFetchOnFilter=false: autoGenerateFilter submit resets page to 1', async () => {
  const mockFetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        data: {
          count: 10,
          rows
        }
      }
    });
  });

  const {container, getByText} = render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'crud',
          api: '/api/mock2/sample',
          syncLocation: false,
          loadDataOnce: true,
          loadDataOnceFetchOnFilter: false,
          perPage: 5,
          autoGenerateFilter: true,
          columns: [
            {name: '__id', label: 'ID'},
            {
              name: 'engine',
              label: 'Engine',
              searchable: true
            },
            {name: 'browser', label: 'Browser'}
          ]
        }
      },
      {},
      makeEnv({fetcher: mockFetcher})
    )
  );

  // 等待初始加载
  await waitFor(() => {
    expect(container.querySelectorAll('tbody tr').length).toBe(5);
  });
  expect(getDisplayedIds(container)).toEqual([1, 2, 3, 4, 5]);

  // 翻到第 2 页
  const nextBtn = container.querySelector('.cxd-Pagination-next')!;
  fireEvent.click(nextBtn);
  await wait(300);
  expect(getDisplayedIds(container)).toEqual([6, 7, 8, 9, 10]);

  // 通过 autoGenerateFilter 生成的搜索输入框提交过滤
  const engineInput = container.querySelector('input[name="engine"]')!;
  fireEvent.change(engineInput, {target: {value: 'Gecko'}});
  const searchBtn = getByText('搜索');
  fireEvent.click(searchBtn);
  await wait(300);

  // 应重置到第 1 页并显示过滤结果
  await waitFor(() => {
    expect(getDisplayedIds(container)).toEqual([6, 7, 8, 9, 10]);
  });

  // 不应重新请求 API
  expect(mockFetcher).toHaveBeenCalledTimes(1);
});
