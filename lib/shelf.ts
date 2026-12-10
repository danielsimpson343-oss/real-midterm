import { db } from "./db";
import { getApiUser } from "./session";
import { createShelfApi } from "./shelf-api";
import { createShelfService } from "./shelf-service";

/** The shelf API wired to the real database and Better Auth sessions. */
export const shelfApi = createShelfApi({ getUser: getApiUser, service: createShelfService(db) });
