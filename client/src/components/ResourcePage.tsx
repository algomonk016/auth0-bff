import { FormEvent, useState } from 'react';

const examples: Record<string, object> = {
  users: { name: 'Jane Doe', username: 'jane', email: 'jane@example.com' },
  todos: { userId: 1, title: 'Try the API', completed: false },
  posts: { userId: 1, title: 'Hello world', body: 'My first post' },
};
const actions = [
  { label: 'List', method: 'GET', detail: false },
  { label: 'Get by ID', method: 'GET', detail: true },
  { label: 'Create', method: 'POST', detail: false },
  { label: 'Replace', method: 'PUT', detail: true },
  { label: 'Update', method: 'PATCH', detail: true },
  { label: 'Delete', method: 'DELETE', detail: true },
];

export default function ResourcePage({ resource }: { resource: 'users' | 'todos' | 'posts' }) {
  const [actionIndex, setActionIndex] = useState(0);
  const [id, setId] = useState('1');
  const [query, setQuery] = useState('');
  const [body, setBody] = useState(JSON.stringify(examples[resource], null, 2));
  const [result, setResult] = useState<unknown>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const action = actions[actionIndex];
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(action.method);
  const search = actionIndex === 0 ? new URLSearchParams(query).toString() : '';
  const path = `/api/${resource}${action.detail ? `/${encodeURIComponent(id)}` : ''}${search ? `?${search}` : ''}`;

  async function send(event: FormEvent) {
    event.preventDefault();
    setError(''); setResult(null); setStatus(''); setLoading(true);
    try {
      let payload: string | undefined;
      if (hasBody) {
        const parsed = JSON.parse(body);
        if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
          throw new Error('Request body must be a JSON object.');
        }
        payload = JSON.stringify(parsed);
      }
      const response = await fetch(path, {
        method: action.method,
        headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
        body: payload,
      });
      const data = await response.json();
      setStatus(`${response.status} ${response.statusText}`);
      setResult(data);
      if (!response.ok) setError(data.message || 'Request failed. See the response below.');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Request failed.');
    } finally { setLoading(false); }
  }

  return (
    <>
      <h2>{resource[0].toUpperCase() + resource.slice(1)}</h2>
      <form onSubmit={send}>
        <fieldset disabled={loading}>
          <div className="fields">
            <label>Action<select value={actionIndex} onChange={event => setActionIndex(Number(event.target.value))}>
              {actions.map((item, index) => <option key={item.label} value={index}>{item.label} ({item.method})</option>)}
            </select></label>
            {action.detail && <label>ID<input required type="number" min="1" step="1" value={id} onChange={event => setId(event.target.value)} /></label>}
          </div>
          {actionIndex === 0 && <label>Query parameters (optional)<input value={query} placeholder="userId=1&_limit=10" onChange={event => setQuery(event.target.value)} /></label>}
          {hasBody && <label>JSON body<textarea required rows={9} value={body} onChange={event => setBody(event.target.value)} /></label>}
          <p><code>{action.method} {path}</code></p>
          <button type="submit">{loading ? 'Loading…' : 'Send request'}</button>
        </fieldset>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      <section aria-live="polite" aria-busy={loading}>
        <h2>Response {status && <small>{status}</small>}</h2>
        {result !== null ? <pre>{JSON.stringify(result, null, 2)}</pre> : <p>Send a request to see its response.</p>}
      </section>
    </>
  );
}
