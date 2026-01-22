import { z } from 'zod';
import { insertProjectSchema, insertSongSchema, insertGenerationSchema, projects, songs, generations } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  // === PROJECTS ===
  projects: {
    list: {
      method: 'GET' as const,
      path: '/api/projects',
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects',
      input: insertProjectSchema,
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id',
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/projects/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    }
  },

  // === SONGS ===
  songs: {
    list: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/songs',
      responses: {
        200: z.array(z.custom<typeof songs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects/:projectId/songs',
      input: insertSongSchema.omit({ projectId: true }),
      responses: {
        201: z.custom<typeof songs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },

  // === GENERATION ===
  generation: {
    create: {
      method: 'POST' as const,
      path: '/api/generate',
      input: insertGenerationSchema,
      responses: {
        201: z.custom<typeof generations.$inferSelect>(), // Returns the job
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/generate/:id',
      responses: {
        200: z.custom<typeof generations.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generateLyrics: {
      method: 'POST' as const,
      path: '/api/generate/lyrics',
      input: z.object({
        topic: z.string(),
        genre: z.string(),
        mood: z.string(),
        structure: z.boolean().default(true), // Verse/Chorus structure
      }),
      responses: {
        200: z.object({ lyrics: z.string() }),
        401: errorSchemas.unauthorized,
        500: z.object({ message: z.string() }),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
