import express from "express";
import {
  exportCallRegisterExcel,
  generateCallRegister,
  getCallRegisterList,
  updateCallRegisterStatus,
} from "../controllers/callRegister.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";

const router = express.Router();

router.use(authenticate, authorize([Role.ADMIN, Role.STAFF]));

router.post("/generate", generateCallRegister);
router.get("/", getCallRegisterList);
router.patch("/:id", updateCallRegisterStatus);
router.get("/export", exportCallRegisterExcel);

export default router;
