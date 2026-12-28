import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";

export const dynamic = "force-dynamic";

function getBearerToken(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.toLowerCase().startsWith("bearer ")) return null;
  return authorization.slice(7).trim() || null;
}

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function sanitizeDownloadFilename(rawKey: string) {
  const baseName = rawKey.split("/").pop() || "download";
  const withoutQuery = baseName.split("?")[0];
  const cleaned = withoutQuery
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "_")
    .replace(/[^A-Za-z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[._-]+|[._-]+$/g, "");
  return cleaned || "download";
}

function extractR2Key(
  fileUrl: string,
  r2PublicUrl?: string,
  bucketName?: string
): string | null {
  const trimmed = fileUrl.trim();
  if (!trimmed) return null;

  let candidateKey: string | null = null;

  if (r2PublicUrl) {
    const normalizedBase = r2PublicUrl.replace(/\/+$/, "");
    if (trimmed.startsWith(normalizedBase + "/")) {
      candidateKey = trimmed.slice(normalizedBase.length + 1).split("?")[0];
    }
  }

  if (!candidateKey) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname.endsWith(".r2.cloudflarestorage.com")) {
        candidateKey = parsed.pathname;
      }
    } catch {
      // Not a full URL.
    }
  }

  if (!candidateKey && !trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    candidateKey = trimmed.split("?")[0];
  }

  if (!candidateKey) return null;

  let key = safeDecode(candidateKey).replace(/^\/+/, "");
  if (bucketName && key.startsWith(`${bucketName}/`)) {
    key = key.slice(bucketName.length + 1);
  }

  return key || null;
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

  if (order.status === "refunded") {
    return NextResponse.json(
      { error: "This order has been refunded and cannot be downloaded." },
      { status: 403 }
    );
  }

  if (order.status !== "paid") {
    return NextResponse.json({ error: "Order is not paid" }, { status: 403 });
  }

  const { data: creation, error: creationError } = await serviceClient
    .from("creations")
    .select("*")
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
    const lyricsText =
      creation?.lyrics_text ||
      creation?.lyrics ||
      creation?.content ||
      null;

    if (typeof lyricsText === "string" && lyricsText.trim().length > 0) {
      const filename = `${sanitizeDownloadFilename(
        creation?.title || `lyrics-${order.creation_id}`
      )}.txt`;
      return new NextResponse(lyricsText, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    return NextResponse.json(
      { error: "No downloadable file is available" },
      { status: 404 }
    );
  }

  const r2PublicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  const bucket = process.env.R2_BUCKET_NAME;
  const r2Key = extractR2Key(fileUrl, r2PublicUrl, bucket);

  if (r2Key) {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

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
      forcePathStyle: true,
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });

    try {
      const obj = await r2.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: r2Key,
        })
      );

      if (!obj.Body) {
        return NextResponse.json({ error: "File body is empty" }, { status: 404 });
      }

      const filename = sanitizeDownloadFilename(r2Key);
      const webStream = obj.Body.transformToWebStream();

      return new NextResponse(webStream, {
        status: 200,
        headers: {
          "Content-Type": obj.ContentType || "application/octet-stream",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      console.error("R2 stream download error:", { bucket, r2Key, err });
      if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
        return NextResponse.json({ url: fileUrl, fallback: true });
      }
      return NextResponse.json(
        { error: "Failed to stream file from storage" },
        { status: 502 }
      );
    }
  }

  try {
    const parsed = new URL(fileUrl);
    const match = parsed.pathname.match(
      /^\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/(.+)$/
    );
    if (match) {
      const storageBucket = safeDecode(match[1]);
      const path = safeDecode(match[2]);
      const { data, error } = await serviceClient.storage
        .from(storageBucket)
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