const Claim=require('../models/Claim');const Item=require('../models/Item');const mongoose=require('mongoose');
const validId=id=>mongoose.isValidObjectId(id);
exports.create=async(req,res)=>{
 if(!validId(req.params.itemId))return res.status(400).json({success:false,message:'Invalid item ID.'});
 const item=await Item.findById(req.params.itemId);if(!item)return res.status(404).json({success:false,message:'Item not found.'});
 if(String(item.owner)===req.user.id)return res.status(400).json({success:false,message:'You cannot claim your own listing.'});
 if(item.status!=='open')return res.status(400).json({success:false,message:'This item is no longer open for claims.'});
 if(typeof req.body?.message!=='string'||req.body.message.trim().length<10||req.body.message.trim().length>1000)return res.status(400).json({success:false,message:'Please provide a claim message between 10 and 1000 characters.'});
 try{const claim=await Claim.create({item:item.id,claimant:req.user.id,message:req.body.message.trim()});res.status(201).json({success:true,claim});}
 catch(e){if(e.code===11000)return res.status(409).json({success:false,message:'You have already submitted a claim for this item.'});throw e;}
};
exports.mine=async(req,res)=>res.json({success:true,claims:await Claim.find({claimant:req.user.id}).populate('item').sort({createdAt:-1})});
exports.all=async(req,res)=>{const items=await Item.find({owner:req.user.id}).select('_id');const claims=await Claim.find({item:{$in:items}}).populate('item').populate('claimant','name email').sort({createdAt:-1});res.json({success:true,claims});};
exports.review=async(req,res)=>{
 if(!validId(req.params.id))return res.status(400).json({success:false,message:'Invalid claim ID.'});
 const claim=await Claim.findById(req.params.id).populate('item');if(!claim)return res.status(404).json({success:false,message:'Claim not found.'});
 if(!claim.item)return res.status(404).json({success:false,message:'The item for this claim no longer exists.'});
 if(String(claim.item.owner)!==req.user.id&&req.user.role!=='admin')return res.status(403).json({success:false,message:'Only the item owner or an admin can review this claim.'});
 const reviewStatus=req.body?.status;
 if(!['approved','rejected'].includes(reviewStatus))return res.status(400).json({success:false,message:'Status must be approved or rejected.'});
 if(claim.status!=='pending')return res.status(409).json({success:false,message:'This claim has already been reviewed.'});
 claim.status=reviewStatus;await claim.save();
 if(reviewStatus==='approved'){await Item.findByIdAndUpdate(claim.item.id,{status:'claimed'});await Claim.updateMany({_id:{$ne:claim.id},item:claim.item.id,status:'pending'},{status:'rejected'});}
 res.json({success:true,claim});
};
