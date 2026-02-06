const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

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

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data=initData.data.map((obj)=>({...obj,owner:"69254e8a210fbfe4d667ff04"}));
  await Listing.insertMany(initData.data);
  console.log("data was initialized");
}; 

initDB();




// const mongoose = require("mongoose");
// const initData=require("./data.js");
// const Listing=require("../models/listing.js");
// //init data is a objecct to acces the data in init/data.js
// console.log("hello1");

// const MONGO_URL='mongodb://127.0.0.1:27017/wanderlust';

// main().then(()=>{
//     console.log("connected to database");
// }).catch(err=>{
//     console.log(err);
// });

// async function main(){
//     await mongoose.connect(MONGO_URL);
// }

// console.log("hello2");
// const initDB=async()=>{
//     console.log("hello3");
//     // await mongoose.connect(MONGO_URL);
//     await Listing.deleteMany({});
//     await Listing.insertMany(initData.data);
//     console.log("data is initialised");
// };


// initDB();

