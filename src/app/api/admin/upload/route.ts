import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/admin-guard";
import { createCloudinarySignature, isCloudinaryConfigured } from "@/lib/cloudinary";

export async function POST() {
  const { error } = await requireAdminUser();
  if (error) return error;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json({
      configured: false,
      message: "Cloudinary env keys not set; direct image URLs and local uploads remain active.",
    });
  }

  return NextResponse.json({
    configured: true,
    ...createCloudinarySignature("velora-products"),
  });
}
