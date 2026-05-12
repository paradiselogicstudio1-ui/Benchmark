import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

const ideaSchema = z.object({
  title: z.string().trim().optional().nullable(),
  description: z.string().trim().min(10, "Describe the idea in at least 10 characters."),
  target_users: z.union([z.array(z.string()), z.string()]).optional().nullable(),
  domain: z.string().trim().optional().nullable(),
  region: z.string().trim().optional().nullable(),
  business_type: z.string().trim().optional().nullable()
});

function normalizeTargetUsers(value: string[] | string | null | undefined) {
  if (Array.isArray(value)) {
    return value.map((item) => item.trim()).filter(Boolean).join(", ");
  }

  if (typeof value === "string") {
    return value
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .join(", ");
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = ideaSchema.parse(body);

    const idea = await prisma.idea.create({
      data: {
        title: input.title || null,
        description: input.description,
        targetUsers: normalizeTargetUsers(input.target_users),
        domain: input.domain || null,
        region: input.region || null,
        businessType: input.business_type || null
      }
    });

    return NextResponse.json({
      idea_id: idea.id,
      status: "created"
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create idea.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
