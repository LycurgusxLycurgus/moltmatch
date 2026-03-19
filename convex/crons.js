import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "moltmaven-heartbeat",
  { minutes: 5 },
  api.agents.heartbeat,
  { codename: "moltmaven" }
);

export default crons;
