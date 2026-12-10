const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const tokenFor = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
exports.register = async (req,res) => {
  const { name,email,password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || typeof password !== 'string' || !password) return res.status(400).json({success:false,message:'Name, email and password are required.'});
  const normalizedEmail=email.trim().toLowerCase();
  if (name.trim().length > 80 || normalizedEmail.length > 254) return res.status(400).json({success:false,message:'Name or email is too long.'});
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) return res.status(400).json({success:false,message:'Enter a valid email address.'});
  if (password.length < 8) return res.status(400).json({success:false,message:'Password must be at least 8 characters.'});
  if (await User.findOne({email:normalizedEmail})) return res.status(409).json({success:false,message:'An account with this email already exists.'});
  const user = await User.create({name:name.trim(),email:normalizedEmail,password:await bcrypt.hash(password,12)});
  res.status(201).json({success:true,token:tokenFor(user.id),user:{id:user.id,name:user.name,email:user.email,role:user.role}});
};
exports.login = async (req,res) => {
  const {email,password}=req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return res.status(401).json({success:false,message:'Email or password is incorrect.'});
  const user=await User.findOne({email:email.trim().toLowerCase()}).select('+password');
  if (!user || !(await bcrypt.compare(password,user.password))) return res.status(401).json({success:false,message:'Email or password is incorrect.'});
  res.json({success:true,token:tokenFor(user.id),user:{id:user.id,name:user.name,email:user.email,role:user.role}});
};
exports.adminLogin = async (req,res) => {
  const { passkey } = req.body || {};
  if (typeof passkey !== 'string' || !passkey) return res.status(401).json({ success:false, message:'Passkey is incorrect.' });
  const admins = await User.find({ role:'admin' }).select('+password').limit(20);
  let user = null;
  for (const admin of admins) {
    if (await bcrypt.compare(passkey, admin.password)) { user = admin; break; }
  }
  if (!user) return res.status(401).json({ success:false, message:'Passkey is incorrect.' });
  res.json({success:true,token:tokenFor(user.id),user:{id:user.id,name:user.name,email:user.email,role:user.role}});
};
exports.me = (req,res) => res.json({success:true,user:{id:req.user.id,name:req.user.name,email:req.user.email,role:req.user.role}});
