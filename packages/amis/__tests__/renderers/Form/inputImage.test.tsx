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

// mock react-cropper（lazy import 需要 __esModule + default）
jest.mock('react-cropper', () => ({
  __esModule: true,
  default: (props: any) => {
    React.useEffect(() => {
      if (props.onInitialized) {
        props.onInitialized({
          getCroppedCanvas: () => ({
            toBlob: (cb: Function) =>
              cb(new Blob(['cropped'], {type: 'image/png'}))
          }),
          rotate: jest.fn()
        });
      }
    }, []);
    return <div data-testid="mock-cropper" />;
  }
}));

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

// 辅助：在 Dropzone 可用时，选择文件 → 裁剪弹窗出现 → 确认裁剪 → 上传
async function uploadImageWithCrop(container: HTMLElement, fileName: string) {
  // 每次重新获取 file input（因为 Dropzone 可能被卸载重建）
  const fileInput = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;
  expect(fileInput).toBeTruthy();

  const file = new File(['file-content'], fileName, {type: 'image/png'});
  fireEvent.change(fileInput, {target: {files: [file]}});
  await wait(200);

  // 裁剪弹窗出现
  const cropperWrapper = container.querySelector(
    '.cxd-ImageControl-cropperWrapper'
  );
  expect(cropperWrapper).toBeTruthy();

  // 点击确认裁剪
  const confirmBtn = container.querySelector(
    '.cxd-ImageControl-cropConfirm'
  ) as HTMLElement;
  expect(confirmBtn).toBeTruthy();
  fireEvent.click(confirmBtn);
  await wait(300);
}

test('Renderer:input-image cancel crop after re-upload should clear reuploadIndex and not trigger onChange', async () => {
  const notify = jest.fn();
  const fetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        msg: 'ok',
        data: {
          value: 'uploaded.png',
          filename: 'uploaded.png',
          url: 'http://amis.com/uploaded.png'
        }
      }
    });
  });
  global.URL.createObjectURL = jest
    .fn()
    .mockReturnValue('blob:http://localhost/preview');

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
      {},
      makeEnv({fetcher, notify})
    )
  );

  // 1. 上传初始图片（选文件 → 裁剪弹窗 → 确认裁剪 → 上传）
  await uploadImageWithCrop(container, 'image1.png');
  expect(fetcher).toHaveBeenCalledTimes(1);

  // 2. 点击重新上传按钮（data-tooltip="重新上传"）
  const reUploadBtn = container.querySelector(
    'a[data-tooltip="重新上传"]'
  ) as HTMLElement;
  expect(reUploadBtn).toBeTruthy();
  fireEvent.click(reUploadBtn);

  // 3. 重新获取 file input，选择新文件 → 进入裁剪弹窗
  const fileInput2 = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;
  expect(fileInput2).toBeTruthy();
  const file2 = new File(['file2'], 'image2.png', {type: 'image/png'});
  fireEvent.change(fileInput2, {target: {files: [file2]}});
  await wait(200);

  // 裁剪弹窗应该出现
  const cropperWrapper = container.querySelector(
    '.cxd-ImageControl-cropperWrapper'
  );
  expect(cropperWrapper).toBeTruthy();

  // 4. 点击取消裁剪
  const cancelBtn = container.querySelector(
    '.cxd-ImageControl-cropCancel'
  ) as HTMLElement;
  expect(cancelBtn).toBeTruthy();
  fireEvent.click(cancelBtn);
  await wait(200);

  // 裁剪弹窗应该消失
  const cropperWrapperAfterCancel = container.querySelector(
    '.cxd-ImageControl-cropperWrapper'
  );
  expect(cropperWrapperAfterCancel).toBeFalsy();

  // fetcher 仍然只被调用 1 次（取消不触发上传/onChange）
  expect(fetcher).toHaveBeenCalledTimes(1);

  // 5. 正常上传新文件（选文件 → 裁剪弹窗 → 确认裁剪 → 上传）
  await uploadImageWithCrop(container, 'image3.png');

  // fetcher 被调用 2 次（初始上传 + 正常新上传）
  expect(fetcher).toHaveBeenCalledTimes(2);
});

test('Renderer:input-image confirm crop after re-upload should replace original image', async () => {
  const fetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        msg: 'ok',
        data: {
          value: 'uploaded.png',
          filename: 'uploaded.png',
          url: 'http://amis.com/uploaded.png'
        }
      }
    });
  });
  global.URL.createObjectURL = jest
    .fn()
    .mockReturnValue('blob:http://localhost/preview');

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
      {},
      makeEnv({fetcher})
    )
  );

  // 1. 上传初始图片
  await uploadImageWithCrop(container, 'image1.png');
  expect(fetcher).toHaveBeenCalledTimes(1);

  // 2. 点击重新上传
  const reUploadBtn = container.querySelector(
    'a[data-tooltip="重新上传"]'
  ) as HTMLElement;
  expect(reUploadBtn).toBeTruthy();
  fireEvent.click(reUploadBtn);

  // 3. 重新获取 file input，选择新文件 → 进入裁剪弹窗
  const fileInput2 = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;
  expect(fileInput2).toBeTruthy();
  const file2 = new File(['file2'], 'image2.png', {type: 'image/png'});
  fireEvent.change(fileInput2, {target: {files: [file2]}});
  await wait(200);

  // 裁剪弹窗出现
  const cropperWrapper = container.querySelector(
    '.cxd-ImageControl-cropperWrapper'
  );
  expect(cropperWrapper).toBeTruthy();

  // 4. 确认裁剪 → 触发上传
  const confirmBtn = container.querySelector(
    '.cxd-ImageControl-cropConfirm'
  ) as HTMLElement;
  expect(confirmBtn).toBeTruthy();
  fireEvent.click(confirmBtn);
  await wait(300);

  // fetcher 被调用 2 次（初始上传 + 重新上传裁剪确认）
  expect(fetcher).toHaveBeenCalledTimes(2);

  // 裁剪弹窗消失
  const cropperWrapperAfter = container.querySelector(
    '.cxd-ImageControl-cropperWrapper'
  );
  expect(cropperWrapperAfter).toBeFalsy();
});

test('Renderer:input-image cancel file dialog after re-upload should clear reuploadIndex', async () => {
  const fetcher = jest.fn().mockImplementation(() => {
    return Promise.resolve({
      data: {
        status: 0,
        msg: 'ok',
        data: {
          value: 'uploaded.png',
          filename: 'uploaded.png',
          url: 'http://amis.com/uploaded.png'
        }
      }
    });
  });
  global.URL.createObjectURL = jest
    .fn()
    .mockReturnValue('blob:http://localhost/preview');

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
      {},
      makeEnv({fetcher})
    )
  );

  // 1. 上传初始图片
  await uploadImageWithCrop(container, 'image1.png');
  expect(fetcher).toHaveBeenCalledTimes(1);

  // 2. 点击重新上传
  const reUploadBtn = container.querySelector(
    'a[data-tooltip="重新上传"]'
  ) as HTMLElement;
  expect(reUploadBtn).toBeTruthy();
  fireEvent.click(reUploadBtn);

  // 3. 模拟用户取消文件对话框（空 files 触发 change + Dropzone 内部触发 onFileDialogCancel）
  const fileInput2 = container.querySelector(
    'input[type=file]'
  )! as HTMLInputElement;
  fireEvent.change(fileInput2, {target: {files: []}});
  await wait(200);

  // 4. 正常上传新文件
  await uploadImageWithCrop(container, 'image2.png');

  // fetcher 被调用 2 次（初始 + 新上传）
  expect(fetcher).toHaveBeenCalledTimes(2);
});
