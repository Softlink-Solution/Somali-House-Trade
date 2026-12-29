#!/bin/sh
# SeaweedFS entrypoint: generates the S3 IAM config from env vars, then starts
# `weed server`. Credentials come from apps/api/.env via compose env_file —
# never commit real keys. With a config present, anonymous S3 requests are
# rejected; only requests signed with S3_ACCESS_KEY_ID/S3_SECRET_ACCESS_KEY work.
set -e

cat > /tmp/s3.json <<EOF
{
  "identities": [
    {
      "name": "sth-dev",
      "credentials": [
        {
          "accessKey": "${S3_ACCESS_KEY_ID}",
          "secretKey": "${S3_SECRET_ACCESS_KEY}"
        }
      ],
      "actions": ["Admin", "Read", "Write", "List", "Tagging"]
    }
  ]
}
EOF

exec weed server \
  -dir=/data \
  -s3 -s3.port=8333 -s3.config=/tmp/s3.json \
  -master.port=9333 \
  -volume.port=8080 \
  -filer.port=8888
