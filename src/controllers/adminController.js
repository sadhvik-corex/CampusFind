const User=require('../models/User');const Item=require('../models/Item');const Claim=require('../models/Claim');
exports.dashboard=async(req,res)=>res.json({success:true,stats:{users:await User.countDocuments(),items:await Item.countDocuments(),openItems:await Item.countDocuments({status:'open'}),claims:await Claim.countDocuments(),pendingClaims:await Claim.countDocuments({status:'pending'})}});
exports.users=async(req,res)=>res.json({success:true,users:await User.find().select('name email role createdAt').sort({createdAt:-1}).limit(200)});
