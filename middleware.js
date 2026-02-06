const Listing = require("./models/listing");
const Review=require("./models/reviews.js");
const ExpressError=require("./utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const review = require("./models/reviews.js");


module.exports.isLoggedIn = (req, res, next) => {
    // console.log(req.path,"..",req.originalUrl);
    if (!req.isAuthenticated()) {
        //redirect url save
        req.session.redirectUrl = req.originalUrl ;
        req.flash("error", "You must be signed in first!");
        return res.redirect("/login");
    }
    next();

};



module.exports.validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body, { allowUnknown: true });
    if (error) {
        const errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};











module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
        // delete req.session.redirectUrl;
    }
    next();
    
}

module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    // Listing not found
    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    // User not logged in
    if (!res.locals.currUser) {
        req.flash("error", "You must be logged in");
        return res.redirect("/login");
    }

    // ⭐ Correct field name: listing.owner (NOT owner_id)
    if (String(listing.owner) !== String(res.locals.currUser._id)) {
        req.flash("error", "You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }

    next();
};





// module.exports.isOwner = async(req,res,next)=>{
//     let {id}=req.params;
//     let listing=await Listing.findById(id);
//     // if (!listing) {
//     //     req.flash("error", "Listing not found");
//     //     return res.redirect("/listings");
//     // }
//     console.log(listing);

//     if(!listing.owner.equals(res.locals.currUser._id)){
//         req.flash("error","You are not author of this listing");
//         return res.redirect(`/listings/${id}`);
//     }
//     next();
// };


module.exports.validateReviews = (req,res,next)=>{
    const {error}= reviewSchema.validate(req.body);
    if(error){
        const errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
}; 

module.exports.isReviewOwner = async (req, res, next) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId)
    // const review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review does not exist!");
        return res.redirect(`/listings/${id}`);
    }

    if (!review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the owner of this review!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;
    let review = await Review.findById(reviewId);
    if (!review) {
        req.flash("error", "Review does not exist!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};
// module.exports.isReviewOwner = async (req, res, next) => {
//     const { reviewId, id } = req.params;   // listing id + review id

//     const review = await Review.findById(reviewId);

//     // If review not found → stop crash
//     if (!review) {
//         req.flash("error", "Review does not exist!");
//         return res.redirect(`/listings/${id}`);
//     }

//     if (!review.author.equals(req.user._id)) {
//         req.flash("error", "You are not the author of this review!");
//         return res.redirect(`/listings/${id}`);
//     }

//     next();
// };




// module.exports.isReviewOwner = async(req,res,next)=>{
//     let {reviewid}=req.params;
//     let review =await Review.findById(reviewid);

//     if(!review.author.equals(req.user._id)){
//         req.flash("error","You are not owner of this listing");
//         return res.redirect(`/listings/${id}`);
//     }
//     next();
// };
