import { pathToFileURL } from "node:url";
import { readFileSync } from 'node:fs';
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import * as mdx from "@mdx-js/mdx";
import { toHtml } from "hast-util-to-html";
import * as jsxRuntime from "hastscript/jsx-runtime";
import { DateTime } from "luxon";
import markdownIt from "markdown-it";
import markdownItAnchor from "markdown-it-anchor";
import ical from "node-ical";
import rehypeSlug from "rehype-slug";
import YAML from "yaml";

const timeZone = "America/New_York";

const site = {
  title: "Tech Workers Coalition",
  description:
    "A coalition of tech industry workers, labor organizers, community organizers, and friends cultivating solidarity among all workers in tech.",
  url: "https://techworkerscoalition.org",
  timeZone,
};

const ampmZones = new Set([
  "US/Eastern",
  "US/Pacific",
  "US/Central",
  "US/Mountain",
]);

// https://github.com/gettalong/kramdown/blob/fc051a9d93e4dc3ff05bf41b70a79297ebdb669f/lib/kramdown/converter/base.rb#L222
// modified to convert ASCII character classes to Unicode character properties
// Ruby might be doing this implicitly? the generated slugs imperically match
const slugifyKramdown = (x) =>
  x
    .replaceAll(/^[^\p{L}\p{Nd}]+/gu, "")
    .replaceAll(/[^\p{M}\p{L}\p{Nd} -]/gu, "")
    .replaceAll(" ", "-")
    .toLowerCase();

const parseLooseDate = (x) => {
  let dt = DateTime.fromJSDate(x);
  if (!dt.isValid) dt = DateTime.fromISO(x, { setZone: true });
  if (!dt.isValid)
    dt = DateTime.fromFormat(x, "yyyy-MM-dd HH:mm:ss ZZ", { setZone: true });
  if (!dt.isValid)
    dt = DateTime.fromFormat(x, "yyyy-MM-dd HH:mm:ss ZZZ", { setZone: true });

  return dt;
};

