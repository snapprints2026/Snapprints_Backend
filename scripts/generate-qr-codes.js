const crypto = require("crypto");
const db = require("../src/database/db");
(async () => {
  const [rows] = await db.query(`SELECT machine_id FROM machines WHERE qr_code IS NULL`);
  for (const m of rows) {
    const code = crypto.randomBytes(8).toString("hex"); // 16 chars
    await db.query(`UPDATE machines SET qr_code=? WHERE machine_id=?`, [code, m.machine_id]);
    console.log(m.machine_id, "→", `https://upload.snapprints.in/?q=${code}`);
  }
  process.exit(0);
})();