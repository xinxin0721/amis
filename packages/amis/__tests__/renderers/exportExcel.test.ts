/**
 * exportExcel 列过滤逻辑单元测试
 * 重点覆盖 toolbar.columns 的字符串 / 数组两种配置下列名精确匹配行为
 */

import {
  filterExportColumns,
  normalizeExportColumnNames
} from '../../src/renderers/Table/exportExcelUtils';

// ---- 辅助：构建 mock column -------------------------------------------------
function makeColumn(name: string, label: string, type: string = 'plain') {
  const pristine = {name, label, type};
  return {
    name,
    label,
    type,
    pristine,
    toggled: true,
    toggable: false
  };
}

// ============================================================================
// normalizeExportColumnNames
// ============================================================================
describe('normalizeExportColumnNames', () => {
  test('字符串按逗号拆分成数组', () => {
    expect(normalizeExportColumnNames('id,name')).toEqual(['id', 'name']);
  });

  test('字符串含空格时自动 trim', () => {
    expect(normalizeExportColumnNames('id, name , email')).toEqual([
      'id',
      'name',
      'email'
    ]);
  });

  test('空字符串返回 null', () => {
    expect(normalizeExportColumnNames('')).toBeNull();
  });

  test('只有逗号的字符串返回 null', () => {
    expect(normalizeExportColumnNames(',, ,')).toBeNull();
  });

  test('数组原样返回', () => {
    const arr = ['id', 'name'];
    expect(normalizeExportColumnNames(arr)).toBe(arr);
  });

  test('undefined 返回 null', () => {
    expect(normalizeExportColumnNames(undefined)).toBeNull();
  });

  test('null 返回 null', () => {
    expect(normalizeExportColumnNames(null)).toBeNull();
  });
});

// ============================================================================
// filterExportColumns
// ============================================================================
describe('filterExportColumns - 字符串 columns 精确匹配', () => {
  const allColumns = [
    makeColumn('id', 'ID'),
    makeColumn('orderId', '订单ID'),
    makeColumn('name', '名称'),
    makeColumn('email', '邮箱'),
    makeColumn('operation', '操作', 'operation')
  ];

  test('字符串 "id,name" 精确匹配，orderId 不应被 id 子串匹配误选', () => {
    const result = filterExportColumns(allColumns, 'id,name');
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'name']);
    expect(names).not.toContain('orderId');
    expect(names).not.toContain('operation');
  });

  test('字符串含空格 "id, name, email" 也能正确拆分', () => {
    const result = filterExportColumns(allColumns, 'id, name, email');
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'name', 'email']);
    expect(names).not.toContain('orderId');
  });

  test('字符串 "orderId" 精确匹配 orderId 列，不影响 id 列', () => {
    const result = filterExportColumns(allColumns, 'orderId');
    const names = result.map(c => c.name);
    expect(names).toEqual(['orderId']);
    expect(names).not.toContain('id');
  });

  test('空字符串按未配置处理，导出全部非 operation 列', () => {
    const result = filterExportColumns(allColumns, '');
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'orderId', 'name', 'email']);
    expect(names).not.toContain('operation');
  });

  test('不匹配任何列名时返回空数组', () => {
    const result = filterExportColumns(allColumns, 'nonexistent');
    expect(result).toEqual([]);
  });

  test('字符串中重复列名不影响结果（每列只出现一次）', () => {
    const result = filterExportColumns(allColumns, 'id,id,name');
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'name']);
  });
});

describe('filterExportColumns - 数组 columns 精确匹配', () => {
  const allColumns = [
    makeColumn('id', 'ID'),
    makeColumn('orderId', '订单ID'),
    makeColumn('name', '名称'),
    makeColumn('email', '邮箱'),
    makeColumn('operation', '操作', 'operation')
  ];

  test('数组 ["id", "name"] 精确匹配', () => {
    const result = filterExportColumns(allColumns, ['id', 'name']);
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'name']);
    expect(names).not.toContain('orderId');
  });

  test('数组 ["orderId"] 精确匹配，不影响 id 列', () => {
    const result = filterExportColumns(allColumns, ['orderId']);
    const names = result.map(c => c.name);
    expect(names).toEqual(['orderId']);
    expect(names).not.toContain('id');
  });

  test('空数组按未配置处理，导出全部非 operation 列', () => {
    const result = filterExportColumns(allColumns, []);
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'orderId', 'name', 'email']);
    expect(names).not.toContain('operation');
  });
});

describe('filterExportColumns - operation 列处理', () => {
  const allColumns = [
    makeColumn('id', 'ID'),
    makeColumn('name', '名称'),
    makeColumn('operation', '操作', 'operation')
  ];

  test('未配置 columns 时 operation 列默认不导出', () => {
    const result = filterExportColumns(allColumns, undefined);
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'name']);
    expect(names).not.toContain('operation');
  });

  test('字符串 columns 包含 operation 时，无 exportColumns 也不导出', () => {
    const result = filterExportColumns(allColumns, 'id,operation');
    const names = result.map(c => c.name);
    expect(names).toEqual(['id']);
    expect(names).not.toContain('operation');
  });

  test('通过 exportColumns 自定义列时可以导出 operation 列', () => {
    const customExportColumns = [
      makeColumn('id', 'ID'),
      makeColumn('operation', '操作', 'operation')
    ];
    const result = filterExportColumns(
      allColumns,
      ['id', 'operation'],
      customExportColumns
    );
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'operation']);
  });

  test('exportColumns 中未包含 operation 时，字符串 columns 也不导出', () => {
    const customExportColumns = [
      makeColumn('id', 'ID'),
      makeColumn('name', '名称')
    ];
    const result = filterExportColumns(
      allColumns,
      'id,name,operation',
      customExportColumns
    );
    const names = result.map(c => c.name);
    // customExportColumns 中没有 operation 列，即使 columns 包含也不会出现在结果中
    expect(names).toEqual(['id', 'name']);
  });
});

describe('filterExportColumns - exportColumns 自定义导出列', () => {
  const allColumns = [
    makeColumn('id', 'ID'),
    makeColumn('name', '名称'),
    makeColumn('operation', '操作', 'operation')
  ];

  test('exportColumns 替换基础列，未配置 columns 时导出全部自定义列（不含 operation）', () => {
    const customExportColumns = [
      makeColumn('id', '编号'),
      makeColumn('name', '姓名'),
      makeColumn('extra', '额外信息')
    ];
    const result = filterExportColumns(allColumns, undefined, customExportColumns);
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'name', 'extra']);
  });

  test('exportColumns + columns 配合使用时，只导出两者交集', () => {
    const customExportColumns = [
      makeColumn('id', '编号'),
      makeColumn('name', '姓名'),
      makeColumn('extra', '额外信息')
    ];
    const result = filterExportColumns(
      allColumns,
      ['id', 'extra'],
      customExportColumns
    );
    const names = result.map(c => c.name);
    expect(names).toEqual(['id', 'extra']);
  });
});
