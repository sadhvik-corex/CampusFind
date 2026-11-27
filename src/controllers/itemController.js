const Item=require('../models/Item');
const mongoose=require('mongoose');
const allowed=['Electronics','ID Cards','Wallets','Keys','Bags','Books','Clothing','Accessories','Other'];
const validId=id=>mongoose.isValidObjectId(id);
const badId=(res)=>res.status(400).json({success:false,message:'Invalid item ID.'});
exports.create=async(req,res)=>{
 const {type,title,description,category,location,date,imageUrl}=req.body || {};
 if(!type||!title||!description||!category||!location||!date) return res.status(400).json({success:false,message:'Please complete all required fields.'});
 if(!['lost','found'].includes(type)||!allowed.includes(category)) return res.status(400).json({success:false,message:'Invalid item type or category.'});
 if(typeof title!=='string'||typeof description!=='string'||typeof location!=='string'||title.trim().length>100||!title.trim()||description.trim().length>1500||!description.trim()||location.trim().length>120||!location.trim()) return res.status(400).json({success:false,message:'Title, description or location is empty or too long.'});
 const parsedDate=new Date(date);
 if(Number.isNaN(parsedDate.getTime())||parsedDate>new Date())return res.status(400).json({success:false,message:'Enter a valid item date that is not in the future.'});
 if(imageUrl && (typeof imageUrl!=='string'||imageUrl.length>1000||!/^https?:\/\//i.test(imageUrl)))return res.status(400).json({success:false,message:'Image URL must be a valid HTTP or HTTPS URL.'});
 const item=await Item.create({type,title:title.trim(),description:description.trim(),category,location:location.trim(),date:parsedDate,imageUrl:imageUrl||'',owner:req.user.id});
 res.status(201).json({success:true,item});
};
exports.list=async(req,res)=>{
 const q={};
 if(req.query.type){if(!['lost','found'].includes(req.query.type))return res.status(400).json({success:false,message:'Type must be lost or found.'});q.type=req.query.type;}
 if(req.query.category){if(!allowed.includes(req.query.category))return res.status(400).json({success:false,message:'Invalid category.'});q.category=req.query.category;}
 if(req.query.status){if(!['open','claimed','returned','closed'].includes(req.query.status))return res.status(400).json({success:false,message:'Invalid status.'});q.status=req.query.status;}
 if(req.query.location) q.location={$regex:req.query.location.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};
 if(req.query.q && (typeof req.query.q!=='string'||req.query.q.length>100))return res.status(400).json({success:false,message:'Search query must be 100 characters or fewer.'});
 if(req.query.q) q.$text={$search:req.query.q};
 const items=await Item.find(q).populate('owner','name').sort({createdAt:-1}).limit(100);
 res.json({success:true,count:items.length,items});
};
exports.one=async(req,res)=>{if(!validId(req.params.id))return badId(res);const item=await Item.findById(req.params.id).populate('owner','name');if(!item)return res.status(404).json({success:false,message:'Item not found.'});res.json({success:true,item});};
exports.mine=async(req,res)=>res.json({success:true,items:await Item.find({owner:req.user.id}).sort({createdAt:-1})});
exports.update=async(req,res)=>{
 if(!validId(req.params.id))return badId(res);const item=await Item.findById(req.params.id);if(!item)return res.status(404).json({success:false,message:'Item not found.'});
 if(String(item.owner)!==req.user.id && req.user.role!=='admin')return res.status(403).json({success:false,message:'You can only edit your own listing.'});
 const body=req.body||{};
 if(body.category!==undefined&&!allowed.includes(body.category))return res.status(400).json({success:false,message:'Invalid category.'});
 if(body.status!==undefined&&!['open','claimed','returned','closed'].includes(body.status))return res.status(400).json({success:false,message:'Invalid status.'});
 if(body.type!==undefined&&!['lost','found'].includes(body.type))return res.status(400).json({success:false,message:'Invalid item type.'});
 for(const field of ['title','description','location'])if(body[field]!==undefined&&(typeof body[field]!=='string'||!body[field].trim()||body[field].trim().length>({title:100,description:1500,location:120}[field])))return res.status(400).json({success:false,message:`Invalid ${field}.`});
 if(body.date!==undefined&&(Number.isNaN(new Date(body.date).getTime())||new Date(body.date)>new Date()))return res.status(400).json({success:false,message:'Enter a valid item date that is not in the future.'});
 if(body.imageUrl!==undefined&&body.imageUrl!==''&&(typeof body.imageUrl!=='string'||body.imageUrl.length>1000||!/^https?:\/\//i.test(body.imageUrl)))return res.status(400).json({success:false,message:'Image URL must be a valid HTTP or HTTPS URL.'});
 ['title','description','category','location','date','imageUrl','status','type'].forEach(k=>{if(body[k]!==undefined)item[k]=typeof body[k]==='string'&&['title','description','location'].includes(k)?body[k].trim():body[k];});
 await item.save();res.json({success:true,item});
};
exports.remove=async(req,res)=>{if(!validId(req.params.id))return badId(res);const item=await Item.findById(req.params.id);if(!item)return res.status(404).json({success:false,message:'Item not found.'});if(String(item.owner)!==req.user.id&&req.user.role!=='admin')return res.status(403).json({success:false,message:'You can only delete your own listing.'});const Claim=require('../models/Claim');await Claim.deleteMany({item:item._id});await item.deleteOne();res.json({success:true,message:'Listing deleted.'});};
