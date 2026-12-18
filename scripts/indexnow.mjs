import { randomBytes } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export const SITE = "https://nipsaunilesa.com.ng";
export const HOST = "nipsaunilesa.com.ng";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const MAX_URLS_PER_REQUEST = 10_000;

const keyPattern = /^[A-Za-z0-9-]{8,128}$/;
const privateRouteSegment = /^(?:admin|administration|private|auth|login|logout|signin|sign-in|signup|sign-up|api)$/i;

export function generateApiKey() {
  return randomBytes(32).toString("hex");
}

export function validateApiKey(key) {
  if (!keyPattern.test(key ?? "")) {
    throw new Error("INDEXNOW_API_KEY must contain 8-128 letters, numbers, or hyphens.");
  }
  return key;
}

function decodeXmlText(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

export function canonicalSiteUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid URL in sitemap or URL list: ${value}`);
  }

  if (url.protocol !== "https:" || url.hostname !== HOST || url.port || url.username || url.password) {
    throw new Error(`URL must use the production HTTPS host ${HOST}: ${value}`);
  }
  if (url.search || url.hash) {
    throw new Error(`URL must not contain a query or fragment: ${value}`);
  }
  if (url.pathname !== "/" && url.pathname.endsWith("/")) {
    throw new Error(`URL is not canonical (trailing slash): ${value}`);
  }

  return `${SITE}${url.pathname}`;
}

export function parseSitemap(xml) {
  const locations = [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)]
    .map(([, value]) => canonicalSiteUrl(decodeXmlText(value.trim())));
  if (locations.length === 0) {
    throw new Error("Generated sitemap contains no <loc> URLs.");
  }
  if (new Set(locations).size !== locations.length) {
    throw new Error("Generated sitemap contains duplicate URLs.");
  }
  return locations;
}

function routeIsEligible(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return true;
  if (segments.some((segment) => segment.startsWith("_") || privateRouteSegment.test(segment))) {
    return false;
  }
  return !segments.includes("__no-premium-listings__") && !segments.includes("404");
}

function staticHtmlUrls(siteDir) {
  const root = resolve(siteDir);
  const files = [];
  const walk = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        walk(path);
      } else if (entry.isFile() && entry.name.endsWith(".html")) {
        files.push(path);
      }
    }
  };
  walk(root);

  return files
    .map((file) => relative(root, file).split(sep).join("/"))
    .map((file) => {
      if (file === "index.html") return `${SITE}/`;
      if (file.endsWith("/index.html")) {
        return `${SITE}/${file.slice(0, -"index.html".length - 1)}`;
      }
      return `${SITE}/${file.slice(0, -".html".length)}`;
    })
    .filter((url) => {
      const pathname = new URL(url).pathname;
      return routeIsEligible(pathname);
    });
}

export function collectPublicUrls(siteDir) {
  const sitemapPath = join(resolve(siteDir), "sitemap.xml");
  const sitemapUrls = parseSitemap(readFileSync(sitemapPath, "utf8"));
  const staticUrls = staticHtmlUrls(siteDir);
  const availableUrls = new Set(staticUrls);

  for (const url of sitemapUrls) {
    if (!availableUrls.has(url)) {
      throw new Error(`Sitemap URL does not have an eligible exported HTML page: ${url}`);
    }
  }

  if (!availableUrls.has(`${SITE}/`)) {
    throw new Error("The generated static output does not contain the homepage.");
  }

  return [...availableUrls].sort();
}

export function uniqueUrls(urls) {
  return [...new Set(urls.map(canonicalSiteUrl))];
}

export function chunkUrls(urls, size = MAX_URLS_PER_REQUEST) {
  const chunks = [];
  for (let index = 0; index < urls.length; index += size) {
    chunks.push(urls.slice(index, index + size));
  }
  return chunks;
}

async function loadPreviousSitemap(url, fetchImpl) {
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Production sitemap returned HTTP ${response.status}.`);
  }
  return parseSitemap(await response.text());
}

