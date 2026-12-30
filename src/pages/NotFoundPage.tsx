import { useNavigate } from 'react-router-dom';
import { BaseContainer } from '@/components/ui/BaseContainer';
import { BaseLink } from '@/components/ui/BaseLink';
import { BaseTypography } from '@/components/ui/BaseTypography';
import { t } from '@/lib/i18n';

/** Fallback page for unknown routes. */
export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <BaseContainer size="md" className="space-y-4 py-16">
      <BaseTypography variant="title" level={1}>
        {t('notFound.title')}
      </BaseTypography>
      <BaseTypography variant="lead" as="p">
        {t('notFound.body')}
      </BaseTypography>
      <BaseLink
        href="/"
        variant="standalone"
        onClick={(event) => {
          event.preventDefault();
          navigate('/');
        }}
      >
        {t('notFound.back')}
      </BaseLink>
    </BaseContainer>
  );
}
