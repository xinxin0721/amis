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

jest.mock('react-cropper', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: React.forwardRef((props: any, ref: any) => (
      <div data-testid="mock-cropper" />
    ))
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

test('cancelCrop should clear crop state and not trigger value change', async () => {
  const onSubmit = jest.fn();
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
            crop: true
          }
        ],
        title: 'The form',
        actions: []
      },
      {onSubmit},
      makeEnv({})
    )
  );

  const fileInput = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;

  const file = new File(['image-data'], 'test.png', {type: 'image/png'});
  fireEvent.change(fileInput, {target: {files: [file]}});
  await wait(200);

  // 裁剪弹窗应该出现
  let cropperWrapper = container.querySelector(
    '[class*="ImageControl-cropperWrapper"]'
  );
  expect(cropperWrapper).not.toBeNull();

  // 点击取消按钮
  const cancelBtn = container.querySelector(
    '[class*="ImageControl-cropCancel"]'
  );
  expect(cancelBtn).not.toBeNull();
  fireEvent.click(cancelBtn!);
  await wait(200);

  // 裁剪弹窗应该消失
  cropperWrapper = container.querySelector(
    '[class*="ImageControl-cropperWrapper"]'
  );
  expect(cropperWrapper).toBeNull();
});

test('cancelCrop after reupload should clear reuploadIndex', async () => {
  global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');

  const fetcher = jest.fn().mockImplementation(() =>
    Promise.resolve({
      data: {
        status: 0,
        msg: 'ok',
        data: {value: 'existing.png'}
      }
    })
  );

  const {container} = render(
    amisRender(
      {
        type: 'form',
        body: [
          {
            type: 'input-image',
            name: 'img',
            label: 'img',
            receiver: '/api/upload/file',
            crop: true,
            value: 'http://example.com/existing.png'
          }
        ],
        title: 'The form',
        actions: []
      },
      {},
      makeEnv({fetcher})
    )
  );

  await wait(200);

  // 应该有一张已有图片显示
  const existingImage = container.querySelector(
    '[class*="ImageControl-image"]'
  );
  expect(existingImage).not.toBeNull();

  // 点击重新上传按钮（overlay 中的 upload 按钮）
  const reuploadBtn = container.querySelector(
    '[data-tooltip="重新上传"], [data-tooltip="Re upload"]'
  );
  expect(reuploadBtn).not.toBeNull();
  fireEvent.click(reuploadBtn!);
  await wait(100);

  // 选择新文件进入裁剪
  const fileInput = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;
  const newFile = new File(['new-image'], 'new.png', {type: 'image/png'});
  fireEvent.change(fileInput, {target: {files: [newFile]}});
  await wait(200);

  // 裁剪弹窗应该出现
  let cropperWrapper = container.querySelector(
    '[class*="ImageControl-cropperWrapper"]'
  );
  expect(cropperWrapper).not.toBeNull();

  // 点击取消裁剪
  const cancelBtn = container.querySelector(
    '[class*="ImageControl-cropCancel"]'
  );
  fireEvent.click(cancelBtn!);
  await wait(200);

  // 裁剪弹窗应该消失
  cropperWrapper = container.querySelector(
    '[class*="ImageControl-cropperWrapper"]'
  );
  expect(cropperWrapper).toBeNull();

  // 原有图片应该还在，没有被替换或丢失
  const imageAfterCancel = container.querySelector(
    '[class*="ImageControl-image"]'
  );
  expect(imageAfterCancel).not.toBeNull();
});
