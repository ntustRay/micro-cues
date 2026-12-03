/** The caller owns the result. This maps it to accessible button feedback. */
export function actionButtonProps(pending, outcome) {
  return {
    'data-mr-action': pending ? 'busy' : outcome,
    'aria-busy': pending || undefined,
  };
}
