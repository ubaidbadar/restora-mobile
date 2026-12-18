import { z } from 'zod';

// Existing URL = leave unchanged, null = remove, image data = replace.
const photoSchema = z.string().nullish().transform((value) => value?.startsWith('data:') || value === null ? value : undefined);

export default photoSchema;
