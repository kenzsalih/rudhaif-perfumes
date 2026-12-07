import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeAdminRequest } from "@/lib/auth/admin-api";
import {
  createCloudinaryUploadSignature,
  isCloudinaryConfigured,
} from "@/lib/media/cloudinary";

const SignRequestSchema = z.object({
  folder: z.string().default("rudhaif/products"),
  timestamp: z.number().int().positive(),
});

export async function POST(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json(
      { error: "FORBIDDEN: Admin authorization required." },
      { status: 403 }
    );
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary environment variables are not configured." },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = SignRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid media sign payload." },
      { status: 422 }
    );
  }

  const signed = createCloudinaryUploadSignature(parsed.data);
  return NextResponse.json({
    ...signed,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    folder: parsed.data.folder,
  });
}

