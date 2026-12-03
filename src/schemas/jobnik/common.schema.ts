import { posix, win32 } from 'node:path';
import { z } from 'zod';

const PARENT_SEGMENT = '..';
const DRIVE_PREFIX = /^[a-zA-Z]:/;

export const relativePathSchema = z
  .string()
  .refine((path) => path.trim().length > 0, { message: 'must not be blank' })
  .refine((path) => !posix.isAbsolute(path) && !win32.isAbsolute(path) && !DRIVE_PREFIX.test(path), {
    message: 'must be relative to the share base path',
  })
  .refine((path) => !path.split(/[\\/]/).includes(PARENT_SEGMENT), { message: `must not contain "${PARENT_SEGMENT}" segments` });

export const modelIdSchema = z.string().uuid();
