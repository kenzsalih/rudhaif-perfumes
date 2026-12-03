import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/** Generate a signed Cloudinary upload signature for direct admin uploads. */
export function createCloudinaryUploadSignature(params: {
  folder: string;
  timestamp: number;
}) {
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  if (!apiSecret || !apiKey) {
    throw new Error("Cloudinary credentials are not configured.");
  }

  const signature = cloudinary.utils.api_sign_request(
    {
      folder: params.folder,
      timestamp: params.timestamp,
    },
    apiSecret
  );

  return {
    signature,
    timestamp: params.timestamp,
    apiKey,
  };
}

