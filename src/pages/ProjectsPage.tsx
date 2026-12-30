import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BaseAlert } from '@/components/ui/BaseAlert';
import { BaseBadge, type BaseBadgeTone } from '@/components/ui/BaseBadge';
import { BaseButton } from '@/components/ui/BaseButton';
import { BaseCard } from '@/components/ui/BaseCard';
import { BaseContainer } from '@/components/ui/BaseContainer';
import { BaseInput } from '@/components/ui/BaseInput';
import { BaseLoader } from '@/components/ui/BaseLoader';
import { BaseTypography } from '@/components/ui/BaseTypography';
import { projectsApi } from '@/lib/api/client';
import type {
  CreateProjectPayload,
  Project,
  ProjectList,
  ProjectStatus,
} from '@/lib/api/contracts';
import { t } from '@/lib/i18n';

const STATUS_TONE: Record<ProjectStatus, BaseBadgeTone> = {
  active: 'success',
  planning: 'info',
  archived: 'neutral',
};

const PROJECTS_QUERY_KEY = ['projects'] as const;

/** Demo page: TanStack Query over the Node API with create and delete flows. */
export function ProjectsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [announcement, setAnnouncement] = useState('');

  const projectsQuery = useQuery({
    queryKey: PROJECTS_QUERY_KEY,
    queryFn: projectsApi.list,
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateProjectPayload) => projectsApi.create(input),
    onSuccess: async (project) => {
      setName('');
      setAnnouncement(t('projects.created', { name: project.name }));
      await queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (project: Project) => projectsApi.remove(project.id),
    onSuccess: async (_result, project) => {
      setAnnouncement(t('projects.deleted', { name: project.name }));
      await queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    createMutation.mutate({ name: trimmed, status: 'active' });
  }

  const projects: ProjectList['projects'] = projectsQuery.data?.projects ?? [];

  return (
    <BaseContainer size="lg" className="space-y-8 py-10">
      <header className="space-y-2">
        <BaseTypography variant="title" level={1}>
          {t('projects.title')}
        </BaseTypography>
        <BaseTypography variant="lead" as="p">
          {t('projects.description')}
        </BaseTypography>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <BaseInput
          label={t('projects.nameLabel')}
          placeholder={t('projects.namePlaceholder')}
          value={name}
          onChange={(event) => setName(event.target.value)}
          containerClassName="sm:flex-1"
        />
        <BaseButton type="submit" loading={createMutation.isPending}>
          {t('projects.create')}
        </BaseButton>
      </form>

      {createMutation.isError ? (
        <BaseAlert tone="danger" role="alert">
          {t('projects.createError')}
        </BaseAlert>
      ) : null}

      {deleteMutation.isError ? (
        <BaseAlert tone="danger" role="alert">
          {t('projects.deleteError')}
        </BaseAlert>
      ) : null}

      {announcement ? <BaseAlert tone="success">{announcement}</BaseAlert> : null}

      {projectsQuery.isPending ? (
        <BaseLoader label={t('projects.loading')} />
      ) : projectsQuery.isError ? (
        <BaseAlert
          tone="danger"
          role="alert"
          action={
            <BaseButton variant="outline" size="sm" onClick={() => void projectsQuery.refetch()}>
              {t('errors.retry')}
            </BaseButton>
          }
        >
          {t('projects.loadError')}
        </BaseAlert>
      ) : projects.length === 0 ? (
        <BaseAlert tone="info">{t('projects.empty')}</BaseAlert>
      ) : (
        <ul className="space-y-3">
          {projects.map((project) => (
            <li key={project.id}>
              <BaseCard className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-medium text-foreground">{project.name}</span>
                  <BaseBadge tone={STATUS_TONE[project.status]}>{project.status}</BaseBadge>
                </div>
                <BaseButton
                  variant="destructive"
                  size="sm"
                  aria-label={t('projects.delete', { name: project.name })}
                  loading={deleteMutation.isPending && deleteMutation.variables?.id === project.id}
                  onClick={() => deleteMutation.mutate(project)}
                >
                  Delete
                </BaseButton>
              </BaseCard>
            </li>
          ))}
        </ul>
      )}
    </BaseContainer>
  );
}
