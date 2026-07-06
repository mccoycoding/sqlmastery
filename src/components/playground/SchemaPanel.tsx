import type { TableSchema } from '../../types/playground';
import { TableDiagram } from '../diagrams';

/** Renders the dataset's tables as schema diagrams inside the schema popover. */
export function SchemaPanel({ tables }: { tables: TableSchema[] }) {
  return (
    <div className="flex flex-wrap gap-4">
      {tables.map((t) => (
        <TableDiagram
          key={t.name}
          name={t.name}
          columns={t.columns.map((c) => ({
            name: `${c.name}`,
            isKey: /\bkey\b|^id$/i.test(c.note ?? '') || c.name === 'id',
          }))}
        />
      ))}
    </div>
  );
}
