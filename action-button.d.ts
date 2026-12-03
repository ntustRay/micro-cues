export type ActionOutcome = 'idle' | 'success' | 'error';
export declare function actionButtonProps(pending: boolean, outcome: ActionOutcome): {
  'data-mr-action': 'busy' | ActionOutcome;
  'aria-busy': true | undefined;
};
