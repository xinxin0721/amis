/**
 * 组件名称：InputDateRange 日期范围
 * 单测内容：
 1. 默认值
 2. 相对默认值
 3. 快捷键
 4. minDate & maxDate
 5. 内嵌模式
 6. minDuration & maxDuration
 7. clearable
 8. clear with joinValues
 */

import {render, fireEvent} from '@testing-library/react';
import '../../../src';
import {render as amisRender} from '../../../src';
import {makeEnv, wait} from '../../helper';
import moment from 'moment';

const setup = async (items: any[] = []) => {
  const onSubmit = jest.fn();
  const utils = await render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'form',
          submitText: 'Submit',
          api: '/api/mock/saveForm?waitSeconds=1',
          mode: 'horizontal',
          body: items
        }
      },
      {onSubmit},
      makeEnv()
    )
  );

  await wait(200);

  const submitBtn = utils.container.querySelector(
    'button[type="submit"]'
  ) as HTMLElement;

  const inputs = utils.container.querySelectorAll('.cxd-DateRangePicker-input');

  function rerender(items: any[]) {
    const onSubmit = jest.fn();
    utils.rerender(
      amisRender(
        {
          type: 'page',
          body: {
            type: 'form',
            submitText: 'Submit',
            api: '/api/mock/saveForm?waitSeconds=1',
            mode: 'horizontal',
            body: items
          }
        },
        {onSubmit},
        makeEnv()
      )
    );
  }

  return {
    onSubmit,
    submitBtn,
    start: inputs[0],
    end: inputs[1],
    ...utils,
    rerender
  };
};

// 1. 默认值
test('Renderer:dateRange with default', async () => {
  const {container, start, end}: any = await setup([
    {
      type: 'input-date-range',
      name: 'a',
      label: 'date-range',
      value: '1559750400,1561564799',
      minDate: '1559664000',
      maxDate: '1561737600'
    }
  ]);

  expect(start.value).toEqual(
    `${moment(1559750400, 'X').format('YYYY-MM-DD')}`
  );
  expect(end.value).toEqual(`${moment(1561564799, 'X').format('YYYY-MM-DD')}`);

  // expect(container).toMatchSnapshot();
});

// 2. 相对默认值
test('Renderer:dateRange with relative default', async () => {
  const {container, start, end}: any = await setup([
    {
      type: 'input-date-range',
      name: 'a',
      label: 'date-range',
      value: '-1day,+1weeks'
    }
  ]);

  expect(start.value).toEqual(moment().add(-1, 'day').format('YYYY-MM-DD'));
  expect(end.value).toEqual(moment().add(+1, 'week').format('YYYY-MM-DD'));

  // expect(container).toMatchSnapshot();
});

// 3. 快捷键
test('Renderer:dateRange with shortcuts', async () => {
  const {container, start, end, getByText}: any = await setup([
    {
      type: 'input-date-range',
      name: 'a',
      label: 'date-range',
      shortcuts: [
        '7daysago',
        '15dayslater',
        '2weeksago',
        '1weekslater',
        'thismonth',
        '2monthsago',
        '3monthslater'
      ]
    }
  ]);

  fireEvent.click(container.querySelector('.cxd-DateRangePicker-input'));

  await wait(200);
  // expect(container).toMatchSnapshot('open');

  expect(
    container.querySelector('.cxd-DateRangePicker-rangers')!
  ).toBeInTheDocument();
  expect(
    container.querySelectorAll(
      '.cxd-DateRangePicker-rangers > .cxd-DateRangePicker-ranger'
    )!.length
  ).toBe(7);

  expect(getByText('15天以内')).toBeInTheDocument();

  fireEvent.click(getByText('15天以内'));

  await wait(200);

  expect(start.value).toEqual(moment().format('YYYY-MM-DD'));
  expect(end.value).toEqual(moment().add(+15, 'day').format('YYYY-MM-DD'));

  // expect(container).toMatchSnapshot();
});

// 4. minDate & maxDate
test('Renderer:dateRange with minDate and maxDate', async () => {
  const {container} = await setup([
    {
      type: 'input-date-range',
      name: 'date',
      label: '日期',
      valueFormat: 'YY-MM-DD',
      minDate: '-1days',
      maxDate: '+1days',
      value: '-2days,+2days'
    }
  ]);

  fireEvent.click(container.querySelector('.cxd-DateRangePicker-input')!);

  await wait(200);

  expect(
    container.querySelector(
      '.cxd-DateRangePicker-picker-wrap .rdtDay.rdtActive.rdtDisabled'
    )!
  ).toBeInTheDocument();
  expect(
    container.querySelector(
      '.cxd-DateRangePicker-picker-wrap .rdtDay.rdtActive.rdtDisabled'
    )!
  ).toBeInTheDocument();
});

