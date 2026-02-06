
const Review=require("../models/reviews.js");
const Listing=require("../models/listing.js");

module.exports.createReview=async(req,res)=>
{
   let listing= await Listing.findById(req.params.id);
   let newReview= new Review(req.body.review);
   newReview.author =req.user._id;
   
   listing.reviews.push(newReview);
   await newReview.save();
   
   await listing.save();
   req.flash("success","New Review Created!")
   console.log("new review saved");
   res.redirect(`/listings/${listing._id}`);
    
};

module.exports.destroyReview=async(req,res)=>
 {
  let {id,reviewId}=req.params;
//   add some chech for delete review
const review = await Review.findById(reviewId);
    if (!review) {
        req.flash("error", "Review does not exist!");
        return res.redirect(`/listings/${id}`);
    }

  await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}}); //pull=remove
  await Review.findByIdAndDelete(reviewId);
  
  req.flash("success","Review Deleted!")
  res.redirect(`/listings/${id}`);
}; 



