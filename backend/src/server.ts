import express from "express";
import "dotenv/config";
import cors from "cors";
import customerRouter from "./routes/customer.routes";
import authRouter from "./routes/auth.routes";
import userRouter from "./routes/admin.routes";
import technicianRouter from "./routes/technician.routes";
import scheduleService from "./routes/scheduleService.routes";
import recordService from "./routes/recordService.router";
import callRegisterRouter from "./routes/callRegister.router";
import dashboardRouter from "./routes/dashboard.route";
import { initCallRegisterCron } from "./jobs/callRegister.job";
import { connectToDatabase } from "./config/prisma";
import { globalErrorHandler } from "./middlewares/error.middleware";
import morgan from "morgan";
import cookieParser from "cookie-parser";

const app = express();

const PORT = process.env.PORT || 5000;
const ORIGIN = process.env.ORIGIN;

app.use(
  cors({
    origin: ORIGIN,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(morgan("dev"));
app.use(express.json());


app.get("/api/ping", (req, res) => {
  res.status(200).json({ message: "pong" });
});

app.use("/api/record/", recordService);
app.use("/api/call-register", callRegisterRouter);
app.use("/api/schedule", scheduleService);
app.use("/api/technician", technicianRouter);
app.use("/api/customer", customerRouter);
app.use("/api/user", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/dashboard", dashboardRouter);
app.use(globalErrorHandler);
const startServer = async () => {
  await connectToDatabase();
  initCallRegisterCron();

  app.listen(PORT, () => {
    console.log(`The server is running on the port http://localhost:${PORT}`);
  });
};

void startServer();
