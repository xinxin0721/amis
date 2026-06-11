/**
 * exportExcel columns 过滤逻辑单元测试
 */

import {exportExcel} from '../../src/renderers/Table/exportExcel';

// mock file-saver
jest.mock('file-saver', () => ({
  saveAs: jest.fn()
}));

/** 创建 ExcelJS mock，跟踪写入 worksheet 的数据 */
function createMockExcelJS() {
  const cells: Record<string, any> = {};
  let headerValues: any[] | null = null;

  const worksheet = {
    views: [] as any[],
    autoFilter: null as any,
    mergeCells: jest.fn(),
    getRow(rowNum: number) {
      return {
        get values() {
          return headerValues;
        },
        set values(v: any) {
          if (rowNum === 1) {
            headerValues = v;
          }
        },
        getCell(colNum: number) {
          const key = `${rowNum}_${colNum}`;
          if (!cells[key]) {
            cells[key] = {value: null, numFmt: null};
          }
          return cells[key];
        }
      };
    }
  };

  const ExcelJS = {
    Workbook: class {
      xlsx = {writeBuffer: async () => Buffer.from('test')};
      addWorksheet() {
        return worksheet;
      }
    }
  };

  return {ExcelJS, getHeaderValues: () => headerValues, cells};
}

/** 构造最小化的 props */
function makeProps(exportColumns: any[], rows: any[], extraData?: any) {
  return {
    store: {
      exportColumns,
      rows: rows.map(r => ({
        data: r,
        rowSpans: {}
      })),
      exportExcelLoading: false,
      update: jest.fn()
    },
    env: {
      notify: jest.fn()
    },
    classnames: (...args: any[]) => args.join(' '),
    translate: (key: string) => key,
    data: extraData || {},
    prefixRow: undefined,
    affixRow: undefined
  } as any;
}

describe('exportExcel columns 过滤', () => {
  const columns = [
    {name: 'id', label: 'ID', type: 'plain', pristine: {label: 'ID'}},
    {name: 'name', label: '名称', type: 'plain', pristine: {label: '名称'}},
    {
      name: 'orderId',
      label: '订单ID',
      type: 'plain',
      pristine: {label: '订单ID'}
    },
    {
      name: 'status',
      label: '状态',
      type: 'plain',
      pristine: {label: '状态'}
    },
    {
      name: 'actions',
      label: '操作',
      type: 'operation',
      pristine: {label: '操作'}
    }
  ];

  const dataRows = [
    {id: 1, name: 'Alice', orderId: 'ORD001', status: 'active'},
    {id: 2, name: 'Bob', orderId: 'ORD002', status: 'inactive'}
  ];

  test('columns 为数组时按列名精确匹配', async () => {
    const {ExcelJS, getHeaderValues} = createMockExcelJS();
    const props = makeProps(columns, dataRows);

    await exportExcel(ExcelJS, props, {
      type: 'export-excel',
      columns: ['id', 'name']
    });

    expect(getHeaderValues()).toEqual(['ID', '名称']);
  });

  test('columns 为逗号分隔字符串时按列名精确匹配', async () => {
    const {ExcelJS, getHeaderValues} = createMockExcelJS();
    const props = makeProps(columns, dataRows);

    await exportExcel(ExcelJS, props, {
      type: 'export-excel',
      columns: 'id,name' as any
    });

    expect(getHeaderValues()).toEqual(['ID', '名称']);
  });

  test('字符串 columns 不误选包含子串的列名', async () => {
    const {ExcelJS, getHeaderValues} = createMockExcelJS();
    const props = makeProps(columns, dataRows);

    // "id,name" 不应该匹配到 orderId
    await exportExcel(ExcelJS, props, {
      type: 'export-excel',
      columns: 'id,name' as any
    });

    const headers = getHeaderValues()!;
    expect(headers).toContain('ID');
    expect(headers).toContain('名称');
    expect(headers).not.toContain('订单ID');
  });

  test('字符串 columns 带空格时自动 trim', async () => {
    const {ExcelJS, getHeaderValues} = createMockExcelJS();
    const props = makeProps(columns, dataRows);

    await exportExcel(ExcelJS, props, {
      type: 'export-excel',
      columns: 'id, name , status' as any
    });

    expect(getHeaderValues()).toEqual(['ID', '名称', '状态']);
  });

  test('未配置 columns 时导出所有非 operation 列', async () => {
    const {ExcelJS, getHeaderValues} = createMockExcelJS();
    const props = makeProps(columns, dataRows);

    await exportExcel(ExcelJS, props, {type: 'export-excel'});

    const headers = getHeaderValues()!;
    expect(headers).toEqual(['ID', '名称', '订单ID', '状态']);
    expect(headers).not.toContain('操作');
  });

  test('columns 包含 operation 列名但无 exportColumns 配置时不导出 operation', async () => {
    const {ExcelJS, getHeaderValues} = createMockExcelJS();
    const props = makeProps(columns, dataRows);

    await exportExcel(ExcelJS, props, {
      type: 'export-excel',
      columns: ['id', 'name', 'actions']
    });

    const headers = getHeaderValues()!;
    expect(headers).toEqual(['ID', '名称']);
    expect(headers).not.toContain('操作');
  });

  test('数组 columns 同样不误选包含子串的列名', async () => {
    const {ExcelJS, getHeaderValues} = createMockExcelJS();
    const props = makeProps(columns, dataRows);

    await exportExcel(ExcelJS, props, {
      type: 'export-excel',
      columns: ['orderId']
    });

    const headers = getHeaderValues()!;
    expect(headers).toEqual(['订单ID']);
    expect(headers).not.toContain('ID');
  });
});
