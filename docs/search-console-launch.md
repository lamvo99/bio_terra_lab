# Search Console launch checklist

Date: 7 December 2026
Owner: site owner (requires Search Console, Bing Webmaster Tools and Vercel access)

The code changes are deployed. The remaining work in this checklist is account access and outreach, not repository work. Nothing here needs an API token committed to the repo.

## 1. Verify the properties

Add both hosts in [Google Search Console](https://search.google.com/search-console):

- Domain property: `bioterralab.space` (DNS verification, covers both apex and `www`).
- URL-prefix property: `https://www.bioterralab.space` (HTML tag or DNS).

The canonical host is `https://www.bioterralab.space`. If the apex `bioterralab.space` is also served, keep the redirect to the `www` host and verify the domain property so both are covered.

## 2. Set the optional environment variables in Vercel

Project → Settings → Environment Variables → Production:

| Variable | Source | Notes |
|---|---|---|
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console → HTML tag | Paste only the `content` value, not the whole tag |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Bing Webmaster Tools → HTML meta tag | Paste only the `content` value |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Plausible → site settings | Example: `bioterralab.space` |
| `NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL` | Plausible script URL | Optional; defaults to the standard script |

Redeploy after setting them. The verification tags and analytics script are rendered only when the values are present, so there are no fake tokens and no failed requests while the values are empty.

## 3. Submit the sitemap and feed

- Sitemap: `https://www.bioterralab.space/sitemap.xml`
- RSS: `https://www.bioterralab.space/feed.xml`

Submit the sitemap in Search Console → Sitemaps and in Bing Webmaster Tools. The feed is for discovery and syndication; it is not a substitute for the sitemap.

## 4. Request indexing for the pages that matter first

Use URL Inspection → Request indexing, one URL at a time. Do not paste the whole sitemap into the box. Prioritise the pillar pages and the pages expanded in this pass:

### Closed terrarium cluster

1. `https://www.bioterralab.space/blog/beginner-closed-terrarium`
2. `https://www.bioterralab.space/guides/build-closed-terrarium`
3. `https://www.bioterralab.space/blog/how-often-to-water-a-terrarium`
4. `https://www.bioterralab.space/blog/preventing-mold`
5. `https://www.bioterralab.space/guides/humidity-without-mould`
6. `https://www.bioterralab.space/guides/drainage-layer`
7. `https://www.bioterralab.space/blog/drainage-and-substrate`
8. `https://www.bioterralab.space/guides/choose-plants`
9. `https://www.bioterralab.space/guides/planting-terrarium`
10. `https://www.bioterralab.space/guides/maintain-terrarium`

### Moss and fern cluster

11. `https://www.bioterralab.space/guides/moss-carpet`
12. `https://www.bioterralab.space/blog/moss-growth-and-care`
13. `https://www.bioterralab.space/blog/ferns-for-humid-spaces`
14. `https://www.bioterralab.space/guides/mount-epiphytes`

### Paludarium and open-display cluster

15. `https://www.bioterralab.space/blog/open-vs-closed`
16. `https://www.bioterralab.space/blog/plan-naturalistic-paludarium`
17. `https://www.bioterralab.space/guides/paludarium-land-area`
18. `https://www.bioterralab.space/guides/choose-container`

### Tools and retention

19. `https://www.bioterralab.space/tools/symptom-checker`
20. `https://www.bioterralab.space/tools/maintenance-planner`

Expect a delay. “Crawled – currently not indexed” can persist for weeks on a young domain. The fix is not repeated resubmission; it is more useful detail pages, internal links and time.

## 5. Monthly review

Once a month, export Performance and Pages from Search Console and record:

- impressions and clicks for non-brand queries
- number of indexed article and guide detail pages
- queries where the site appears on page 2–3
- pages with high impressions but low CTR
- “crawled – currently not indexed” count

Use the query list to decide the next article, not a keyword tool alone. A page that already earns impressions is cheaper to improve than a new page starting from zero.

## 6. Off-page work

These are owner tasks, not code tasks:

- Add the site to relevant directories and communities only where self-promotion is allowed.
- Answer real terrarium questions on Reddit, forums and gardening groups without dropping links unless asked.
- Pitch one original asset per quarter: the volume chart, the plant compatibility matrix or the substrate calculator results.
- Ask two or three established growers for feedback and, if they find the data useful, a mention.
- Do not buy links or publish spun guest posts.

## 7. What is still missing in the content

- Several content records still have no verified photograph. Diagrams are used where a diagram is honest; they are not a substitute for species photography.
- The 16 previously thin pages are now expanded, but they need real photographs, captions and quarterly review to stay competitive.
- The site has no comments or community yet. Author identity and editorial policy are present; third-party reviews and mentions are not.
- Backlinks and brand searches are the largest remaining gap and cannot be created by a deploy.
