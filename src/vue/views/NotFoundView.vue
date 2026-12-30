<script setup lang="ts">
import { useRouter } from 'vue-router';
import { t } from '@/lib/i18n';
import { BaseContainer, BaseLink, BaseTypography } from '../components/ui';

const router = useRouter();

function goHome(event: MouseEvent): void {
  event.preventDefault();
  void router.push('/');
}
</script>

<template>
  <BaseContainer size="md" class="space-y-4 py-16">
    <BaseTypography variant="title" :level="1">{{ t('notFound.title') }}</BaseTypography>
    <BaseTypography variant="lead" as="p">{{ t('notFound.body') }}</BaseTypography>
    <BaseLink href="/" variant="standalone" @click="goHome">{{ t('notFound.back') }}</BaseLink>
  </BaseContainer>
</template>
