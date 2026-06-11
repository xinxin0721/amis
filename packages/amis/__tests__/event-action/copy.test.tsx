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

test('EventAction:copy should render content with event context data', async () => {
  const copy = jest.fn();
  const {getByText}: any = render(
    amisRender(
      {
        type: 'page',
        data: {
          user: {
            name: '张三'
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
                      content: '姓名：${user.name}'
                    }
                  }
                ]
              }
            }
          }
        ]
      },
      {},
      makeEnv({copy})
    )
  );

  fireEvent.click(getByText('复制姓名'));
  await waitFor(() => {
    expect(copy).toHaveBeenCalledTimes(1);
  });
  expect(copy.mock.calls[0][0]).toEqual('姓名：张三');
});

test('EventAction:copy should pass copyFormat to env.copy as-is', async () => {
  const copy = jest.fn();
  const {getByText}: any = render(
    amisRender(
      {
        type: 'page',
        data: {
          name: 'amis'
        },
        body: [
          {
            type: 'action',
            label: '复制富文本',
            onEvent: {
              click: {
                actions: [
                  {
                    actionType: 'copy',
                    args: {
                      content: '<b>${name}</b>',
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
      makeEnv({copy})
    )
  );

  fireEvent.click(getByText('复制富文本'));
  await waitFor(() => {
    expect(copy).toHaveBeenCalledTimes(1);
  });
  expect(copy.mock.calls[0][0]).toEqual('<b>amis</b>');
  expect(copy.mock.calls[0][1]).toEqual({format: 'text/html'});
});

test('EventAction:copy should throw error when content is empty', async () => {
  const copy = jest.fn();
  const errorSpy = jest.spyOn(console, 'error').mockImplementation();
  const {getByText}: any = render(
    amisRender(
      {
        type: 'page',
        body: [
          {
            type: 'action',
            label: '空内容复制',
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
          }
        ]
      },
      {},
      makeEnv({copy})
    )
  );

  fireEvent.click(getByText('空内容复制'));
  await waitFor(() => {
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('content is required')
    );
  });
  expect(copy).not.toHaveBeenCalled();
  errorSpy.mockRestore();
});
