const User = require("../models/User");
const bcrypt = require("bcrypt");
const { generateToken } = require("../config/jwt");

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ msg: "Unauthorized" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ msg: "Unauthorized" });

  res.json({ token: generateToken(user) });
};
