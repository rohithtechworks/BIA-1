import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucket = process.env.R2_BUCKET_NAME || "brilliantiasacademy";
const publicBaseUrl = (process.env.R2_PUBLIC_BASE_URL ||
  "https://pub-6430de89a11c48c0bfcd028b563cd278.r2.dev").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return res.status(503).json({
      error: "R2 listing is not configured yet. Add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in the Vercel project environment variables."
    });
  }

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey }
  });

  try {
    const videos = [];
    let continuationToken;

    do {
      const result = await client.send(new ListObjectsV2Command({
        Bucket: bucket,
        ContinuationToken: continuationToken,
        MaxKeys: 1000
      }));

      for (const object of result.Contents || []) {
        const key = object.Key || "";
        if (!/\.(mp4|webm|mov|m4v|ogg)$/i.test(key)) continue;
        const encodedKey = key.split("/").map(encodeURIComponent).join("/");
        videos.push({
          key,
          name: key.split("/").pop(),
          url: `${publicBaseUrl}/${encodedKey}`,
          type: /\.webm$/i.test(key) ? "video/webm" :
            /\.ogg$/i.test(key) ? "video/ogg" : "video/mp4",
          size: object.Size ?? null
        });
      }

      continuationToken = result.IsTruncated
        ? result.NextContinuationToken
        : undefined;
    } while (continuationToken);

    videos.sort((a, b) => a.name.localeCompare(b.name));
    return res.status(200).json({ videos });
  } catch (error) {
    console.error("R2 list error:", error);
    return res.status(500).json({ error: "Unable to retrieve videos from Cloudflare R2." });
  }
}