export async function prepareIndexNow({
  siteDir,
  urlsFile,
  key = "",
  previousSitemapUrl,
  fetchImpl = fetch,
  logger = console,
}) {
  const currentUrls = collectPublicUrls(siteDir);
  let deletedUrls = [];

  if (previousSitemapUrl) {
    try {
      const previousUrls = await loadPreviousSitemap(previousSitemapUrl, fetchImpl);
      const current = new Set(currentUrls);
      deletedUrls = previousUrls.filter((url) => !current.has(url));
      if (deletedUrls.length) {
        logger.log(`Found ${deletedUrls.length} removed URL(s) in the previous production sitemap.`);
      }
    } catch (error) {
      logger.warn(`Could not compare the previous production sitemap; no deleted URLs will be submitted (${error.message}).`);
    }
  }

  const urls = uniqueUrls([...currentUrls, ...deletedUrls]);
  if (urlsFile) {
    const outputPath = resolve(urlsFile);
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, `${JSON.stringify(urls, null, 2)}\n`, "utf8");
  }

  let enabled = false;
  if (key) {
    validateApiKey(key);
    const keyFile = join(resolve(siteDir), `${key}.txt`);
    try {
      writeFileSync(keyFile, key, { encoding: "utf8", mode: 0o600 });
    } catch {
      throw new Error("Unable to write the IndexNow verification file to the static output.");
    }
    enabled = true;
  } else {
    logger.warn("INDEXNOW_API_KEY is not configured; URL discovery was validated, but no verification file or notifications will be generated.");
  }

  logger.log(`Validated ${currentUrls.length} eligible exported URL(s) against the generated sitemap.`);
  return { enabled, currentUrls, deletedUrls, urls };
}

export async function submitUrls(urls, key, {
  fetchImpl = fetch,
  logger = console,
} = {}) {
  const unique = uniqueUrls(urls);
  if (unique.length === 0) {
    logger.log("No eligible URLs to submit; no IndexNow request was made.");
    return 0;
  }

  validateApiKey(key);
  const batches = chunkUrls(unique);
  for (let index = 0; index < batches.length; index += 1) {
    const response = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key,
        keyLocation: `${SITE}/${key}.txt`,
        urlList: batches[index],
      }),
    });

    if (response.status !== 200 && response.status !== 202) {
      throw new Error(`IndexNow batch ${index + 1}/${batches.length} failed with HTTP ${response.status}.`);
    }
    if (response.status === 202) {
      logger.log(`IndexNow received batch ${index + 1}/${batches.length}; key validation is pending.`);
    } else {
      logger.log(`IndexNow received batch ${index + 1}/${batches.length} (${batches[index].length} URL(s)); this does not confirm indexing.`);
    }
  }
  return batches.length;
}

function optionValue(args, option) {
  const index = args.indexOf(option);
  if (index === -1 || !args[index + 1]) {
    throw new Error(`Missing required option ${option}.`);
  }
  return args[index + 1];
}

function optionalOptionValue(args, option) {
  const index = args.indexOf(option);
  return index === -1 ? undefined : optionValue(args, option);
}

function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`, "utf8");
  }
}

async function runCli() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "generate-key") {
    console.log(generateApiKey());
    return;
  }

  if (command === "prepare") {
    const siteDir = optionValue(args, "--site-dir");
    const urlsFile = optionValue(args, "--urls-file");
    const result = await prepareIndexNow({
      siteDir,
      urlsFile,
      key: process.env.INDEXNOW_API_KEY ?? "",
      previousSitemapUrl: optionalOptionValue(args, "--previous-sitemap-url"),
    });
    setOutput("enabled", String(result.enabled));
    return;
  }

  if (command === "submit") {
    const urlsFile = optionValue(args, "--urls-file");
    const urls = JSON.parse(readFileSync(urlsFile, "utf8"));
    if (!Array.isArray(urls) || urls.some((url) => typeof url !== "string")) {
      throw new Error("The IndexNow URL file must contain a JSON array of URLs.");
    }
    await submitUrls(urls, process.env.INDEXNOW_API_KEY ?? "");
    return;
  }

  throw new Error("Usage: node scripts/indexnow.mjs <generate-key|prepare|submit> [options]");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  runCli().catch((error) => {
    console.error(`IndexNow failed: ${error.message}`);
    process.exitCode = 1;
  });
}
