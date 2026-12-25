#!/usr/bin/env bash
# Creates .env with four random secrets. It never touches an existing file.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [[ -e .env ]]; then echo ".env already exists; nothing changed"; exit 0; fi
umask 077
while IFS= read -r line; do
  case "$line" in
    *_PASSWORD=|JWT_SIGNING_KEY=) echo "$line$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')" ;;
    *) echo "$line" ;;
  esac
done < .env.example > .env
echo "created .env"
