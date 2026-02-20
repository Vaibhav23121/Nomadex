if(process.env.NODE_ENV!=="production"){
  require("dotenv").config();
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync=require("./utils/wrapAsync");
const ExpressError=require("./utils/ExpressError.js");
const Review=require("./models/reviews.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const reviews = require("./models/reviews.js");
const listings = require("./models/listing.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
// const userRouter = require("./routes/user.js");



const listingRouter = require("./routes/listing.js");
const userRouter = require("./routes/user.js");         
const reviewRouter = require("./routes/review.js");


const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
// const dbUrl = process.env.ATLASDB_URL;



main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}




app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname,"public")));


// const store = MongoStore.create({
//   mongoUrl: dbUrl,
//   collectionName: "sessions",
//   crypto: {
//     secret: process.env.SECRET,
//   },
//   touchAfter: 24 * 3600,
// });



const sessionOption ={
  secret : process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie:{
    expires: Date.now() +  7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  }, 
};





app.use(session(sessionOption));
app.use(flash());
//code to correct curruser condition
// app.use((req, res, next) => {
//   res.locals.success = req.flash("success");
//   res.locals.error = req.flash("error");
//   res.locals.currUser = req.user;
//   next();
// });


app.use(passport.initialize());
app.use(passport.session());




passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser()); //user related info get stored in the session
passport.deserializeUser(User.deserializeUser());   //user related info get removed in the session


app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  // console.log(res.locals.success);
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

const validateListing=(req,res,next)=>{
    const {error}=listingSchema.validate(req.body);
    if(error){
        const errMsg=error.details.map(el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
};


app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
// app.use("/",userRouter);d/reviews", reviewRouter);
app.use("/",userRouter);


const validateReview=(req,res,next)=>{
    const {error}=reviewSchema.validate(req.body);
    if(error){
        const errMsg=error.details.map(el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
};


//Index Route
app.get("/listings", wrapAsync(async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
}));

//New Route
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

//Show Route
app.get("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews");
  res.render("listings/show.ejs", { listing });
}));

//Create Route
app.post("/listings",validateListing, wrapAsync(async (req, res) => {
  const newListing = new Listing(req.body.listing);
  await newListing.save();
  res.redirect("/listings");
}));

//Edit Route
app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit.ejs", { listing });
}));

//Update Route
app.put("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
}));

//Delete Route
app.delete("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  res.redirect("/listings");
}));


// REVIEWS
// POST ROUTE
app.post("/listings/:id/reviews",validateReview, wrapAsync(async(req,res)=>{
  let listing=await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review);
  await newReview.save();
  listing.reviews.push(newReview);   //change in this
  // await newReview.save();
  await listing.save();

  console.log("new Review saved");
  res.send("new review saved");

}));
// app.post("/listings/:id/reviews", validateReview, wrapAsync(async (req, res) => {
//   const listing = await Listing.findById(req.params.id);

//   const newReview = new Review(req.body.review);
//   newReview.author = req.user._id;

//   await newReview.save();
//   listing.reviews.push(newReview);
//   await listing.save();

//   req.flash("success", "Review added successfully!");
//   res.redirect(`/listings/${listing._id}`);
// }));


//Delete Review Route
app.delete("/listings/:id/reviews/:reviewId", async (req, res) => {
  const { id, reviewId } = req.params;

  // remove review reference from listing
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  // delete the actual review
  await Review.findByIdAndDelete(reviewId);

  console.log("Review deleted successfully!");
  res.redirect(`/listings/${id}`);
});




// app.get("/testListing", async (req, res) => {
//   let sampleListing = new Listing({
//     title: "My New Villa",
//     description: "By the beach",
//     price: 1200,
//     location: "Calangute, Goa",
//     country: "India",
//   });

//   await sampleListing.save();
//   console.log("sample was saved");
//   res.send("successful testing");
// });


app.get("/", (req, res) => {
  res.redirect("/listings");
});


app.all("*", (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});



// app.use((err, req, res, next) => {
//   const { statusCode = 500 } = err;
//   if (!err.message) err.message = "Something went wrong!";
//   res.status(statusCode).render("error.ejs", { err });
// });


app.use((err, req, res, next) => {
  let { statusCode=500, message="`Something went wrong" } = err;
  res.status(statusCode).render("error.ejs", { err }); 
});


app.listen(8000, () => {
  console.log("server is listening to port 8000");
});



// I left last 2 lectures of day45