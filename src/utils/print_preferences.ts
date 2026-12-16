import calibration from './print_calibration';
import { z } from 'zod';
import offlineDb from './offline_db';

const schema = z.object({
  calibration: calibration.schema.default(calibration.defaults),
  destination: z.enum(['desktop', 'device']).default('desktop'),
  width: z.enum(['58', '80']),
  layout: z.enum(['light', 'professional']),
});
const key = 'print-preferences';
const listeners = new Set<(value: z.infer<typeof schema>) => void>();
const preferences = {
  schema,
  async read(): Promise<z.infer<typeof schema>> {
    const result = schema.safeParse(await offlineDb.get(key).catch(() => undefined));
    return result.success ? result.data : schema.parse({ width: '80', layout: 'light' });
  },
  subscribe(listener: (value: z.infer<typeof schema>) => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  async save(value: unknown) {
    const parsed = schema.parse(value);
    await offlineDb.set(key, parsed);
    listeners.forEach(listener => listener(parsed));
  },
};
export default preferences;