export default async (cfg) => {
  const renderTs = Temporal.Now.instant();

  cfg.addGlobalData("layout", "default.11ty.tsx");
  cfg.setLayoutResolution(false);

  cfg.ignores.add("README.md");

  cfg.setLayoutsDirectory("_layouts");
  cfg.addPassthroughCopy("assets");
  cfg.addPassthroughCopy("netlify.toml");

  // todo(maximsmol): fix fallback CLS with fontaine?
  cfg.addPassthroughCopy({
    "node_modules/@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2":
      "fonts/silkscreen-latin-400-normal.woff2",
    "node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2":
      "fonts/montserrat-latin-wght-normal.woff2",
    "node_modules/@fontsource-variable/roboto-mono/files/roboto-mono-latin-wght-normal.woff2":
      "fonts/roboto-mono-latin-wght-normal.woff2",
  });

  cfg.addPassthroughCopy("circuit-breakers");
  cfg.ignores.add("circuit-breakers");

  cfg.addPassthroughCopy("admin");
  cfg.ignores.add("admin");

  cfg.addDataExtension("yml", YAML.parse);
  cfg.addDataExtension("yaml", YAML.parse);

  // fixme(maximsmol): calendar events do not get loaded into RSS
  const getRssConfig = (collection, name) => ({
    type: "atom",
    outputPath: `/feed/${collection}.xml`,
    collection: {
      name: collection,
      limit: 20,
    },
    metadata: {
      language: "en",
      title: `${site.title} | ${name}`,
      subtitle: site.description,
      base: site.url,
      author: {
        name: "",
      },
    },
  });

  cfg.addPlugin(feedPlugin, getRssConfig("blog", "Blog"));
  cfg.addPlugin(feedPlugin, getRssConfig("events", "Events"));

  cfg.setLiquidOptions({
    jekyllInclude: true, // todo(maximsmol): rewrite to new syntax?
    timezoneOffset: timeZone,
  });

  // todo(maximsmol): switch to this?
  // cfg.addPlugin(IdAttributePlugin);
  const md = markdownIt({
    html: true,
    typographer: true,
  }).use(markdownItAnchor, {
    tabIndex: false,
    slugify: slugifyKramdown,
  });
  cfg.setLibrary("md", md);
  // todo(maximsmol): get rid of this somehow? e.g. via `renderTemplate`?
  cfg.addGlobalData("md", md);

  cfg.setFrontMatterParsingOptions({
    excerpt: true,
    excerpt_separator: "<!--excerpt-->",
  });

  // todo(maximsmol): move this into a javascript util file
  cfg.addFilter("all_time_zones", function (x, timezones) {
    const dt = parseLooseDate(x);
    if (!dt.isValid) throw new Error(`all_time_zones: invalid input: ${x}`);

    if (timezones == null) timezones = ["Europe/Berlin"];

    return (
      dt.setZone(timezones[0]).toFormat("dd LLLL yyyy – ") +
      timezones
        .map((tz) => {
          const cur = dt.setZone(tz);

          if (ampmZones.has(tz))
            return (
              cur.toFormat("h:mm") +
              cur.toFormat("a").toLowerCase() +
              cur.toFormat(" ZZZZ")
            );

          return cur
            .toFormat("HH:mm ZZZZ")
            .replace("GMT+1", "CET")
            .replace("GMT+2", "CEST");
        })
        .join(", ")
    );
  });
  cfg.addFilter("relative_day_of_month", function (x, timezones) {
    if (timezones == null) timezones = [timeZone];
    const dt = DateTime.fromJSDate(x);
    return dt.setZone(timezones[0]).toFormat("dd");
  });

  cfg.addLiquidTag("link", () => ({
    // todo(maximsmol): rewrite in sources and remove
    parse: function (tagToken) {
      this.path = tagToken.args;
    },
    render: async function (ctx) {
      const res = cfg
        .getFilter("inputPathToUrl")
        .call(ctx.environments, this.path);

      if (res == null) throw new Error(`{% link ${this.path} %} not found`);

      return res;
    },
  }));

  cfg.addDateParsing(function (x) {
    // todo(maximsmol): fix in sources
    if (x == null) return;

    if (x instanceof Date) return DateTime.fromJSDate(x);

    const res = DateTime.fromFormat(x, "yyyy-MM-dd HH:mm", { zone: timeZone });
    if (!res.isValid)
      throw new Error(
        `Invalid \`date\` value (${x}) is invalid for ${this.page.inputPath}: ${res.invalidReason}`,
      );

    return res;
  });

  // todo(maximsmol): do something about these?
  cfg.addFilter("where_future", function (xs, ts) {
    const tsTime = new Date(ts).getTime();
    return xs.filter((x) => new Date(x.date).getTime() >= tsTime);
  });
  cfg.addFilter("where_past", function (xs, ts) {
    const tsTime = new Date(ts).getTime();
    return xs.filter((x) => new Date(x.date).getTime() < tsTime);
  });
  cfg.addFilter("date_sort", function (xs) {
    return xs.toSorted(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  });
  cfg.addFilter("date_or_utc", function (x, fmt) {
    if (fmt !== "%Y-%m-%d %H:%M:%S %z")
      throw new Error("date_or_utc: unexpected format");

    if (typeof x === "string")
      return parseLooseDate(x).toFormat("yyyy-MM-dd HH:mm:ss ZZZ");

    return DateTime.fromJSDate(x)
      .setZone("UTC")
      .toFormat("yyyy-MM-dd HH:mm:ss 'UTC'");
  });

  cfg.addExtension(["11ty.jsx", "11ty.ts", "11ty.tsx"], {
    key: "11ty.js",
    compile() {
      return async function (data) {
        const res = await this.defaultRenderer(data);
        return toHtml(res, {
          allowDangerousHtml: true,
        });
      };
    },
  });
  cfg.addTemplateFormats(["11ty.jsx", "11ty.ts", "11ty.tsx"]);

  cfg.addExtension("mdx", {
    async compile(str, inputPath) {
      const { default: mdxContent } = await mdx.evaluate(str, {
        ...jsxRuntime,
        baseUrl: pathToFileURL(inputPath),
        development: process.env.CONTEXT === "development",
        elementAttributeNameCase: "html",
      });

      return async function (data) {
        const res = await mdxContent.call(this, data);
        rehypeSlug({
          slugify: slugifyKramdown,
        })(res);

        return toHtml(res, {
          allowDangerousHtml: true,
        });
      };
    },
  });
  cfg.addTemplateFormats("mdx");

  const fetchCalendar = async () => {
    // read calendarName and Nextcloud calendar keys from file. Load Nextcloud calendar events using ical library.
    const calendarKeysJson = readFileSync('./calendar_keys.json', 'utf8');
    const calendarKeys = JSON.parse(calendarKeysJson);
    for (const [calendarName, shareKey] of Object.entries(calendarKeys)) {
      const data = await ical.fromURL(
        `https://dev.techworkerscoalition.org/nextcloud/remote.php/dav/public-calendars/${shareKey}/?export`,
      );
      if (data == null)
        throw new Error(`failed to load calendar data for ${calendarName}`);

      const events = [];
      for (const [, entry] of Object.entries(data)) {
        if (entry == null) continue;
        if (entry.type !== "VEVENT") continue;

        // Expand any recurring events over the next 60 days.
        for (const event of ical.expandRecurringEvent(entry, {
          from: new Date(renderTs.toString()),
          to: new Date(
            renderTs.add(Temporal.Duration.from({ hours: 60 * 24 })).toString(),
          ),
        })) {
          const img =
            event.attach?.val != null &&
            event.attach?.params.FMTTYPE.startsWith("image/")
              ? new URL(event.attach.val, base)
              : undefined;

          const start = DateTime.fromJSDate(event.start, {
            zone: event.start.tz,
          });

          // todo(maximsmol): extract image from content
          const url = `/events/${event.event.uid}_${event.start.getTime()}/`;
          events.push({
            // todo(maximsmol): use a timezone-aware datetime?
            date: start.toJSDate(),
            url,
            data: {
              title: event.summary,
              // todo(maximsmol): use a timezone-aware datetime?
              date: start.toJSDate(),
              url,
              time_zones: event.start.tz != null ? [event.start.tz] : undefined,
              image: img?.href,
              locations:
                event.event.location != null
                  ? [event.event.location]
                  : undefined,
            },
            content:
              event.event.description != null
                ? md.render(event.event.description)
                : undefined,
          });
        }
      }
      console.log(`Fetched ${events.length} ical events from ${calendarName}`);

      cfg.addGlobalData(calendarName, events);
    }
  };

  const remoteDataSrcs = [
    {
      data: "berlin_press",
      url: "https://raw.githubusercontent.com/techworkersco/twc-site-berlin/develop/_data/press.yml",
    },
    {
      data: "berlin_events",
      url: "https://techworkersberlin.com/events.yml",
    },
  ];
  const deferred = [fetchCalendar()];
  for (const x of remoteDataSrcs)
    deferred.push(
      (async () => {
        const req = await fetch(x.url, {
          headers: {
            "User-Agent": "twc-website/1.0",
          },
        });

        let data;
        try {
          data = YAML.parse(await req.text());
        } catch (error) {
          console.error(`Failed to fetch remote data from ${x.url}`, error);
        }

        console.log(
          `Fetched ${data.length} ${x.data} items from from ${x.url}`,
        );

        cfg.addGlobalData(x.data, data);
      })(),
    );
  await Promise.all(deferred);

  cfg.addGlobalData(
    "jekyll.environment",
    process.env.CONTEXT === "production" ? "production" : "development",
  );
  cfg.addGlobalData("eleventyComputed.site", () => (data) => ({
    ...site,
    time: new Date(),
    data: {
      press: data.press,
      workplaces: data.workplaces,
      events: data.events,
      ...Object.fromEntries(remoteDataSrcs.map((x) => [x.data, data[x.data]])),
    },
  }));
};

// todo(maximsmol): fix canonicals
// todo(maximsmol): fix some quotation marks not getting smarty-panted
