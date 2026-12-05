import { Router } from "express";
import {
  getDeliveryPreferences,
  updateDeliveryPreferences,
} from "../controllers/preferences/delivery-preferences.controller.js";
import { requireSession } from "../middleware/require-session.js";

export const deliveryPreferencesRouter = Router();

deliveryPreferencesRouter.get("/delivery", requireSession, getDeliveryPreferences);
deliveryPreferencesRouter.put("/delivery", requireSession, updateDeliveryPreferences);
