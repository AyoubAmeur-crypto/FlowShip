import { env } from "./env";

const RENEWAL_INTERVAL_SECONDS = 30;
const REQUEST_TIMEOUT_MS = 5_000;
const { url, appName, host, ip } = env.eureka;
const instanceId = `${host}:${env.serviceName}:${env.port}`;
const appUrl = `${url.replace(/\/+$/, "")}/apps/${encodeURIComponent(appName)}`;
const instanceUrl = `${appUrl}/${encodeURIComponent(instanceId)}`;
const homePageUrl = `http://${host}:${env.port}/`;
const healthUrl = `${homePageUrl}health`;

let registered = false;
let stopping = false;
let timer: NodeJS.Timeout | undefined;
let pending: Promise<void> | undefined;

async function request(url: string, options: RequestInit): Promise<number> {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  await response.body?.cancel();
  return response.status;
}

export async function registerWithEureka(): Promise<void> {
  const status = await request(appUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instance: {
        instanceId,
        hostName: host,
        app: appName,
        ipAddr: ip,
        status: "UP",
        port: { $: env.port, "@enabled": true },
        securePort: { $: 443, "@enabled": false },
        vipAddress: appName,
        secureVipAddress: appName,
        homePageUrl,
        statusPageUrl: healthUrl,
        healthCheckUrl: healthUrl,
        dataCenterInfo: {
          "@class": "com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo",
          name: "MyOwn",
        },
        leaseInfo: {
          renewalIntervalInSecs: RENEWAL_INTERVAL_SECONDS,
          durationInSecs: 90,
        },
      },
    }),
  });
  if (status !== 204) {
    throw new Error(`Registration returned HTTP ${status}`);
  }
  registered = true;
  console.log(`Registered ${instanceId} with Eureka as ${appName}`);
}

async function renewRegistration(): Promise<void> {
  if (registered) {
    const status = await request(instanceUrl, { method: "PUT" });
    if (status === 200) return;
    if (status !== 404) {
      throw new Error(`Heartbeat returned HTTP ${status}`);
    }
    registered = false;
  }

  if (!stopping) await registerWithEureka();
}

export function startEureka(): void {
  if (pending || stopping) return;

  function run(): void {
    pending = renewRegistration()
      .catch((error) => console.error(`Eureka registration or heartbeat failed for ${instanceId}`, error))
      .finally(() => {
        if (!stopping) {
          timer = setTimeout(run, RENEWAL_INTERVAL_SECONDS * 1000);
        }
      });
  }

  run();
}

export async function stopEureka(): Promise<void> {
  stopping = true;
  clearTimeout(timer);
  if (!pending) return;

  await pending;
  try {
    const status = await request(instanceUrl, { method: "DELETE" });
    if (status !== 200 && status !== 404) {
      throw new Error(`Deregistration returned HTTP ${status}`);
    }
  } catch (error) {
    console.error(`Eureka deregistration failed for ${instanceId}`, error);
  }
}
