const express = require("express");
const session = require("express-session");
const path = require("path");
const collection = require("./public/config");
const bcrypt = require("bcrypt");
const { Collection } = require("mongoose");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));

app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60,
      secure: false,
    },
  })
);

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/");
  }
  next();
}

app.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/home");
  }
  res.render("login",{ error: null });
});

app.get("/signup", (req, res) => {
  res.render("signup", { error: null });
});


app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
      return res.redirect("/home"); 
    }
   return res.redirect("/login"); 
  });
});

// Register User
app.post("/signup", async (req, res) => {
  const data = {
    userName: req.body.userName,
    email: req.body.email,
    password: req.body.password,
  };

  
  const existingUser = await collection.findOne({ email: data.email });

  if (existingUser) {
    return res.render("signup", { error: "User already exists" });
  } else {
   
    const saltRounds = 10; 
    const hashedPassword = await bcrypt.hash(data.password, saltRounds);

    data.password = hashedPassword; 

    const userdata = await collection.insertMany(data);
    console.log(userdata);
    return res.render("login", { error: "User registered successfully " });
  }
});

// Login user
app.post("/login", async (req, res) => {
  try {
    const user = await collection.findOne({ email: req.body.email });

    if (!user) {
      return res.render("login", { error: "Email not found" });
    }
   
    const isPasswordMatch = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.render("login", { error: "wrong Password" });
    } else {
      req.session.user = {
        id: user._id,
        userName: user.userName,
        email: user.email,
      };
     const userInfo = {
        userName: user.userName,
        email:user.email
      }

     res.redirect("/home");
    }
  } catch (error) {
    return res.render("login", { error: `${error.message}` });
  }
});

app.post("/add-activity", async (req, res) => {
  try {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { activity, emission, category } = req.body;

    const updatedUser = await collection.findByIdAndUpdate(
      req.session.user.id, // ✅ correct session key
      {
        $push: {
          activities: { activity, emission, category },
        },
      },
      { new: true } // ✅ return updated user
    );

    console.log("✅ Updated user:", updatedUser);
    res.json({ success: true });
  } catch (err) {
    console.error("Error saving activity:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/leaderboard", async (req, res) => {
  try {
    const leaderboard = await collection.aggregate([
      { $unwind: "$activities" },
      {
        $group: {
          _id: "$_id",
          userName: { $first: "$userName" },
          email: { $first: "$email" },
          totalEmission: { $sum: "$activities.emission" },
        },
      },
      { $sort: { totalEmission: 1 } }, // lowest first
      { $limit: 3 },
    ]);

    res.render("leaderboard", { leaderboard });
  } catch (err) {
    console.error("Error generating leaderboard:", err);
    res.status(500).send("Server Error");
  }
});

app.get("/home", async (req, res) => {
  if (!req.session || !req.session.user) return res.redirect("/");

  try {
    const user = await collection.findById(req.session.user.id);

    // 🔹 Get start of the week (7 days ago)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // 🔹 Filter activities in last 7 days
    const weeklyActivities = user.activities.filter(
      (act) => act.date >= sevenDaysAgo
    );

    // 🔹 Summarize weekly emissions
    const weeklyTotals = {};
    let weeklyTotal = 0;

    weeklyActivities.forEach((act) => {
      weeklyTotal += act.emission;
      weeklyTotals[act.category] =
        (weeklyTotals[act.category] || 0) + act.emission;
    });

    // 🔹 Summarize all-time emissions (existing code)
    const categoryTotals = {};
    let total = 0;
    user.activities.forEach((act) => {
      total += act.emission;
      categoryTotals[act.category] =
        (categoryTotals[act.category] || 0) + act.emission;
    });

    res.render("home", {
      userInfo: { email: user.email, userName: user.userName },
      activities: user.activities,
      summary: { total, categoryTotals },
      weeklySummary: { weeklyTotal, weeklyTotals },
    });
  } catch (err) {
    console.error(err);
    res.redirect("/");
  }
});

// Define Port for Application
const port = 5000;
app.listen(5000, () => {
  console.log("🚀 Server listening at http://localhost:5000");
});
