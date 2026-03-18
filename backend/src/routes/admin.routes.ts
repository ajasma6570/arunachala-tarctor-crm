import express from "express";
import {
  updateUser,
  deleteUser,
  getAllUsers,
  getUserById,
  createUser,
} from "../controllers/user.controller";
import { validateRequest } from "../middlewares/validator";
import { updateUserSchema, userBody } from "../utils/validators/zod.schema";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";

const router = express.Router();

router.use(authenticate, authorize([Role.ADMIN]));

router.post("/", validateRequest(userBody), createUser);
router.patch("/:userId", validateRequest(updateUserSchema), updateUser);

router.get("/", getAllUsers);
router.get("/:userId", getUserById);
router.delete("/:userId", deleteUser);

export default router;
