// Package imports
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

// Middlewares imports
// import { routeNotFound, errorHandler } from "@middlewares/app/index.js";

// Routes imports
import healthRoutes from "@/modules/health/health.routes.js";
import authRoutes from "@/modules/auth/auth.routes.js";
import productsRoutes from "@/modules/products/products.routes.js";
import uploadRoutes from "@/modules/uploads/upload.routes.js";
import shippingMethodsRoutes from "@/modules/shippingMethods/shippingMethods.routes.js";
import ordersRoutes from "@/modules/orders/orders.routes.js";
import profileRoutes from "@/modules/profile/profile.routes.js";
import discountsRoutes from "@/modules/discounts/discounts.routes.js";
import usersRoutes from "@/modules/users/users.routes.js";

const app = express();

// Global middlewares
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );
  next();
});
app.set("trust proxy", 1); // Vercel sits behind a proxy; needed for rate limiting and secure cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/shipping-methods", shippingMethodsRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/discounts", discountsRoutes);
app.use("/api/users", usersRoutes);

// Middlewares
// app.use(routeNotFound);
// app.use(errorHandler);

export default app;
