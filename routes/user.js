const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { savedRedirectUrl } = require("../middleware.js");

const UserController = require("../controllers/users.js");

router.route("/signup")
.get(UserController.renderSignUpFrom)
.post(wrapAsync(UserController.signup))

router.route("/login")
.get(UserController.renderLoginForm)
.post(
    savedRedirectUrl,
    passport.authenticate("local", {
        failureRedirect : "/login",
        failureFlash : true,
    }),
    UserController.login
)

router.get("/logout",UserController.logout);

module.exports = router;











// Kartikey : hello
// Payal : helloword
// Pranjal : ahir
// Vidya : junaBSP
// Aryan : Dhoka