import * as React from 'react';
import { type CreateLeaveRequestParams } from '@/services/leave-service';
import { pickErrorMessage } from '@/utils/error-handler';

export function useLeaveDialog(onSubmitted: () => Promise<void>) {
  const [fromDate, setFromDate] = React.useState<string>('');
  const [toDate, setToDate] = React.useState<string>('');
  const [reason, setReason] = React.useState<string>('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const reset = React.useCallback(() => {
    setFromDate('');
    setToDate('');
    setReason('');
    setError(null);
  }, []);

  const submit = React.useCallback(async (createLeaveRequest: (params: CreateLeaveRequestParams) => Promise<string>) => {
    setError(null);

    setSubmitting(true);
    try {
      await createLeaveRequest({
        startDay: fromDate,
        endDay: toDate,
        reason: reason?.trim() || undefined,
      });

      reset();
      await onSubmitted();
    } 
    catch (e: any) {
      const { msg } = pickErrorMessage(e?.response?.data, 'Failed to submit leave request.');
      setError(msg);
    } 
    finally {
      setSubmitting(false);
    }
  }, [fromDate, toDate, reason, reset, onSubmitted]);

  return {
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    reason,
    setReason,
    submitting,
    error,
    reset,
    submit
  };
}