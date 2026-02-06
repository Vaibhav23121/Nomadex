const express=require('express');
const router=express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review=require("../models/reviews.js");
const Listing=require("../models/listing.js");
// const {validateReviews}=require("../middleware.js");
const {validateReviews, isLoggedIn,isReviewOwner,isReviewAuthor}=require("../middleware.js");
// const isLoggedIn = require("../middleware.js");
const reviewController=require("../controllers/reviews");





//reviews
//post route

router.post("/", 
  isLoggedIn,
  validateReviews,
  wrapAsync(reviewController.createReview));

//delete review route

router.delete(
  "/:reviewId", 
  isLoggedIn,
  // isReviewOwner,
  isReviewAuthor,
  wrapAsync(reviewController.destroyReview));

module.exports=router; 