const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require('ejs-mate'); //for partials and includes..
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./models/review.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingsRouter = require("./routes/listings.js");
const reviewsRouter = require("./routes/reviews.js");
const usersRouter = require("./routes/user.js");

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(methodOverride('_method'));
app.use(express.urlencoded({extended : true}));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname,"public")));

const dbUrl = process.env.ATLAS_DB_URL;



const store = MongoStore.create({
    mongoUrl : dbUrl,
    crypto : {
        secret : process.env.SECRET
    },
    touchAfter : 24 * 3600, // in milliseconds to store user details after the tab is closed or refreshed.. By default it is 14 days
});
console.log(store.mongoUrl);
store.on("error", () =>{
    console.log("ERROR in MONGO SESSION STORE",err);
});

const sessionOptions = {
    store, // smart enough to understand there is only one store -> store : store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized : true,
    cookie: {
        expires : Date.now() + 7*24*60*60*1000,
        maxAge : 7*24*60*60*1000,
        httpOnly : true,
    },
};

main().then(()=> {
    console.log("connected to DB");
}).catch((err) =>{
    console.log(err);
});
async function main(){
    await mongoose.connect(dbUrl);
}

app.get("/", (_req,res) =>{
    res.send("working..");
});


app.use(session(sessionOptions));
app.use(flash()); // use always before the requiring the routes..

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",usersRouter);


// app.all('/{*any}', (_req, _res, next) => {
//     next(new ExpressError(404, "Page not found"));
// });
app.use((_req, _res, next) => {
next(new ExpressError(404, "Page not found"));
});

// app.use((err,req,res,next) =>{
//     let {statusCode = 500, message = "Something went wrong.."} = err;
//     console.log("P1");
//     res.status(statusCode).render("error.ejs",{message});
//     return;
// });

app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong.." } = err;
    if (res.headersSent) {
        // If headers already sent, delegate to Express default handler
        return next(err);
    }
    
    res.status(statusCode).render("error.ejs", { message });
});

app.listen(8080, ()=>{
    console.log("Server is listening to port 8080.");
});

