'use client';

import { useState } from 'react';

import { LeadForm, type LeadFormProps } from '@/components/forms/lead-form';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

type LeadFormDialogProps = Omit<LeadFormProps, 'className' | 'onSuccess'> & {
  /** Текст кнопки, яка відкриває форму */
  trigger: React.ReactNode;
  title: string;
  description?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

/** Кнопка, що відкриває форму заявки в модальному вікні. */
export function LeadFormDialog({
  trigger,
  title,
  description,
  variant = 'primary',
  size = 'lg',
  className,
  ...formProps
}: LeadFormDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setOpen(true)}>
        {trigger}
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title={title} description={description}>
        <LeadForm {...formProps} />
      </Modal>
    </>
  );
}
