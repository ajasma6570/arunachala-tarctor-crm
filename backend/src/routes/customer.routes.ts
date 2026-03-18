import express from "express";
import {
  createCustomer,
  deleteCustomer,
  getAllCustomer,
  getCustomer,
  getCustomerByChassisNumber,
  getDashboard,
  updateCustomer,
} from "../controllers/customer.controller";
import { authenticate } from "../middlewares/auth.middleware";

import {
  createCustomerSchema,
  updateCustomerSchema,
} from "../utils/validators/zod.schema";
import { validateRequest } from "../middlewares/validator";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";

const router = express.Router();

router.use(authenticate, authorize([Role.ADMIN, Role.STAFF]));

router.get("/dashboard", getDashboard);
router.post("/", validateRequest(createCustomerSchema), createCustomer);
router.get("/", getAllCustomer);
router.get("/:customerId", getCustomer);
router.patch(
  "/:customerId",
  validateRequest(updateCustomerSchema),
  updateCustomer,
);
router.delete("/:customerId", deleteCustomer);
router.get("/chassis/:chassisNumber",getCustomerByChassisNumber)
export default router;
