const User=require('../models/User');const Item=require('../models/Item');const Claim=require('../models/Claim');
exports.dashboard=async(req,res)=>{const [users,items,openItems,claims,pendingClaims]=await Promise.all([User.countDocuments(),Item.countDocuments(),Item.countDocuments({status:'open'}),Claim.countDocuments(),Claim.countDocuments({status:'pending'})]);res.json({success:true,stats:{users,items,openItems,claims,pendingClaims}});};
exports.users=async(req,res)=>res.json({success:true,users:await User.find().select('name email role createdAt').sort({createdAt:-1}).limit(200)});
exports.items=async(req,res)=>res.json({success:true,items:await Item.find().populate('owner','name email').sort({createdAt:-1}).limit(200)});
exports.claims=async(req,res)=>res.json({success:true,claims:await Claim.find().populate('claimant','name email').populate({path:'item',select:'title status owner',populate:{path:'owner',select:'name email'}}).sort({createdAt:-1}).limit(200)});
