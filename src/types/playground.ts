/** Config an SQLPlayground is driven by. Authored per lesson/exercise/project. */
export interface TableSchema {
  name: string;
  columns: { name: string; type: string; note?: string }[];
}

export interface PlaygroundConfig {
  /** Stable id for the dataset; identical ids share/reuse the loaded DB. */
  schemaId: string;
  /** Seed SQL: CREATE TABLE + INSERTs that build the dataset. */
  seedSql: string;
  /** Editor's initial query. */
  starterQuery?: string;
  /** Reference solution revealed on demand. */
  solution?: string;
  /** Human-readable schema, shown in the "Schema" popover. */
  tables?: TableSchema[];
}
