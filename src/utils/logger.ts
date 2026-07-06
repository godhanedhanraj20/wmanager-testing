// ============================================
// Simple Structured Logger
// ============================================

const isDev = process.env.NODE_ENV !== 'production';

export const logger = {
  info: (event: string, data?: Record<string, any>) => {
    const logObj = {
      level: 'INFO',
      timestamp: new Date().toISOString(),
      event,
      ...data,
    };
    console.log(isDev ? formatDevLog(logObj) : JSON.stringify(logObj));
  },

  warn: (event: string, data?: Record<string, any>) => {
    const logObj = {
      level: 'WARN',
      timestamp: new Date().toISOString(),
      event,
      ...data,
    };
    console.warn(isDev ? formatDevLog(logObj) : JSON.stringify(logObj));
  },

  error: (event: string, data?: Record<string, any>) => {
    const logObj = {
      level: 'ERROR',
      timestamp: new Date().toISOString(),
      event,
      // Extract error message/stack if an Error object was passed
      error: data?.error instanceof Error ? data.error.message : data?.error,
      stack: data?.error instanceof Error ? data.error.stack : undefined,
      ...data,
    };
    // Never print full stack in structured logs unless explicitly requested, but preserve it in the object
    console.error(isDev ? formatDevLog(logObj) : JSON.stringify(logObj));
  },
};

/**
 * Format logs for human readability in development
 */
function formatDevLog(obj: any): string {
  const { level, timestamp, event, error, stack, ...rest } = obj;
  let out = `[${timestamp}] ${level}: ${event}`;
  
  if (Object.keys(rest).length > 0 && level !== 'ERROR') {
    out += ` ${JSON.stringify(rest)}`;
  }
  
  if (error) {
    out += `\n→ Error: ${error}`;
  }
  
  if (stack && isDev) {
    out += `\n${stack}`;
  }
  
  return out;
}
