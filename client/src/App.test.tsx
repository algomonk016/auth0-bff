import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { MemoryRouter } from 'react-router-dom';

function renderApp(path = '/') {
  return render(<MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter>);
}

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, statusText: 'OK', json: async () => ({ id: 1 }) });
});
afterEach(() => jest.restoreAllMocks());

test('maps every resource and action to the backend', async () => {
  renderApp();
  for (const resource of ['users', 'todos', 'posts']) {
    fireEvent.click(screen.getByRole('link', { name: resource[0].toUpperCase() + resource.slice(1) }));
    for (const [index, method] of Array.from(['GET', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'].entries())) {
      fireEvent.change(screen.getByLabelText('Action'), { target: { value: index } });
      fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
      await screen.findByText('200 OK');
      expect(fetch).toHaveBeenLastCalledWith(`/api/${resource}${[1, 3, 4, 5].includes(index) ? '/1' : ''}`, expect.objectContaining({ method }));
    }
  }
});

test('invalid JSON does not send a request', async () => {
  renderApp();
  fireEvent.change(screen.getByLabelText('Action'), { target: { value: 2 } });
  fireEvent.change(screen.getByLabelText('JSON body'), { target: { value: 'invalid' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByRole('alert')).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test('shows backend errors', async () => {
  (fetch as jest.Mock).mockResolvedValue({ ok: false, status: 502, statusText: 'Bad Gateway', json: async () => ({ message: 'Upstream unavailable' }) });
  renderApp();
  fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Upstream unavailable');
});

test.each(['users', 'todos', 'posts'])('supports direct /%s links', (resource) => {
  renderApp(`/${resource}`);
  expect(screen.getByRole('heading', { name: resource[0].toUpperCase() + resource.slice(1) })).toBeInTheDocument();
  expect(screen.getByText(`GET /api/${resource}`)).toBeInTheDocument();
});

test('redirects home to users and marks the active link', () => {
  renderApp();
  expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('aria-current', 'page');
});

test('shows a not found page for unknown routes', () => {
  renderApp('/missing');
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
});
