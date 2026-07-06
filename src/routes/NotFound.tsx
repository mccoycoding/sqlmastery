import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="font-mono text-6xl font-bold text-accent">404</p>
      <p className="font-mono text-muted">-- 0 rows returned</p>
      <h1 className="text-xl font-semibold">This page doesn't exist</h1>
      <Link to="/"><Button>Back to dashboard</Button></Link>
    </div>
  );
}
