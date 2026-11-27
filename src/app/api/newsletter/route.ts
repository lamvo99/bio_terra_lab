import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validation";

/**
 * Newsletter endpoint.
 *
 * A real provider is not connected in this deployment. Rather than pretending
 * a submission was stored, the route returns 503 with a clear message. It is
 * also disabled in the UI. When a provider is configured, forward the
 * validated submission from server-side code and keep the API key server-only.
 */
export async function POST(request: Request) {
  const formData = await request.formData();
  const parsed = newsletterSchema.safeParse({
    email: formData.get("email"),
    consent: formData.get("consent"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  if (!process.env.NEWSLETTER_PROVIDER_API_KEY || !process.env.NEWSLETTER_LIST_ID) {
    return NextResponse.json(
      {
        error:
          "The newsletter provider is not configured. No email address was stored. Please check back later.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json(
    {
      error:
        "The newsletter provider is configured but the integration has not been completed. No email address was stored.",
    },
    { status: 503 },
  );
}
