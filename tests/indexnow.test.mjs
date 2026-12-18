import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  MAX_URLS_PER_REQUEST,
  SITE,
  canonicalSiteUrl,
  chunkUrls,
  collectPublicUrls,
  prepareIndexNow,
  submitUrls,
  uniqueUrls,
} from "../scripts/indexnow.mjs";

const validKey = "a".repeat(64);

function createSite() {
  const root = mkdtempSync(join(tmpdir(), "nipsa-indexnow-"));
  const files = [
    "index.html",
    "about.html",
    "portal/tools.html",
    "404.html",
    "_not-found.html",
    "api/health.html",
    "admin.html",
    "ads/__no-premium-listings__.html",
  ];
  for (const file of files) {
    const path = join(root, file);
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, "<html></html>");
  }
  writeFileSync(join(root, "sitemap.xml"), [
    "<urlset>",
    `<url><loc>${SITE}</loc></url>`,
    `<url><loc>${SITE}/about</loc></url>`,
    "</urlset>",
  ].join(""));
  return root;
}

test("discovers exported public pages, includes unlisted static pages, and excludes placeholders", () => {
  const root = createSite();
  try {
    const urls = collectPublicUrls(root);
    assert.deepEqual(urls, [`${SITE}/`, `${SITE}/about`, `${SITE}/portal/tools`]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("rejects sitemap entries that are non-production or missing from static output", () => {
  const root = createSite();
  try {
    writeFileSync(join(root, "sitemap.xml"), `<urlset><url><loc>https://example.com/about</loc></url></urlset>`);
    assert.throws(() => collectPublicUrls(root), /production HTTPS host/);
    writeFileSync(join(root, "sitemap.xml"), `<urlset><url><loc>${SITE}/missing</loc></url></urlset>`);
    assert.throws(() => collectPublicUrls(root), /does not have an eligible exported HTML page/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("prepares deduplicated URLs and writes the exact verification key", async () => {
  const root = createSite();
  const urlsFile = join(root, "temp", "urls.json");
  try {
    const result = await prepareIndexNow({
      siteDir: root,
      urlsFile,
      key: validKey,
      previousSitemapUrl: `${SITE}/sitemap.xml`,
      fetchImpl: async () => new Response(`<urlset><url><loc>${SITE}/about</loc></url><url><loc>${SITE}/removed</loc></url></urlset>`, { status: 200 }),
      logger: { log() {}, warn() {} },
    });
    assert.equal(result.enabled, true);
    assert.deepEqual(JSON.parse(readFileSync(urlsFile, "utf8")), [
      `${SITE}/`,
      `${SITE}/about`,
      `${SITE}/portal/tools`,
      `${SITE}/removed`,
    ]);
    assert.equal(readFileSync(join(root, `${validKey}.txt`), "utf8"), validKey);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("deduplicates URL lists and splits them at the protocol batch maximum", () => {
  assert.deepEqual(uniqueUrls([`${SITE}/`, `${SITE}`, `${SITE}/about`]), [
    `${SITE}/`,
    `${SITE}/about`,
  ]);
  const urls = Array.from({ length: MAX_URLS_PER_REQUEST + 1 }, (_, index) => `${SITE}/page-${index}`);
  assert.deepEqual(chunkUrls(urls).map((batch) => batch.length), [MAX_URLS_PER_REQUEST, 1]);
  assert.throws(() => canonicalSiteUrl("http://nipsaunilesa.com.ng/about"), /production HTTPS host/);
});

test("does not submit an empty list", async () => {
  let calls = 0;
  const batches = await submitUrls([], "", {
    fetchImpl: async () => { calls += 1; },
    logger: { log() {} },
  });
  assert.equal(batches, 0);
  assert.equal(calls, 0);
});

test("posts the documented payload and treats API errors as failures", async () => {
  let posted;
  const batches = await submitUrls([`${SITE}/about`, `${SITE}/about`], validKey, {
    fetchImpl: async (url, options) => {
      assert.equal(url, "https://api.indexnow.org/indexnow");
      posted = JSON.parse(options.body);
      return new Response(null, { status: 202 });
    },
    logger: { log() {} },
  });
  assert.equal(batches, 1);
  assert.deepEqual(posted, {
    host: "nipsaunilesa.com.ng",
    key: validKey,
    keyLocation: `${SITE}/${validKey}.txt`,
    urlList: [`${SITE}/about`],
  });

  await assert.rejects(submitUrls([`${SITE}/about`], validKey, {
    fetchImpl: async () => new Response("do not log response content", { status: 403 }),
    logger: { log() {} },
  }), /failed with HTTP 403/);
});
