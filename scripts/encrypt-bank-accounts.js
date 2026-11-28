require("../src/config/env");
const db = require("../src/database/db");
const { encrypt, isEncrypted } = require("../src/utils/fieldCrypto");

(async () => {
  const [rows] = await db.query("SELECT id, account_number FROM bank_accounts");
  let n = 0;
  for (const r of rows) {
    if (!r.account_number || isEncrypted(r.account_number)) continue;
    await db.query("UPDATE bank_accounts SET account_number=? WHERE id=?", [encrypt(r.account_number), r.id]);
    n++;
  }
  console.log(`Encrypted ${n} account number(s)`);
  process.exit(0);
})();