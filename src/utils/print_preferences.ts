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
const preferences = {
  schema,
  async read(): Promise<z.infer<typeof schema>> {
    const result = schema.safeParse(await offlineDb.get(key).catch(() => undefined));
    return result.success ? result.data : schema.parse({ width: '80', layout: 'light' });
  },
  save: (value: unknown) => offlineDb.set(key, schema.parse(value)),
};
export default preferences;
