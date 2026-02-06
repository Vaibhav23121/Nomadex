const Listing = require("../models/listing");


// index which is a async fn. jiska kaam hai sare index listing ko render karana
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};

// module.exports.createListing = async (req, res) => {
//   let url = req.file.path;
//   let filename = req.file.filename;

//   const newListing = new Listing(req.body.listing);
//   newListing.owner = req.user._id;
//   newListing.image = { url, filename };

//   // TEMP coordinates (Goa example)
//   newListing.geometry = {
//     type: "Point",
//     coordinates: [73.8278, 15.4909], // lng, lat
//   };

//   await newListing.save();
//   req.flash("success", "Successfully made a new listing!");
//   res.redirect("/listings");
// };



module.exports.createListing=async (req, res) => {
  let url=req.file.path;
  let filename = req.file.filename;
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  await newListing.save();
  req.flash("success", "Successfully made a new listing!");
  res.redirect("/listings");
};

module.exports.rendernewForm = (req, res) => {
  
  res.render("listings/new.ejs");
};


module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  // req.flash("success", "Successfully edited a listing!");
  if(!listing){
    req.flash("error", "Listing you requested doesnot requested");
    return res.redirect("/listings");
  }
  res.render("listings/edit.ejs", { listing });
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
  .populate({
    path:"reviews",
    populate:{path:"author"}
    })
    .populate("owner");
    //extra code for map
    // .lean();
  if(!listing){
    req.flash("error", "Listing you requested doesnot requested");
    res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show.ejs", { listing });
};





module.exports.updateListing = async (req, res) => {
  
  let { id } = req.params;
  let listing=await Listing.findByIdAndUpdate(id,{...req.body.listing},{ new: true });
  if (typeof req.file !== "undefined"){
    let url=req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    // newListing.image = { url, filename };
    await listing.save();
  }
  req.flash("success", "Successfully updated a listing!");
  res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Successfully deleted a listing!");
  res.redirect("/listings");
}
