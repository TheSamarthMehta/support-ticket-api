const User = require("../models/User");
const bcrypt = require("bcrypt");

exports.createUser = async (req, res) => {

 const { name, email, password, role } = req.body;

 const hash = await bcrypt.hash(password, 10);

 const user = await User.create({
   name,
   email,
   password: hash,
   role
 });

 res.status(201).json({
   id: user._id,
   name: user.name,
   email: user.email,
   role: {
     name: user.role
   },
   created_at: user.createdAt
 });
};

exports.getUsers = async (req, res) => {

 const users = await User.find();

 const formatted = users.map(u => ({
   id: u._id,
   name: u.name,
   email: u.email,
   role: { name: u.role },
   created_at: u.createdAt
 }));

 res.json(formatted);
};