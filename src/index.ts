import express from "express";
import session from "express-session";

const app = express();
const port = 3000;

// -----------------------------
// Middleware
// -----------------------------
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: "ts-form-auth-webapp",
    secret: "secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: (process.env.SESSION_MAX_AGE_SECOND ? parseInt(process.env.SESSION_MAX_AGE_SECOND, 10) : 60 * 60) * 1000,
    },
  })
);

// ----------------------------------
// 認証チェック用ミドルウェア
// ----------------------------------
function requireAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  if (req.session.user) {
    next();
  } else {
    res.status(401).send("Unauthorized");
  }
}

// ----------------------------------
//  Routes
// ----------------------------------

// Public: /
app.get("/", (req, res) => {
  res.send(`
    <h1>Public Page</h1>
    <p><a href="login">Login</a></p>
    <p><a href="welcome">Welcome (protected)</a></p>
  `);
});

// Public: /login GET
app.get("/login", (req, res) => {
  const redirectParamName = process.env.AUTH_REDIRECT_PARAM || 'rd';
  const redirectUrl = req.query[redirectParamName] || "";
  res.send(`
    <h1>Login</h1>
    <form method="POST" action="./login">
      <input type="hidden" name="redirectUrl" value="${redirectUrl}" />
      <label>User ID: </label>
      <input type="text" name="userid" /><br />
      <label>Password: </label>
      <input type="password" name="password" /><br />
      <button type="submit">Login</button>
    </form>
  `);
});

// Public: /login POST
app.post("/login", (req, res) => {
  const { userid, password, redirectUrl } = req.body;

  // ここは本来 DB チェック
  if (userid === "user1" && password === "pass1") {
    req.session.user = { id: userid };
    if (redirectUrl) {
      res.redirect(redirectUrl as string);
    } else {
      res.redirect("./welcome");
    }
  } else {
    res.status(401).send("Login failed");
  }
});

// Public: /logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect(".");
  });
});

// Protected: /welcome
app.get("/welcome", requireAuth, (req, res) => {
  res.send(`
    <h1>Welcome!</h1>
    <p>User ID: ${req.session.user?.id}</p>
    <p><a href="logout">Logout</a></p>
  `);
});

// Public: /auth-check
app.get("/auth-check", (req, res) => {
  if (req.session.user) {
    res.json({ authenticated: true, userId: req.session.user.id });
  } else {
    res.status(401).json({ authenticated: false });
  }
});

// ----------------------------------
// Start server
// ----------------------------------
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
