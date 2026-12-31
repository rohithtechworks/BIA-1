# Brilliant IAS Academy Video Library

A Vercel-hosted gallery that lists and plays video objects stored in the public Cloudflare R2 bucket.

## Vercel environment variables

Set these in Project Settings → Environment Variables (Production and Preview):

- `R2_ACCOUNT_ID`: Cloudflare account ID
- `R2_ACCESS_KEY_ID`: R2 API token access key ID (read-only Object Read permission for the target bucket)
- `R2_SECRET_ACCESS_KEY`: R2 API token secret
- `R2_BUCKET_NAME`: `brilliantiasacademy`
- `R2_PUBLIC_BASE_URL`: `https://pub-6430de89a11c48c0bfcd028b563cd278.r2.dev`

The API uses credentials only on the server to list object keys. Video playback uses the public R2 URL. Never commit R2 credentials to Git.

## Privacy

Every object served by the public R2 base URL is accessible to anyone who knows its URL. Use this gallery only for content you intend to publish publicly.