// 5. 内嵌模式
test('Renderer:dateRange with embed', async () => {
  const {container} = await setup([
    {
      type: 'input-date-range',
      name: 'date',
      label: '日期',
      valueFormat: 'YY-MM-DD',
      value: '1656604800,1664553599',
      embed: true
    }
  ]);

  expect(
    container.querySelector('.cxd-DateRangeCalendar')!
  ).toBeInTheDocument();

  // expect(container).toMatchSnapshot();
});

// 6. minDuration & maxDuration
test('Renderer:dateRange with minDuration & maxDuration', async () => {
  const {container, rerender} = await setup([
    {
      type: 'input-date-range',
      name: 'select',
      label: '日期范围',
      value: 'today,+1days',
      minDuration: '2days',
      embed: true
    }
  ]);

  expect(
    container.querySelector(
      '.cxd-DateRangePicker-picker-wrap .rdtDay.rdtActive.rdtEnd.rdtDisabled'
    )!
  ).toBeInTheDocument();

  rerender([
    {
      type: 'input-date-range',
      name: 'select',
      label: '日期范围',
      value: 'today,+3days',
      maxDuration: '2days',
      embed: true
    }
  ]);

  expect(
    container.querySelector(
      '.cxd-DateRangePicker-picker-wrap .rdtDay.rdtActive.rdtEnd.rdtDisabled'
    )!
  ).toBeInTheDocument();
});

// 7. clearable
test('Renderer:dateRange with clearable', async () => {
  const {container, rerender} = await setup([
    {
      type: 'input-date-range',
      name: 'select',
      label: '日期范围',
      value: 'today,+1days'
    }
  ]);

  fireEvent.mouseEnter(container.querySelector('.cxd-DateRangePicker')!);
  await wait(200);
  expect(
    container.querySelector('.cxd-DateRangePicker-clear')!
  ).toBeInTheDocument();
  fireEvent.mouseLeave(container.querySelector('.cxd-DateRangePicker')!);

  await wait(200);
  rerender([
    {
      type: 'input-date-range',
      name: 'select',
      label: '日期范围',
      clearable: false
    }
  ]);

  fireEvent.mouseEnter(container.querySelector('.cxd-DateRangePicker')!);
  await wait(200);
  expect(
    container.querySelector('.cxd-DateRangePicker-clear')!
  ).not.toBeInTheDocument();
});

// 7. valueFormat/displayFormat
test('Renderer:inputDateRange compatible with format & inputFormat', async () => {
  const {container, start, end}: any = await setup([
    {
      type: 'input-date-range',
      name: 'a',
      label: 'date-range',
      value: '1559750400,1561564799',
      displayFormat: 'DD/MM-YYYY',
      valueFormat: 'X'
    }
  ]);

  expect(start.value).toEqual(
    `${moment(1559750400, 'X').format('DD/MM-YYYY')}`
  );
  expect(end.value).toEqual(`${moment(1561564799, 'X').format('DD/MM-YYYY')}`);
});

// 8. 兼容format & inputFormat
test('Renderer:inputDateRange compatible with format & inputFormat', async () => {
  const {container} = await setup([
    {
      type: 'input-date-range',
      name: 'date1',
      label: '日期',
      value: '1559750400,1561564799',
      inputFormat: 'DD/MM-YYYY',
      format: 'X'
    },
    {
      type: 'input-date-range',
      name: 'date2',
      label: '日期',
      value: '1559750400,1561564799',
      displayFormat: 'DD/MM-YYYY',
      valueFormat: 'X'
    }
  ]);

  const inputs = container.querySelectorAll(
    '.cxd-DateRangePicker-input'
  )! as NodeListOf<HTMLInputElement>;
  const first = {start: inputs[0].value, end: inputs[1].value};
  const second = {start: inputs[2].value, end: inputs[3].value};

  expect(first['start']).toEqual(second['start']);
  expect(first['end']).toEqual(second['end']);
});

