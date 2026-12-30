import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { expectNoAxeViolations } from '@/test/axe';
import { server } from '../helpers/server';
import { resetMockProjects } from '@/mocks/handlers';

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ProjectsPage />
    </QueryClientProvider>,
  );
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => resetMockProjects());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('ProjectsPage', () => {
  it('loads projects, creates a new one, and deletes one', async () => {
    const user = userEvent.setup();
    const { container } = renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Loading projects');
    expect(await screen.findByText('Aurora')).toBeInTheDocument();
    expect(screen.getByText('planning')).toBeInTheDocument();
    expect(screen.getByText('archived')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    await expectNoAxeViolations(container);

    const input = screen.getByLabelText('Project name');
    await user.type(input, '  Nova  ');
    await user.click(screen.getByRole('button', { name: 'Create project' }));

    expect(await screen.findByText('Created Nova.')).toBeInTheDocument();
    expect(await screen.findByText('Nova')).toBeInTheDocument();
    expect(input).toHaveValue('');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);

    await user.click(screen.getByRole('button', { name: 'Delete Aurora' }));
    expect(await screen.findByText('Deleted Aurora.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Aurora')).not.toBeInTheDocument());
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('ignores an empty submit and shows the empty state', async () => {
    const user = userEvent.setup();
    server.use(http.get('*/api/projects', () => HttpResponse.json({ projects: [] })));
    renderPage();

    expect(await screen.findByText('No projects yet. Create the first one.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create project' }));
    expect(screen.queryByText(/Created/)).not.toBeInTheDocument();
    expect(screen.getByText('No projects yet. Create the first one.')).toBeInTheDocument();
  });

  it('shows a load error and retries on demand', async () => {
    const user = userEvent.setup();
    let calls = 0;
    server.use(
      http.get('*/api/projects', () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json(
              { error: { code: 'internal_error', message: 'boom' } },
              { status: 500 },
            )
          : HttpResponse.json({ projects: [] });
      }),
    );
    renderPage();

    expect(await screen.findByText('Could not load projects.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No projects yet. Create the first one.')).toBeInTheDocument();
  });

  it('surfaces create and delete failures', async () => {
    const user = userEvent.setup();
    renderPage();
    expect(await screen.findByText('Aurora')).toBeInTheDocument();

    server.use(
      http.post('*/api/projects', () =>
        HttpResponse.json({ error: { code: 'internal_error', message: 'nope' } }, { status: 500 }),
      ),
    );
    await user.type(screen.getByLabelText('Project name'), 'Nova');
    await user.click(screen.getByRole('button', { name: 'Create project' }));
    expect(await screen.findByText('Could not create the project.')).toBeInTheDocument();

    server.use(
      http.delete('*/api/projects/:id', () =>
        HttpResponse.json({ error: { code: 'internal_error', message: 'nope' } }, { status: 500 }),
      ),
    );
    const row = screen.getByText('Aurora').closest('li') as HTMLElement;
    await user.click(within(row).getByRole('button', { name: 'Delete Aurora' }));
    expect(await screen.findByText('Could not delete the project.')).toBeInTheDocument();
  });
});
