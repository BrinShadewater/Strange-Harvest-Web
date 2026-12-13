// Exercise the actual production HTML, before browser-side country detection.
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import next from "next";

const markets = [
  { country: "US", cards: ["Hulu", "Apple TV", "Amazon", "Fandango", "YouTube"], offers: ["Hulu", "Apple TV", "Amazon"] },
  { country: "CA", cards: ["Paramount+", "Amazon", "YouTube", "Cosmo"], offers: ["Paramount+"] },
  { country: "ES", cards: ["Filmin", "Sky Store", "Rakuten TV"], offers: ["Filmin"] },
  { country: "", cards: ["Sky Store", "Rakuten TV"], offers: [] },
];

function check(html, lang, { country, cards, offers }) {
  assert.ok(html.includes(`<html lang="${lang}"`), "Wrong language");
  const section = html.match(/<section\b[^>]*\bid="watch"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section, "Missing server-rendered Watch section");
  const links = new Map();
  for (const [, href, body] of section.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const name = body.match(/class="watchName">([^<]+)</)?.[1];
    links.set(name, href.replaceAll("&amp;", "&"));
  }
  assert.deepEqual([...links.keys()].sort(), [...cards].sort(), "Unexpected Watch platforms");
  assert.equal(section.includes('class="watchNote"'), !country, "Incorrect unknown-market fallback");

  const scripts = html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g);
  const movies = [...scripts].flatMap(([, json]) => JSON.parse(json)["@graph"] ?? [])
    .filter(item => item["@type"] === "Movie");
  assert.equal(movies.length, 1, "Expected exactly one Movie");
  const movie = movies[0];
  if (!country) assert.ok(!("offers" in movie), "Unknown market must not advertise offers");
  const actual = (movie.offers ?? []).map(offer => {
    assert.equal(offer["@type"], "Offer");
    assert.equal(offer.eligibleRegion, country, "Offer must identify its market");
    return offer.url;
  });
  assert.deepEqual(actual.sort(), offers.map(name => links.get(name)).sort(), "Offers must match visible links");
}

const app = next({ dev: false, hostname: "127.0.0.1" });
await app.prepare();
const server = createServer(app.getRequestHandler());
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  for (const [lang, path] of [["en", "/"], ["es", "/es"]]) {
    for (const market of markets) {
      const label = `${lang} / ${market.country || "no country header"}`;
      const headers = market.country ? { "x-vercel-ip-country": market.country } : {};
      const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, { headers });
      assert.equal(response.status, 200, label);
      try {
        check(await response.text(), lang, market);
        console.log("PASS", label);
      } catch (error) {
        console.error("FAIL", label, error);
        process.exitCode = 1;
      }
    }
  }
} finally {
  server.close();
  await app.close();
}
