import React = require('react');
import PageRenderer from '../../../../amis-core/src/renderers/Form';
import * as renderer from 'react-test-renderer';
import {
  render,
  fireEvent,
  waitFor,
  getByText,
  prettyDOM
} from '@testing-library/react';
import '../../../src';
import {render as amisRender} from '../../../src';
import {makeEnv, wait} from '../../helper';

// mock react-cropper，避免懒加载在测试环境中报错
jest.mock('react-cropper', () => {
  return {
    __esModule: true,
    default: (props: any) => {
      // 模拟 Cropper 组件，提供一个假的 getCroppedCanvas
      React.useEffect(() => {
        if (props.onInitialized) {
          props.onInitialized({
            getCroppedCanvas: () => ({
              toBlob: (cb: Function, type: string, quality: number) => {
                const blob = new File(['cropped'], 'cropped.png', {
                  type: 'image/png'
                });
                cb(blob);
              }
            }),
            rotate: jest.fn()
          });
        }
      }, []);
      return React.createElement('div', {'data-testid': 'mock-cropper'});
    }
  };
});

test('Renderer:input-image autoFill', async () => {
  const fetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        msg: 'ok',
        data: {
          value: 'img.png',
          filename: 'filename.png',
          myUrl: 'http://amis.com/image.png'
        }
      }
    });
  });
  global.URL.createObjectURL = jest.fn();

  const {
    debug,
    container,
    findByText,
    getByLabelText,
    findByPlaceholderText,
    findByDisplayValue
  } = render(
    amisRender(
      {
        type: 'form',
        api: '/api/xxx',
        body: [
          {
            type: 'input-image',
            name: 'img',
            label: 'img',
            receiver: '/api/upload/file',
            autoFill: {
              // 不知道为啥这里不能用 ${url}，可能是有什么地方和真实浏览器不一致
              myUrl: '${myUrl}'
            }
          },
          {
            type: 'input-text',
            name: 'myUrl'
          }
        ],
        title: 'The form',
        actions: []
      },
      {},
      makeEnv({fetcher})
    )
  );

  const fileInput = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;

  const file = new File(['file'], 'ping.png', {
    type: 'image/png'
  });

  fireEvent.change(fileInput, {
    target: {files: [file]}
  });

  await wait(500);

  const textInput = container.querySelector(
    'input[name=myUrl]'
  )! as HTMLInputElement;

  expect(textInput.value).toBe('http://amis.com/image.png');
});

test('Renderer:input-image cancel crop should not change value and should clear reuploadIndex', async () => {
  const onChange = jest.fn();
  const fetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        msg: 'ok',
        data: {
          value: 'new-img.png',
          filename: 'new-img.png',
          url: 'http://amis.com/new-image.png'
        }
      }
    });
  });
  global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');

  const {container} = render(
    amisRender(
      {
        type: 'form',
        api: '/api/xxx',
        body: [
          {
            type: 'input-image',
            name: 'img',
            label: 'img',
            receiver: '/api/upload/file',
            crop: true,
            value: 'http://amis.com/original.png'
          }
        ],
        title: 'The form',
        actions: []
      },
      {onChange},
      makeEnv({fetcher})
    )
  );

  await wait(300);

  // 应该能看到已有的图片
  const items = container.querySelectorAll('.cxd-ImageControl-item');
  expect(items.length).toBe(1);

  // 记录 cancel 前 onChange 的调用次数
  const callCountBefore = onChange.mock.calls.length;

  // 找到重新上传的按钮（overlay 中的 upload 图标按钮，位于 crop 铅笔按钮之后、remove 按钮之前）
  const overlayBtns = container.querySelectorAll(
    '.cxd-Image-overlay a'
  );
  // overlay 按钮顺序：view、crop(铅笔)、upload(重新上传)、remove(清除)
  // 取倒数第二个为重新上传按钮
  expect(overlayBtns.length).toBeGreaterThanOrEqual(2);
  const reUploadButton = overlayBtns[overlayBtns.length - 2] as HTMLElement;
  fireEvent.click(reUploadButton);

  await wait(100);

  // 模拟选择文件
  const fileInput = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;
  const newFile = new File(['newfile'], 'new.png', {type: 'image/png'});
  fireEvent.change(fileInput, {target: {files: [newFile]}});

  await wait(300);

  // 应该出现裁剪弹窗（Cropper 组件）
  const cropper = container.querySelector('[data-testid="mock-cropper"]');
  expect(cropper).toBeTruthy();

  // 点击取消裁剪
  const cancelBtn = container.querySelector(
    '.cxd-ImageControl-cropCancel'
  ) as HTMLElement;
  expect(cancelBtn).toBeTruthy();
  fireEvent.click(cancelBtn);

  await wait(200);

  // 裁剪弹窗应该消失
  const cropperAfterCancel = container.querySelector(
    '[data-testid="mock-cropper"]'
  );
  expect(cropperAfterCancel).toBeFalsy();

  // 原来的图片应该还在
  const itemsAfterCancel = container.querySelectorAll(
    '.cxd-ImageControl-item'
  );
  expect(itemsAfterCancel.length).toBe(1);

  // 取消裁剪不应触发 onChange
  expect(onChange.mock.calls.length).toBe(callCountBefore);

  // 再次点击重新上传，然后选文件、确认裁剪，验证能正常替换
  const overlayBtns2 = container.querySelectorAll(
    '.cxd-Image-overlay a'
  );
  const reUploadButton2 = overlayBtns2[
    overlayBtns2.length - 2
  ] as HTMLElement;
  fireEvent.click(reUploadButton2);

  await wait(100);

  const fileInput2 = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;
  const replaceFile = new File(['replace'], 'replace.png', {
    type: 'image/png'
  });
  fireEvent.change(fileInput2, {target: {files: [replaceFile]}});

  await wait(300);

  // 裁剪弹窗再次出现
  const cropper2 = container.querySelector('[data-testid="mock-cropper"]');
  expect(cropper2).toBeTruthy();

  // 确认裁剪
  const confirmBtn = container.querySelector(
    '.cxd-ImageControl-cropConfirm'
  ) as HTMLElement;
  expect(confirmBtn).toBeTruthy();
  fireEvent.click(confirmBtn);

  await wait(500);

  // 确认裁剪后应该触发上传（fetcher 被调用）
  expect(fetcher).toHaveBeenCalled();
});
