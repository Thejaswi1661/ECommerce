#!/usr/bin/env bash
if [ $# -ne 2 ]; then
  echo "Usage: $0 <userId> <amount>"
  exit 1
fi
USER_ID="$1"
AMOUNT="$2"
mongosh "mongodb://localhost:27017/ecommerce_db" --eval "const uid='${USER_ID}', amt=Number(${AMOUNT}); const res = db.wallets.updateOne({userId: uid}, {\$inc: {balance: amt}}, {upsert: true}); printjson(res); const w = db.wallets.findOne({userId: uid}); print('Wallet after update:'); printjson(w);"
