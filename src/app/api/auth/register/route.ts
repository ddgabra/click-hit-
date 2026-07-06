import { NextRequest } from "next/server";
import { withRateLimit, apiError } from "@/lib/api-utils";
import { signUpSchema } from "@/lib/validation/schemas";
import { createUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    const body = await request.json();
    const parsed = signUpSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Invalid input");
    }

    const user = await createUser(parsed.data);
    return Response.json({ success: true, userId: user.id });
  });
}
