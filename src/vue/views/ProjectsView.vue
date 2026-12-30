<script setup lang="ts">
import { computed, ref } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { projectsApi } from '@/lib/api/client';
import type { CreateProjectPayload, Project, ProjectStatus } from '@/lib/api/contracts';
import { t } from '@/lib/i18n';
import {
  BaseAlert,
  BaseBadge,
  BaseButton,
  BaseCard,
  BaseContainer,
  BaseInput,
  BaseLoader,
  BaseTypography,
} from '../components/ui';

const STATUS_TONE: Record<ProjectStatus, 'success' | 'info' | 'neutral'> = {
  active: 'success',
  planning: 'info',
  archived: 'neutral',
};

const PROJECTS_QUERY_KEY = ['projects'] as const;

const queryClient = useQueryClient();
const name = ref('');
const announcement = ref('');

const projectsQuery = useQuery({
  queryKey: PROJECTS_QUERY_KEY,
  queryFn: () => projectsApi.list(),
});

const createMutation = useMutation({
  mutationFn: (input: CreateProjectPayload) => projectsApi.create(input),
  onSuccess: async (project) => {
    name.value = '';
    announcement.value = t('projects.created', { name: project.name });
    await queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY });
  },
});

const deleteMutation = useMutation({
  mutationFn: (project: Project) => projectsApi.remove(project.id),
  onSuccess: async (_result, project) => {
    announcement.value = t('projects.deleted', { name: project.name });
    await queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY });
  },
});

const projects = computed<Project[]>(() => projectsQuery.data.value?.projects ?? []);

function onNameInput(event: Event): void {
  name.value = (event.target as HTMLInputElement).value;
}

function handleSubmit(): void {
  const trimmed = name.value.trim();
  if (!trimmed) return;
  createMutation.mutate({ name: trimmed, status: 'active' });
}

function isDeleting(project: Project): boolean {
  return deleteMutation.isPending.value && deleteMutation.variables.value?.id === project.id;
}

function retryLoad(): void {
  void projectsQuery.refetch();
}
</script>

<template>
  <BaseContainer size="lg" class="space-y-8 py-10">
    <header class="space-y-2">
      <BaseTypography variant="title" :level="1">{{ t('projects.title') }}</BaseTypography>
      <BaseTypography variant="lead" as="p">{{ t('projects.description') }}</BaseTypography>
    </header>

    <form class="flex flex-col gap-3 sm:flex-row sm:items-end" @submit.prevent="handleSubmit">
      <BaseInput
        :label="t('projects.nameLabel')"
        :placeholder="t('projects.namePlaceholder')"
        :value="name"
        container-class-name="sm:flex-1"
        @input="onNameInput"
      />
      <BaseButton type="submit" :loading="createMutation.isPending.value">
        {{ t('projects.create') }}
      </BaseButton>
    </form>

    <BaseAlert v-if="createMutation.isError.value" tone="danger" role="alert">
      {{ t('projects.createError') }}
    </BaseAlert>

    <BaseAlert v-if="deleteMutation.isError.value" tone="danger" role="alert">
      {{ t('projects.deleteError') }}
    </BaseAlert>

    <BaseAlert v-if="announcement" tone="success">{{ announcement }}</BaseAlert>

    <BaseLoader v-if="projectsQuery.isPending.value" :label="t('projects.loading')" />

    <div v-else-if="projectsQuery.isError.value" class="space-y-3">
      <BaseAlert tone="danger" role="alert">{{ t('projects.loadError') }}</BaseAlert>
      <BaseButton variant="outline" size="sm" @click="retryLoad">
        {{ t('errors.retry') }}
      </BaseButton>
    </div>

    <BaseAlert v-else-if="projects.length === 0" tone="info">
      {{ t('projects.empty') }}
    </BaseAlert>

    <ul v-else class="space-y-3">
      <li v-for="project in projects" :key="project.id">
        <BaseCard class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-3">
            <span class="font-medium text-foreground">{{ project.name }}</span>
            <BaseBadge :tone="STATUS_TONE[project.status]">{{ project.status }}</BaseBadge>
          </div>
          <BaseButton
            variant="destructive"
            size="sm"
            :aria-label="t('projects.delete', { name: project.name })"
            :loading="isDeleting(project)"
            @click="deleteMutation.mutate(project)"
          >
            Delete
          </BaseButton>
        </BaseCard>
      </li>
    </ul>
  </BaseContainer>
</template>
