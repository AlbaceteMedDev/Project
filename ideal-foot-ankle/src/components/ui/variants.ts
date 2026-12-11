/** Button variants and the class each one maps to. Shared by Button.astro and CallControl.astro. */
export type ButtonVariant = 'primary' | 'secondary' | 'onStage' | 'onStageSecondary' | 'link';

export const buttonClass: Record<ButtonVariant, string> = {
  primary: 'btn--primary',
  secondary: 'btn--secondary',
  onStage: 'btn--on-stage',
  onStageSecondary: 'btn--on-stage-secondary',
  link: 'btn--link',
};
