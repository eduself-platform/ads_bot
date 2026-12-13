import {
  DeleteObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@/lib/env";

const hasStorageCredentials = Boolean(
  env.AWS_ACCESS_KEY_ID &&
  env.AWS_SECRET_ACCESS_KEY &&
  env.AWS_ENDPOINT_URL_S3
);

export const storageClient = hasStorageCredentials
  ? new S3Client({
      region: env.AWS_REGION,
      endpoint: env.AWS_ENDPOINT_URL_S3,
      forcePathStyle: true,
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID as string,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY as string
      }
    })
  : null;

function requireStorageClient() {
  if (!storageClient) {
    throw new Error("Neon Object Storage environment variables are missing");
  }

  return storageClient;
}

export async function checkStorageConnection() {
  await requireStorageClient().send(
    new HeadBucketCommand({ Bucket: env.STORAGE_BUCKET })
  );
}

export async function createUploadUrl(
  objectKey: string,
  contentType: string
) {
  const command = new PutObjectCommand({
    Bucket: env.STORAGE_BUCKET,
    Key: objectKey,
    ContentType: contentType
  });

  return getSignedUrl(requireStorageClient(), command, { expiresIn: 300 });
}

export async function createDownloadUrl(objectKey: string) {
  const command = new PutObjectCommand({
    Bucket: env.STORAGE_BUCKET,
    Key: objectKey
  });

  return getSignedUrl(requireStorageClient(), command, { expiresIn: 300 });
}

export async function deleteStoredObject(objectKey: string) {
  await requireStorageClient().send(
    new DeleteObjectCommand({
      Bucket: env.STORAGE_BUCKET,
      Key: objectKey
    })
  );
}