import { NextResponse } from "next/server";
import { z } from "zod";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { notes } from "@/db/schema";

const noteSchema = z.object({
  scope: z.enum(["lesson", "kata", "general"]),
  refId: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
});

export async function GET() {
  const rows = db.select().from(notes).orderBy(desc(notes.updatedAt)).all();
  return NextResponse.json({ notes: rows });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados inválidos", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const created = db
    .insert(notes)
    .values({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .returning()
    .get();

  return NextResponse.json({ note: created }, { status: 201 });
}
