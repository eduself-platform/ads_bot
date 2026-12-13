import { z } from "zod";

const environmentSchema = z.object({
  DATABASE_URL: z.string().min(1),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_ENDPOINT_URL_S3: z.string().url().optional(),
  AWS_REGION: z.string().default("ap-southeast-1"),
  STORAGE_BUCKET: z.string().default("adsbot"),
  APP_URL: z.string().url().default("http://localhost:3000")
});

export const env = environmentSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  AWS_ENDPOINT_URL_S3: process.env.AWS_ENDPOINT_URL_S3,
  AWS_REGION: process.env.AWS_REGION,
  STORAGE_BUCKET: process.env.STORAGE_BUCKET,
  APP_URL: process.env.APP_URL
});