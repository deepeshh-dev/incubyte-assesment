const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/salary_management';
const DEFAULT_PORT = 3001;

/**
 * @returns {{ port: number; mongodbUri: string; nodeEnv: string }}
 */
export function loadConfig() {
  const port = Number(process.env.PORT);
  return {
    port: Number.isFinite(port) && port > 0 ? port : DEFAULT_PORT,
    mongodbUri: process.env.MONGODB_URI?.trim() || DEFAULT_MONGODB_URI,
    nodeEnv: process.env.NODE_ENV || 'development',
  };
}
