import { useState } from 'react';
import {
  Button, Card, Badge, Tabs, TabsList, TabsTrigger, TabsContent,
  Modal, Tooltip, Accordion, Callout, CodeBlock, ResultsTable, SearchInput,
} from '../components/ui';
import { JoinDiagram, TableDiagram, ExecutionFlow } from '../components/diagrams';
import type { QueryResult } from '../types/query';

/** Internal component gallery — living documentation for the Phase 3 library.
 *  Not linked in primary nav; reachable at /gallery for review + visual QA. */
const sampleResult: QueryResult = {
  columns: ['id', 'name', 'dept', 'salary'],
  rows: [
    [1, 'Ada Lovelace', 'Engineering', 95000],
    [2, 'Grace Hopper', 'Engineering', 98000],
    [3, 'Alan Turing', null, 105000],
  ],
  elapsedMs: 1.7,
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="query-rule w-16 rounded-full" />
      {children}
    </section>
  );
}

export default function Gallery() {
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-10">
      <div>
        <p className="font-mono text-sm text-accent">-- component library</p>
        <h1 className="text-2xl font-semibold tracking-tight">Phase 3 Gallery</h1>
      </div>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Badges & Tooltip">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
          <Tooltip content="I appear on hover and focus">
            <Button variant="secondary" size="sm">Hover me</Button>
          </Tooltip>
        </div>
      </Section>

      <Section title="Tabs">
        <Card className="p-4">
          <Tabs defaultValue="learn">
            <TabsList>
              <TabsTrigger value="learn">Learn</TabsTrigger>
              <TabsTrigger value="play">Playground</TabsTrigger>
              <TabsTrigger value="quiz">Quiz</TabsTrigger>
              <TabsTrigger value="locked" disabled>Locked</TabsTrigger>
            </TabsList>
            <TabsContent value="learn" className="pt-4 text-sm text-muted">Learn panel — arrow keys move between tabs.</TabsContent>
            <TabsContent value="play" className="pt-4 text-sm text-muted">Playground panel.</TabsContent>
            <TabsContent value="quiz" className="pt-4 text-sm text-muted">Quiz panel.</TabsContent>
          </Tabs>
        </Card>
      </Section>

      <Section title="Callouts">
        <div className="grid gap-3 sm:grid-cols-2">
          <Callout kind="info">Concept notes appear here.</Callout>
          <Callout kind="tip">A helpful shortcut for the learner.</Callout>
          <Callout kind="warning">Something to watch out for.</Callout>
          <Callout kind="danger">A common mistake beginners make.</Callout>
        </div>
      </Section>

      <Section title="Code block (SQL highlighting)">
        <CodeBlock
          title="employees.sql"
          showLineNumbers
          code={`-- top earners per department\nSELECT dept, name, salary\nFROM employees\nWHERE salary > 90000\nORDER BY salary DESC\nLIMIT 5;`}
        />
      </Section>

      <Section title="Results table">
        <ResultsTable result={sampleResult} />
      </Section>

      <Section title="Accordion & Modal">
        <div className="space-y-3">
          <Accordion title="Hint 1 — think about filtering">Use WHERE to keep only matching rows.</Accordion>
          <Accordion title="Show solution" defaultOpen>
            <CodeBlock code={`SELECT * FROM employees WHERE dept = 'Engineering';`} />
          </Accordion>
          <Button onClick={() => setModalOpen(true)}>Open modal</Button>
          <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Solution">
            <p className="text-sm text-muted">Focus is trapped here. Press Esc or Tab to test.</p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setModalOpen(false)}>Close</Button>
              <Button onClick={() => setModalOpen(false)}>Got it</Button>
            </div>
          </Modal>
        </div>
      </Section>

      <Section title="Search input">
        <SearchInput value={search} onChange={setSearch} placeholder="Search glossary…" className="max-w-sm" />
      </Section>

      <Section title="Join diagrams">
        <div className="flex flex-wrap gap-6">
          {(['inner', 'left', 'right', 'full'] as const).map((t) => (
            <JoinDiagram key={t} type={t} leftLabel="customers" rightLabel="orders" />
          ))}
        </div>
      </Section>

      <Section title="Table diagram">
        <TableDiagram
          name="employees"
          highlightColumn="dept"
          columns={[
            { name: 'id', isKey: true },
            { name: 'name' },
            { name: 'dept', isForeign: true },
            { name: 'salary' },
          ]}
          rows={[
            [1, 'Ada', 'Eng', 95000],
            [2, 'Grace', 'Eng', 98000],
          ]}
        />
      </Section>

      <Section title="Execution flow">
        <ExecutionFlow activeStep="WHERE" />
      </Section>
    </div>
  );
}
