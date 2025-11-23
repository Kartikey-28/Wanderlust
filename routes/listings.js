if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}

const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");

const ListingController = require("../controllers/listings.js");

const multer = require("multer");
const { storage} = require("../cloudinaryConfig.js");
const upload = multer({ storage });

router.route("/")
.get(wrapAsync(ListingController.index))
.post(isLoggedIn, upload.single("listing[image]"), validateListing, wrapAsync(ListingController.createListings));


// New Route
router.get("/new",isLoggedIn, ListingController.renderNewForm);

router.route("/:id")
.get(wrapAsync(ListingController.showListings))
.put(isLoggedIn, isOwner, upload.single("listing[image]"), validateListing, wrapAsync(ListingController.updateListing))
.delete(isLoggedIn, isOwner,wrapAsync(ListingController.destroyListing))

// Edit Route
router.get("/:id/edit" ,isLoggedIn, isOwner, wrapAsync(ListingController.renderEditForm));

module.exports = router;