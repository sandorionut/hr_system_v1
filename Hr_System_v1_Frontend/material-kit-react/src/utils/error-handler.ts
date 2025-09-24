export function pickErrorMessage(
  data: any,
  fallback = 'Operation failed'
): { msg: string; fieldErrors?: Record<string, string[]>; hasDetailError?: boolean } {
  if (!data) return { msg: fallback };

  if (typeof data.detail === 'string' && data.detail.trim() && !data.errors) {
    return { 
      msg: data.detail,
      hasDetailError: true
    };
  }

  if (Array.isArray(data.errors) && data.errors.length) {
    const fieldErrors: Record<string, string[]> = {};
    const allMessages: string[] = [];

    for (const e of data.errors) {
      const field = (e?.field ?? '').toString().toLowerCase(); 
      const message = (e?.message ?? '').toString();
      
      if (message) {
        allMessages.push(message);
        if (field) {
          if (!fieldErrors[field]) {
            fieldErrors[field] = [];
          }
          fieldErrors[field].push(message);
        }
      }
    }

    const mainMessage = allMessages[0] || fallback;
    return { msg: mainMessage, fieldErrors };
  }

  if (typeof data.message === 'string' && data.message.trim()) {
    return { msg: data.message };
  }

  return { msg: fallback };
}

export function mapFieldErrors(backendErrors: Record<string, string[]>): Record<string, string[]> {
  const mappedErrors: Record<string, string[]> = {};
  Object.entries(backendErrors).forEach(([key, value]) => {
    const frontendKey = key.toLowerCase();
    mappedErrors[frontendKey] = Array.isArray(value) ? value : [String(value)];
  });
  return mappedErrors;
}