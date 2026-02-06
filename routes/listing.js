
const express=require("express");
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync");
// const ExpressError=require("../utils/ExpressError.js");
// const {listingSchema} = require("../schema.js");
const { reviewSchema } = require('../schema.js');
const Listing = require("../models/listing.js");
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js");
const listingController = require("../controllers/listing.js"); 
const { index } = require('../controllers/listing.js');
const multer  = require('multer');
const {storage }= require("../cloudConfig.js");
const upload = multer({ storage });

// console.log(listingController);
// const validateListing=(req,res,next)=>{
//     const {error}=listingSchema.validate(req.body);
//     if(error){
//         const errMsg=error.details.map(el.message).join(",");
//         throw new ExpressError(400,errMsg);
//     }else{
//         next();
//     }
// };

// console.log("isOwner =", isOwner);
// console.log("isLoggedIn =", isLoggedIn);


// we basically combine all the request going to 'main' path
router
.route("/")
.get(wrapAsync(listingController.index))
.post(
    isLoggedIn, 
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(listingController.createListing)
);

 


//New Route
router.get("/new", 
  isLoggedIn,
  listingController.rendernewForm);

//Edit Route
router.get("/:id/edit",
  isLoggedIn,
  isOwner, 
  wrapAsync(listingController.renderEditForm));




// now doing same for the "id" path
// router.route("/:id")
// .get(wrapAsync(listingController.showListing))
// .put(
//     isLoggedIn,
//     isOwner,
//     upload.single('listing[image]'),
//     validateListing, 
//     wrapAsync(listingController.updateListing)
// )
// .delete(
//   isLoggedIn,
//   isOwner,
//   wrapAsync(listingController.deleteListing)
// );
router
.route("/:id")
.get(wrapAsync(listingController.showListing))
.put(
  isLoggedIn,
  isOwner,
  upload.single('listing[image]'),
  validateListing,
  wrapAsync(listingController.updateListing)
)
.delete(
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.deleteListing));


module.exports=router;

 






