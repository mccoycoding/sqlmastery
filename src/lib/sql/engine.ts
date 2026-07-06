import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import type { QueryResult, Cell } from '../../types/query';

/**
 * SqlEngine — a thin, framework-agnostic wrapper over sql.js (SQLite compiled
 * to WASM). Owns exactly one WASM runtime and one active in-memory database.
 *
 * Responsibilities:
 *  - lazy-initialize the WASM runtime (heavy; loaded once, on first use)
 *  - load/replace the active DB from a seed SQL script (per-lesson schema)
 *  - execute SQL and normalize sql.js output into our QueryResult shape
 *  - reset the DB back to its seed state
 *
 * This class knows nothing about React. The DatabaseProvider adapts it to
 * context; a future backend could implement the same public surface.
 */
export class SqlEngine {
  private static sqlJs: SqlJsStatic | null = null;
  private db: Database | null = null;
  /** The seed script for the current schema, kept so reset() can rebuild. */
  private seed = '';

  /** Loads the WASM runtime once and caches it across all engine instances. */
  private static async runtime(): Promise<SqlJsStatic> {
    if (!SqlEngine.sqlJs) {
      SqlEngine.sqlJs = await initSqlJs({
        // Served from /public. Works on Vercel + locally.
        locateFile: (file) => `/${file}`,
      });
    }
    return SqlEngine.sqlJs;
  }

  /** Builds a fresh database from a seed SQL script (DDL + INSERTs). */
  async loadSchema(seedSql: string): Promise<void> {
    const SQL = await SqlEngine.runtime();
    this.db?.close();
    this.db = new SQL.Database();
    this.seed = seedSql;
    if (seedSql.trim()) this.db.run(seedSql);
  }

  /** Rebuilds the database from the last-loaded seed, discarding user edits. */
  async reset(): Promise<void> {
    await this.loadSchema(this.seed);
  }

  /** True once a schema has been loaded and the DB is queryable. */
  get ready(): boolean {
    return this.db !== null;
  }

  /**
   * Runs one or more SQL statements. Returns the result of the LAST statement
   * that produced columns, or a statement-only result carrying rowsAffected
   * for INSERT/UPDATE/DELETE. Throws on error with the raw SQLite message.
   */
  exec(sql: string): QueryResult {
    if (!this.db) throw new Error('No database loaded. Call loadSchema first.');
    const started = performance.now();
    const results = this.db.exec(sql);
    const elapsedMs = performance.now() - started;

    if (results.length === 0) {
      return {
        columns: [],
        rows: [],
        rowsAffected: this.db.getRowsModified(),
        elapsedMs,
      };
    }

    const last = results[results.length - 1];
    return {
      columns: last.columns,
      rows: last.values as Cell[][],
      elapsedMs,
    };
  }

  /** Frees WASM memory. Called when the provider unmounts. */
  dispose(): void {
    this.db?.close();
    this.db = null;
  }
}
