/**
 * 导出 Excel 相关的纯工具函数（无 amis-core 依赖）
 */

/**
 * 将 toolbar.columns 解析后的值规范化为列名数组。
 * - 字符串按逗号拆分、去空格、去空项
 * - 数组原样返回
 * - 其它情况返回 null（表示未配置）
 */
export function normalizeExportColumnNames(
  names: string | string[] | undefined | null
): string[] | null {
  if (Array.isArray(names)) {
    return names;
  }
  if (typeof names === 'string') {
    const result = names
      .split(',')
      .map((item: string) => item.trim())
      .filter(Boolean);
    return result.length > 0 ? result : null;
  }
  return null;
}

/**
 * 根据 toolbar.columns 和 toolbar.exportColumns 过滤要导出的列
 * @param columns store 中的可导出列
 * @param exportColumnNames toolbar.columns 解析后的值（可能是字符串或数组）
 * @param customExportColumns toolbar.exportColumns 自定义导出列配置
 * @returns 过滤后的列数组
 */
export function filterExportColumns(
  columns: any[],
  exportColumnNames: string | string[] | undefined | null,
  customExportColumns?: any[]
): any[] {
  const normalizedNames = normalizeExportColumnNames(exportColumnNames);

  const hasCustomExportColumns =
    customExportColumns && Array.isArray(customExportColumns);

  if (hasCustomExportColumns) {
    columns = customExportColumns as any[];
    for (const column of columns) {
      column.pristine = column;
    }
  }

  if (normalizedNames && normalizedNames.length > 0) {
    return columns.filter(column => {
      if (column.name && normalizedNames.indexOf(column.name) !== -1) {
        return hasCustomExportColumns ? true : column?.type !== 'operation';
      }
      return false;
    });
  }

  // 未配置 columns 时，导出所有非 operation 列
  return columns.filter(column => column?.type !== 'operation');
}
