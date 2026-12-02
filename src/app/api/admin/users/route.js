import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ROLES } from "@/lib/permissions";

const VALID_ROLES = [ROLES.ADMIN, ROLES.STAFF, ROLES.STUDENT];

async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  if (session.user.role !== ROLES.ADMIN) {
    return { error: NextResponse.json({ error: "Forbidden: Admin only" }, { status: 403 }) };
  }

  return { session };
}

export async function GET() {
  const check = await requireAdmin();
  if (check.error) return check.error;

  const users = await db
    .collection("user")
    .find({}, { projection: { name: 1, email: 1, role: 1, image: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .toArray();

  const formatted = users.map((u) => ({
    id: u.id || u._id.toString(),
    name: u.name || "",
    email: u.email || "",
    role: u.role || ROLES.STUDENT,
    image: u.image || "",
    createdAt: u.createdAt || null,
  }));

  return NextResponse.json({ users: formatted });
}

export async function PATCH(request) {
  const check = await requireAdmin();
  if (check.error) return check.error;

  const body = await request.json();
  const { userId, role } = body || {};

  if (!userId || !VALID_ROLES.includes(role)) {
    return NextResponse.json(
      { error: "Valid userId and role (admin, staff, student) are required" },
      { status: 400 }
    );
  }

  const filter = ObjectId.isValid(userId)
    ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
    : { id: userId };

  const result = await db.collection("user").updateOne(filter, {
    $set: { role, updatedAt: new Date() },
  });

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, userId, role });
}
