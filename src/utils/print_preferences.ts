import { z } from 'zod';
import offlineDb from './offline_db';

const schema = z.object({
  width: z.enum(['58', '80']),
  layout: z.enum(['light', 'professional']),
});
const key = 'print-preferences';
const preferences = {
  schema,
  async read(): Promise<z.infer<typeof schema>> {
    const result = schema.safeParse(await offlineDb.get(key).catch(() => undefined));
    return result.success ? result.data : { width: '80', layout: 'light' };
  },
  save: (value: unknown) => offlineDb.set(key, schema.parse(value)),
};
export default preferences;
