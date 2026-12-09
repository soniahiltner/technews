import { Router } from "express";
import {
  getDeliveryPreferences,
  reactivateDeliveryFromProfile,
  updateDeliveryPreferences,
} from "../controllers/preferences/delivery-preferences.controller.js";
import { requireSession } from "../middleware/require-session.js";

export const deliveryPreferencesRouter = Router();

deliveryPreferencesRouter.get("/delivery", requireSession, getDeliveryPreferences);
deliveryPreferencesRouter.put("/delivery", requireSession, updateDeliveryPreferences);
deliveryPreferencesRouter.post("/delivery/reactivate", requireSession, reactivateDeliveryFromProfile);
