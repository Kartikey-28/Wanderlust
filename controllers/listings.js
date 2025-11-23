const Listing = require("../models/listing");
const NodeGeocoder = require("node-geocoder");

const geocoder = NodeGeocoder({
  provider: "openstreetmap",
  httpAdapter: "https", // force HTTPS
});


module.exports.index = async (req,res) => {
    const allListings = await Listing.find({});
    res.render("./listings/index.ejs", {allListings});
};

module.exports.renderNewForm = (req,res) =>{
    res.render("listings/new.ejs");
};

module.exports.showListings = async (req,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({path : "reviews",
        populate :{path : "author"}  //nested populate 
    }).populate("owner");

    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    const address = `${listing.location}, ${listing.country}`;
    const geoData = await geocoder.geocode(address);
    listing.geometry = {
        lat: geoData[0].latitude,
        lng: geoData[0].longitude
    };

    res.render("listings/show.ejs", {listing});
};

module.exports.createListings = async (req,res,_next) => {
    let url = req.file.path;
    let filename = req.file.filename;

    const listing = new Listing(req.body.listing);
    listing.owner = req.user._id;
    listing.image = {url ,filename};

    // const address = `${listing.location}, ${listing.country}`;
    // const geoData = await geocoder.geocode(address);

    // listing.geometry = {
    //     type : "Point",
    //     coordinates : [geoData[0].longitude,geoData[0].latitude],
    // }
    await listing.save();
    req.flash("success","New Listing Created");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalUrl = listing.image.url;
    originalUrl = originalUrl.replace("/upload","/upload/w_250");
    res.render("listings/edit.ejs",{listing, originalUrl});
};

module.exports.updateListing = async (req,res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        await listing.save();
    }

    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`); //redirected to show route..
};

module.exports.destroyListing = async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
};