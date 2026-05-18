import { setupServer, type SetupServer } from "msw/node";
import { successHandlers } from "./handlers";

/** Default server with success handlers — use `.use(...)` to override per test. */
export const server: SetupServer = setupServer(...successHandlers);