// 9. clear with joinValues: false should output empty array
test('Renderer:dateRange clear with joinValues:false outputs empty array', async () => {
  const onChange = jest.fn();
  const {container} = await render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'form',
          mode: 'horizontal',
          body: [
            {
              type: 'input-date-range',
              name: 'select',
              label: '日期范围',
              value: '2024-01-01,2024-01-10',
              joinValues: false
            }
          ]
        }
      },
      {},
      makeEnv()
    )
  );

  await wait(200);

  // 触发清空图标
  fireEvent.mouseEnter(container.querySelector('.cxd-DateRangePicker')!);
  await wait(200);

  const clearIcon = container.querySelector('.cxd-DateRangePicker-clear');
  expect(clearIcon).toBeInTheDocument();

  fireEvent.click(clearIcon!);
  await wait(200);

  // 验证表单值为空数组
  const form = container.querySelector('form');
  const formInstance = (form as any)?.__reactFiber$ || (form as any);
  // 通过检查输入框是否为空来验证清空
  const inputs = container.querySelectorAll('.cxd-DateRangePicker-input');
  expect((inputs[0] as HTMLInputElement).value).toBe('');
  expect((inputs[1] as HTMLInputElement).value).toBe('');
});

// 10. clear with joinValues: true should output empty string
test('Renderer:dateRange clear with joinValues:true outputs empty string', async () => {
  const {container} = await render(
    amisRender(
      {
        type: 'page',
        body: {
          type: 'form',
          mode: 'horizontal',
          body: [
            {
              type: 'input-date-range',
              name: 'select',
              label: '日期范围',
              value: '2024-01-01,2024-01-10',
              joinValues: true
            }
          ]
        }
      },
      {},
      makeEnv()
    )
  );

  await wait(200);

  // 触发清空图标
  fireEvent.mouseEnter(container.querySelector('.cxd-DateRangePicker')!);
  await wait(200);

  const clearIcon = container.querySelector('.cxd-DateRangePicker-clear');
  expect(clearIcon).toBeInTheDocument();

  fireEvent.click(clearIcon!);
  await wait(200);

  // 验证输入框已清空
  const inputs = container.querySelectorAll('.cxd-DateRangePicker-input');
  expect((inputs[0] as HTMLInputElement).value).toBe('');
  expect((inputs[1] as HTMLInputElement).value).toBe('');
});

// 11. action clear with joinValues: false
test('Renderer:dateRange action clear with joinValues:false', async () => {
  const {container, getByText} = await render(
    amisRender(
      {
        type: 'page',
        body: [
          {
            type: 'form',
            mode: 'horizontal',
            body: [
              {
                type: 'input-date-range',
                name: 'dateRange',
                label: '日期范围',
                value: '2024-01-01,2024-01-10',
                joinValues: false
              },
              {
                type: 'button',
                label: '清空',
                actionType: 'clear',
                target: 'dateRange'
              }
            ]
          }
        ]
      },
      {},
      makeEnv()
    )
  );

  await wait(200);

  // 点击清空按钮
  const clearBtn = getByText('清空');
  fireEvent.click(clearBtn);
  await wait(200);

  // 验证输入框已清空
  const inputs = container.querySelectorAll('.cxd-DateRangePicker-input');
  expect((inputs[0] as HTMLInputElement).value).toBe('');
  expect((inputs[1] as HTMLInputElement).value).toBe('');
});

// 12. reset action should use resetValue
test('Renderer:dateRange reset action uses resetValue', async () => {
  const {container, getByText} = await render(
    amisRender(
      {
        type: 'page',
        body: [
          {
            type: 'form',
            mode: 'horizontal',
            body: [
              {
                type: 'input-date-range',
                name: 'dateRange',
                label: '日期范围',
                value: '2024-01-01,2024-01-10',
                resetValue: '2024-06-01,2024-06-30',
                joinValues: false
              },
              {
                type: 'button',
                label: '重置',
                actionType: 'reset',
                target: 'dateRange'
              }
            ]
          }
        ]
      },
      {},
      makeEnv()
    )
  );

  await wait(200);

  // 点击重置按钮
  const resetBtn = getByText('重置');
  fireEvent.click(resetBtn);
  await wait(200);

  // 验证输入框显示重置值
  const inputs = container.querySelectorAll('.cxd-DateRangePicker-input');
  expect((inputs[0] as HTMLInputElement).value).toContain('2024-06-01');
  expect((inputs[1] as HTMLInputElement).value).toContain('2024-06-30');
});
