import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
// create a new db to store user email and pass for login

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "userAuthDB",
  password: "psqlpass",
  port: 5432,
});
db.connect();

app.get("/", (req, res) => {
  res.render("home.ejs");
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.get("/register", (req, res) => {
  res.render("register.ejs");
});

app.post("/register", async (req, res) => {
  const email = req.body.username;
  const password = req.body.password;
  console.log(email);
  console.log(password);
  try {
    const checkResult = await db.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    if (checkResult.rows.length > 0) {
      res.send("Email already exists");
    } else {
      await db.query("INSERT INTO users (email, password) VALUES ($1, $2);", [
        email,
        password,
      ]);
      res.redirect("/");
    }
  } catch (err) {
    console.log(err);
  }
});

app.post("/login", async (req, res) => {
  const loginEmail = req.body.username;
  const loginPassword = req.body.password;
  console.log(loginEmail);
  console.log(loginPassword);
  try {
    const checkResult = await db.query("SELECT * FROM users WHERE email = $1", [
      loginEmail,
    ]);
    console.log(checkResult.rows);
    if (checkResult.rows.length < 1) {
      return res.send("Email does not exist");
    }
    // console.log("pass:"+loginPassword);
    // console.log("db pass entry:"+checkResult.rows[0].password);
    // console.log(String(loginPassword));
    // console.log(String(loginPassword) === String(checkResult.rows[0].password)); 

    if (String(loginPassword) === String(checkResult.rows[0].password)) {
      return res.render("secrets.ejs");
    } else {
      return res.send("Wrong password");
    }
  } catch (err) {
    console.log(err);
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
