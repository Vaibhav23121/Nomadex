const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./reviews.js");

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,

  image: { 
    url: String,
    filename: String,
  },

  price: {
    type: Number,
    required: true,
    min: 0,
  },
  location: String,
  country: String,
  reviews:[//1 hotel has many review so its a 1 to m relation so we store many reviws in form of array
    {
      type:Schema.Types.ObjectId,
      ref:"Review",
    }, 
  ],
  owner:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
  },
  //------------------------ For mapping-----------
  // geometry: {
  // type: {
  //   type: String,
  //   enum: ["Point"],
  //   required: true,
  //   default: "Point",
  // },
  // coordinates: {
  //   type: [Number], // [lng, lat]
  //   required: true,
  // },
// },

});
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;





