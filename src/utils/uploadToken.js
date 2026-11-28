const jwt = require("jsonwebtoken");
// Different secret from customer login tokens so the two can never be mixed up
const SECRET = process.env.JWT_SECRET + ":upload-session";

exports.signUploadToken = (machineId) =>
  jwt.sign({ machineId, purpose: "upload" }, SECRET, { expiresIn: "30m" });

exports.verifyUploadToken = (token) => {
  const p = jwt.verify(token, SECRET);
  if (p.purpose !== "upload" || !p.machineId) throw new Error("Invalid token");
  return p.machineId;
};