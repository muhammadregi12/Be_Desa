const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token tidak ditemukan" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    // Pastikan token yang dikirim sama dengan token di DB (belum logout)
    if (!user || user.token !== token)
      return res.status(401).json({ message: "Token tidak valid atau sudah logout" });

    req.user = user;
    next();
  } catch (err) {
    res.status(403).json({ message: "Token tidak valid" });
  }
};
