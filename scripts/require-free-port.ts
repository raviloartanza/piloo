import { portIsFree } from "./test-port.ts";

// Runs before the performance check starts its server: `node scripts/require-free-port.ts <port> <variable>`.
// Lighthouse CI measures whatever answers on the port, so a server that another worktree holds
// there would be measured in place of this build. The message avoids "listen" and "ready": Lighthouse
// CI takes output that matches either for a server that started.
const [port, variable] = process.argv.slice(2);

if (!(await portIsFree(Number(port)))) {
  console.error(
    `Port ${port} is taken by another server, so nothing is measured. ` +
      `Stop that server, or set ${variable} to a free port.`,
  );
  process.exit(1);
}
