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

test('EventAction:copy with copyFormat', async () => {
  const copy = jest.fn();
  const {getByText}: any = render(
    amisRender(
      {
        type: 'page',
        data: {
          user: {name: '张三'}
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
                      content: '${user.name}',
                      copyFormat: 'text'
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
    expect(copy).toHaveBeenCalled();
  });
  expect(copy.mock.calls[0][0]).toEqual('张三');
  expect(copy.mock.calls[0][1]).toEqual({format: 'text'});
});

test('EventAction:copy with empty content should throw', async () => {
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
          }
        ]
      },
      {},
      makeEnv({copy})
    )
  );

  fireEvent.click(getByText('复制空内容'));
  await waitFor(() => {
    expect(copy).not.toHaveBeenCalled();
  });

  consoleError.mockRestore();
});

test('EventAction:copy renders template with row context', async () => {
  const copy = jest.fn();
  const {getByText, getAllByText}: any = render(
    amisRender(
      {
        type: 'page',
        body: [
          {
            type: 'crud',
            data: {
              items: [
                {id: 1, name: 'Alice'},
                {id: 2, name: 'Bob'}
              ]
            },
            columns: [
              {name: 'name', label: '姓名'},
              {
                type: 'button',
                label: '复制',
                onEvent: {
                  click: {
                    actions: [
                      {
                        actionType: 'copy',
                        args: {
                          content: '${name}'
                        }
                      }
                    ]
                  }
                }
              }
            ]
          }
        ]
      },
      {},
      makeEnv({copy})
    )
  );

  const buttons = getAllByText('复制');
  fireEvent.click(buttons[0]);
  await waitFor(() => {
    expect(copy).toHaveBeenCalled();
  });
  expect(copy.mock.calls[0][0]).toEqual('Alice');

  fireEvent.click(buttons[1]);
  await waitFor(() => {
    expect(copy).toHaveBeenCalledTimes(2);
  });
  expect(copy.mock.calls[1][0]).toEqual('Bob');
});
