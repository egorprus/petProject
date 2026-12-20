import dns from "dns";
import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import cors from "cors";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { config } from "dotenv";

// VPN adapters can push an unreliable DNS server that times out on SRV lookups
// used by mongodb+srv:// connection strings, so pin Node's resolver explicitly.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, "../.env") });
import {
  registerValidation,
  loginValidation,
  postCreateValidation,
  updateMeValidation,
  changePasswordValidation,
} from "./validations/validations.js";
import {
  handleValidationErrors,
  checkAuth,
  handleAvatarUpload,
} from "./utils/index.js";
import {
  PostController,
  UserController,
  BankController,
  CalendarController,
  MovieController,
} from "./controllers/index.js";

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("db ok"))
  .catch((err) => console.log("err", err));

const app = express();

const storage = multer.diskStorage({
  destination: (_, __, cb) => {
    cb(null, "uploads");
  },
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({ storage });

// Behind Render's proxy: lets req.secure see X-Forwarded-Proto, so the auth cookie gets "Secure"
app.set("trust proxy", 1);

app.use(express.json());
// Express 5 leaves req.body undefined for requests without a JSON body; controllers expect an object.
app.use((req, _, next) => {
  req.body ??= {};
  next();
});
app.use(cors());

// Every API route lives under /api, so it can never collide with a client-side route
const api = express.Router();

api.post("/login", handleValidationErrors, UserController.login);
api.post("/logout", UserController.logout);
api.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  UserController.register
);
api.get("/auth/me", checkAuth, UserController.getMe);
api.patch(
  "/auth/me",
  checkAuth,
  updateMeValidation,
  handleValidationErrors,
  UserController.updateMe
);
api.patch(
  "/auth/me/password",
  checkAuth,
  changePasswordValidation,
  handleValidationErrors,
  UserController.changePassword
);
api.post("/auth/me/avatar", checkAuth, handleAvatarUpload, UserController.uploadAvatar);
api.get("/pages", checkAuth, UserController.getPages);
api.get("/user/:id", checkAuth, UserController.getUser);
api.get("/user/:id/avatar", UserController.getAvatar);

api.post(
  "/posts",
  checkAuth,
  postCreateValidation,
  handleValidationErrors,
  PostController.create
);
api.get("/posts", PostController.getAll);
api.get("/posts/:id", PostController.getOne);
api.delete("/posts/:id", checkAuth, PostController.remove);
api.patch(
  "/posts/:id",
  checkAuth,
  postCreateValidation,
  handleValidationErrors,
  PostController.update
);
api.post("/posts/:id/comments", checkAuth, PostController.addComment);
api.patch("/posts/:id/comments/:commentId", checkAuth, PostController.updateComment);
api.delete("/posts/:id/comments/:commentId", checkAuth, PostController.removeComment);

api.get("/bank-records", checkAuth, BankController.getAll);
api.post("/bank-records", checkAuth, BankController.create);
api.patch("/bank-records/:id", checkAuth, BankController.update);
api.delete("/bank-records/:id", checkAuth, BankController.remove);

api.get("/calendar-events", checkAuth, CalendarController.getAll);
api.post("/calendar-events", checkAuth, CalendarController.create);
api.patch("/calendar-events/:id", checkAuth, CalendarController.update);
api.delete("/calendar-events/:id", checkAuth, CalendarController.remove);

api.get("/movie-records", checkAuth, MovieController.getAll);
api.post("/movie-records", checkAuth, MovieController.create);
api.patch("/movie-records/:id", checkAuth, MovieController.update);
api.delete("/movie-records/:id", checkAuth, MovieController.remove);

api.get("/movie-records/share-link", checkAuth, MovieController.getShareLink);
api.post("/movie-records/share-link/regenerate", checkAuth, MovieController.regenerateShareLink);
api.get("/movie-records/shared/:token", MovieController.getShared);

api.post("/upload", checkAuth, upload.single("image"), (req, res) => {
  res.json({
    url: `uploads/${req.file.filename}`,
  });
});

// Unknown API path: JSON 404 instead of falling through to index.html
api.use((_, res) => {
  res.status(404).json({ message: "Не найдено" });
});

app.use("/api", api);

app.use(express.static(path.join(__dirname, "../client/dist")));
app.get("/{*splat}", (_, res) => {
  res.sendFile(path.join(__dirname, "../client/dist/index.html"));
});

app.listen(process.env.PORT || 8080, (err) => {
  // Express 5 calls this callback with the error (e.g. port in use) instead of throwing
  if (err) throw err;
  console.log("server ok");
});
