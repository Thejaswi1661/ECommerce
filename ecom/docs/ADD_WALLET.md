How to add money to a user's wallet manually (MongoDB)

1) Find the user id (from users collection), e.g. "696705739f67ede5a15894a6".

2) Open mongosh:
   mongosh "mongodb://localhost:27017/ecommerce_db"

3) Check existing wallet:
   use ecommerce_db
   db.wallets.findOne({ userId: "696705739f67ede5a15894a6" })

4) Increment balance (create wallet if missing):
   db.wallets.updateOne(
     { userId: "696705739f67ede5a15894a6" },
     { $inc: { balance: 500 } },
     { upsert: true }
   )

5) Verify:
   db.wallets.findOne({ userId: "696705739f67ede5a15894a6" })

Notes:
- Replace userId and amount as needed.
- If you prefer GUI, open MongoDB Compass, select ecommerce_db -> wallets collection, edit or insert the document:
  { userId: "USER_ID", balance: 500 }
