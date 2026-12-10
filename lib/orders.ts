import { db } from "./db";
import { createOrderApi } from "./order-api";
import { createOrderService } from "./order-service";
import { getApiUser } from "./session";

/** The orders API wired to the real database and Better Auth sessions. */
export const orderApi = createOrderApi({ getUser: getApiUser, service: createOrderService(db) });
