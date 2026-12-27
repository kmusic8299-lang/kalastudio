import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const dynamic = "force-dynamic";

function getBearerToken(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.toLowerCase().startsWith("bearer ")) return null;
  return authorization.slice(7).trim() || null;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const accessToken = getBearerToken(request);
  if (!accessToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    return NextResponse.json(
      { error: "Download storage is not configured" },
      { status: 500 }
    );
  }

  const authClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } =
    await authClient.auth.getUser(accessToken);

  if (authError || !authData.user) {
    return NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
  }

  const { orderId } = await context.params;
  if (!orderId) {
    return NextResponse.json({ error: "Order is required" }, { status: 400 });
  }

  const serviceClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let order: {
    id: number | string;
    user_id: string;
    status: string;
    creation_id: number | string;
  } | null = null;
  let orderError: { message: string } | null = null;

  if (/^\d+$/.test(orderId)) {
    const numericLookup = await serviceClient
      .from("orders")
      .select("id,user_id,status,creation_id")
      .eq("id", orderId)
      .maybeSingle();
    order = numericLookup.data;
    orderError = numericLookup.error;
  }

  if (!order && !orderError) {
    const fallbackLookup = await serviceClient
      .from("orders")
      .select("id,user_id,status,creation_id")
      .eq("razorpay_order_id", orderId)
      .maybeSingle();
    order = fallbackLookup.data;
    orderError = fallbackLookup.error;
  }

  if (orderError) {
    console.error("Failed to load paid order:", orderError);
    return NextResponse.json({ error: "Unable to verify purchase" }, { status: 500 });
  }

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.user_id !== authData.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (order.status !== "paid") {
    return NextResponse.json({ error: "Order is not paid" }, { status: 403 });
  }

  const { data: creation, error: creationError } = await serviceClient
    .from("creations")
    .select("file_url,mp3_url,wav_url,stems_url")
    .eq("id", order.creation_id)
    .maybeSingle();

  if (creationError) {
    console.error("Failed to load purchased creation:", creationError);
    return NextResponse.json({ error: "Unable to load download" }, { status: 500 });
  }

  const fileUrl =
    creation?.wav_url ||
    creation?.mp3_url ||
    creation?.stems_url ||
    creation?.file_url;

  if (!fileUrl) {
    return NextResponse.json({ error: "No downloadable file is available" }, { status: 404 });
  }

  const r2PublicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  if (r2PublicUrl) {
    const normalizedBase = r2PublicUrl.replace(/\/+$/, "");
    if (fileUrl.startsWith(normalizedBase + "/")) {
      const key = decodeURIComponent(fileUrl.slice(normalizedBase.length + 1));
      const accountId = process.env.R2_ACCOUNT_ID;
      const accessKeyId = process.env.R2_ACCESS_KEY_ID;
      const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
      const bucket = process.env.R2_BUCKET_NAME;

      if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
        return NextResponse.json(
          { error: "Download storage is not configured" },
          { status: 500 }
        );
      }

      const r2 = new S3Client({
        region: "auto",
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId, secretAccessKey },
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      });

      const url = await getSignedUrl(
        r2,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          ResponseContentDisposition: "attachment",
        }),
        { expiresIn: 300 }
      );

      return NextResponse.json({ url, expiresIn: 300 });
    }
  }

  try {
    const parsed = new URL(fileUrl);
    const match = parsed.pathname.match(
      /^\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/(.+)$/
    );
    if (match) {
      const bucket = decodeURIComponent(match[1]);
      const path = decodeURIComponent(match[2]);
      const { data, error } = await serviceClient.storage
        .from(bucket)
        .createSignedUrl(path, 300, { download: true });

      if (error || !data?.signedUrl) {
        return NextResponse.json({ error: "Unable to create download URL" }, { status: 500 });
      }

      return NextResponse.json({ url: data.signedUrl, expiresIn: 300 });
    }
  } catch {
    // The file URL is not a valid URL.
  }

  return NextResponse.json(
    { error: "Purchased file is not in supported storage" },
    { status: 404 }
  );
}
