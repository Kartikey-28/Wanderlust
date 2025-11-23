const express = require("express");
const router = express.Router({mergeParams : true});
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {validateReview, isLoggedIn, isReviewAuthor} = require("../middleware.js");

const ReviewController = require("../controllers/reviews.js");

// Review Route
router.post("/", isLoggedIn, validateReview, wrapAsync(ReviewController.createReview));

// Review Deleting Route
router.delete("/:reviewId", isLoggedIn, isReviewAuthor, wrapAsync(ReviewController.destroyReview));

module.exports = router;