import { Router } from "express";
import {
  receiveDeliveryWebhookEvent,
  unsubscribeFromDigestAction,
} from "../controllers/delivery-events.controller.js";

export const deliveryEventsRouter = Router();

deliveryEventsRouter.post("/webhooks", receiveDeliveryWebhookEvent);
deliveryEventsRouter.get("/actions/unsubscribe/:token", unsubscribeFromDigestAction);
