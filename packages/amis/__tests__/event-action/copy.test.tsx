import {fireEvent, render, waitFor} from '@testing-library/react';
import '../../src';
import {render as amisRender} from '../../src';
import {makeEnv} from '../helper';

test('EventAction:copy', async () => {
  const copy = jest.fn();
  const {getByText, container}: any = render(
    amisRender(
      {
        type: 'page',
        data: {
          content: 'http://www.baidu.com'
        },
        body: [
          {
            type: 'action',
            label: '复制',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      content: 'the content is ${content}'
                    }
                  }
                ]
              }
            }
          },
          {
            type: 'button',
            label: '复制富文本',
            level: 'primary',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      format: 'text/html',
                      content:
                        'the content is <a href="http://www.baidu.com">link</a> <b>bold</b>'
                    }
                  }
                ]
              }
            }
          }
        ]
      },
      {},
      makeEnv({
        copy
      })
    )
  );

  fireEvent.click(getByText('复制'));
  await waitFor(() => {
    expect(copy).toHaveBeenCalled();
  });
  expect(copy.mock.calls[0][0]).toEqual('the content is http://www.baidu.com');

  fireEvent.click(getByText('复制富文本'));
  await waitFor(() => {
    expect(copy).toHaveBeenCalled();
  });
  expect(copy.mock.calls[1][0]).toEqual(
    'the content is <a href="http://www.baidu.com">link</a> <b>bold</b>'
  );
  expect(copy.mock.calls[1][1]).toEqual({format: undefined});
});

test('EventAction:copy with context data', async () => {
  const copy = jest.fn();
  const {getByText}: any = render(
    amisRender(
      {
        type: 'page',
        data: {
          user: {
            name: '张三',
            age: 28
          }
        },
        body: [
          {
            type: 'action',
            label: '复制姓名',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      content: '${user.name}'
                    }
                  }
                ]
              }
            }
          },
          {
            type: 'action',
            label: '复制组合信息',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      content: '姓名：${user.name}，年龄：${user.age}'
                    }
                  }
                ]
              }
            }
          }
        ]
      },
      {},
      makeEnv({
        copy
      })
    )
  );

  fireEvent.click(getByText('复制姓名'));
  await waitFor(() => {
    expect(copy).toHaveBeenCalled();
  });
  expect(copy.mock.calls[0][0]).toEqual('张三');

  fireEvent.click(getByText('复制组合信息'));
  await waitFor(() => {
    expect(copy).toHaveBeenCalledTimes(2);
  });
  expect(copy.mock.calls[1][0]).toEqual('姓名：张三，年龄：28');
});

test('EventAction:copy with copyFormat', async () => {
  const copy = jest.fn();
  const {getByText}: any = render(
    amisRender(
      {
        type: 'page',
        body: [
          {
            type: 'action',
            label: '复制HTML',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      content: '<b>加粗文本</b>',
                      copyFormat: 'text/html'
                    }
                  }
                ]
              }
            }
          }
        ]
      },
      {},
      makeEnv({
        copy
      })
    )
  );

  fireEvent.click(getByText('复制HTML'));
  await waitFor(() => {
    expect(copy).toHaveBeenCalled();
  });
  expect(copy.mock.calls[0][0]).toEqual('<b>加粗文本</b>');
  expect(copy.mock.calls[0][1]).toEqual({format: 'text/html'});
});

test('EventAction:copy with empty content should throw error', async () => {
  const copy = jest.fn();
  const consoleError = jest
    .spyOn(console, 'error')
    .mockImplementation(() => {});

  const {getByText}: any = render(
    amisRender(
      {
        type: 'page',
        body: [
          {
            type: 'action',
            label: '复制空内容',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      content: ''
                    }
                  }
                ]
              }
            }
          },
          {
            type: 'action',
            label: '复制未定义变量',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      content: '${nonexistent.var}'
                    }
                  }
                ]
              }
            }
          }
        ]
      },
      {},
      makeEnv({
        copy
      })
    )
  );

  fireEvent.click(getByText('复制空内容'));
  await waitFor(() => {
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('CopyAction: content is empty')
    );
  });
  expect(copy).not.toHaveBeenCalled();

  consoleError.mockClear();
  fireEvent.click(getByText('复制未定义变量'));
  await waitFor(() => {
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('CopyAction: content is empty')
    );
  });
  expect(copy).not.toHaveBeenCalled();

  consoleError.mockRestore();
});
