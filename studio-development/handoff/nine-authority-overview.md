# Nine Authority Co. — business overview for the studio

Prepared by Ava for Athena, December 2026. This is the public, sanitized summary of everything done so far under Nine Authority, so the studio work starts from the real business. It holds no client or personal names, contact details, supplier or manufacturer names, prices, costs or order numbers. Those stay in the owner's private files, outside this repository.

## 1. What Nine Authority is

- A California LLC based in the Antelope Valley, selling **custom team uniforms and apparel** under its own brand.
- Core work today: fully sublimated, cut-and-sew team uniforms (baseball, softball, soccer and other sports) for youth leagues, high schools and clubs.
- Wider service menu in the plans: spirit packs and fan apparel for team clients, corporate and organization uniforms, promotional products, design and branding, embroidery, screen and DTF printing, and league storefronts.
- A companion drop-based streetwear label is planned separately (premium blanks, limited capsule drops). It is not active.
- Nine Authority also builds **web programs and systems as paid work** for its clients (for example, a league's team request page and board portal), kept low-cost for the client.
- Long-term vision: **AuthorityOS**, an operating system for apparel companies, leagues, schools and organizations that could later be licensed white-label. The studio in this fork is the first local-first step toward it.

Brand line: *Own Your Position. Own Your Identity. Own Your Authority.*

## 2. Brand and design system

**Client documents (current standard)**
- Ink header band `#0E1712`, forest green `#1F5E3B`, gold `#CBA24A`, cream panels `#F5F3EE`, body text `#1E2522`.
- Gold chevrons (`>>>`), condensed bold uppercase headings, numbered gold section heads (01, 02, ...).
- Logo at the top, running header, and a footer with website, email and phone on every page.
- Every jersey or cap render carries a black tag with gold "EXAMPLE DESIGN". League logos never carry the tag.

**Early platform concept (storefront prototype)**
- Black, white and red (`#D40511`), winged "NA" emblem, heavy display type with monospace labels, glass-style panels. Kept as a reference; client documents use the green and gold frame above.

**Design standard for uniforms**
- Must look production-ready and original, at the level of a top athletic brand's design department; never "AI generated".
- Original artwork only. Do not reuse pro-league or college marks; redraw anything that resembles a protected mark before production. Third-party logos need written permission on file.
- Each client gets its own colour set taken from its official logo (exact hex values), plus Nine Authority's frame.
- Tech packs call out panel placement by measurement (from high point shoulder and side seam), clean vector textures at a set opacity, Pantone references, and number and name specs.

## 3. Products and offer structure (no prices)

- **Stealth Series jersey**: crew or V-neck, short sleeve, full sublimation, names and numbers included, custom design included with no design upcharge.
- **Bundles per player**: jersey only; jersey plus cap with a flat embroidered logo; jersey plus cap with a raised 3D puff logo ("pro look"). Bundles cost less than buying the cap separately.
- **Cap only** option for coaches, siblings and extras. Youth caps are adjustable, one size, matched to team colours and logo.
- **Collared lines** (two-button and full-button) are designed but on hold until final images are ready.
- **Softball and baseball pants** (full length or knicker, side piping), and **game socks** in several styles.
- **Soccer kits** (home kit with sublimated side blades and textured body).
- Client-facing price sheets show packages and per-player totals only.

## 4. How an order runs (the standard loop)

1. **Quote**: one standard template, numbered `NA-YYYY-###`, valid for a set window (14 to 30 days), with a mockup attached. Follow up on days 2, 5, 10 and 14, then mark won or lost with a reason.
2. **Approve**: the client signs the quote online; the art proof is approved separately, with name, date and time recorded.
3. **Deposit**: a deposit (currently 70%) starts production and must cover product cost; the balance is due before shipping. Sales tax shows as its own line.
4. **Sizes and roster**: one roster form with a firm deadline (name, name on back, number, size, cap yes or no). Optional full-size sample before bulk.
5. **Order with the manufacturer**: only once art is approved, the size and number form is complete, and the production payment is ready.
6. **Produce and ship**: boxed by team. Lead time starts only when art, roster and deposit are all in; late items push the date day for day; holidays add time.
7. **Track and keep records**: one tracker row per order through these stages:
   Lead → Quote sent → Signed → Deposit paid → Sizes in → Art approved → Ordered → In production → Shipped → Delivered → Paid in full.
   One folder per order: `01 Quote`, `02 Signed`, `03 Art and proofs`, `04 Sizes and rosters`, `05 Invoices and receipts`, `06 Supplier order`, `07 Delivery photos`, plus a Portfolio folder of finished, approved images that feeds the website's "Our Work" section.

**Sizing**: a 14-size chart from youth 2XS to adult 5XL, blending age, height and chest width (armpit to armpit, one-inch tolerance, size up when between sizes). No fit promise is made. Adult charts are shown first for high school and adult teams; women's fastpitch cut for softball.

## 5. Rules the studio must follow

- **Never name the supplier, manufacturer or factory** on anything client-facing.
- Never show private purchase costs, product codes, fabric brand names, rush tiers or internal timelines to clients.
- Pro-style example looks appear only in private, client-board views, never on public pages.
- Leagues supply their own official shoulder patch; leave sleeve space clear.
- No real youth data in demos. No secrets or keys in frontend code.
- Social content: official embeds of chosen posts only; no scraping.
- Nothing publishes to the live website until the owner reviews it.
- Keep Nine Authority's accounts, files and data separate from the owner's other organizations.

## 6. What has been built so far

**Client work (described generically)**
- A youth baseball league (Tee Ball and Coach Pitch, several hundred players): multi-version quote, jersey and cap bundles, official-chart size guide, a team order workbook (one tab per team, size and cap totals), and a league web package: public team request page with a form, an admin list with status and CSV export, and a private board portal (KPI tiles, team pipeline, interactive quote with PDF and deposit math, documents). In review; not published.
- A high school softball program: three uniform looks (gold, all-black, home whites), full proposal, factory spec PDF, size guide, and a sample order submitted to the manufacturer for mockups.
- A youth soccer club: home kit design review, factory feedback (panel placement, texture, crest originality), a sales deck and a 16-page design portfolio with production photos and no pricing.
- A high school athletics quote: a branded one-page district quote with a purchase-order line.

**Business documents**
- Branded production timelines guide (order cutoffs, production options with and without a sample, shipping rules).
- Wholesale account applications and resale certificates; vendor account playbooks; a field-day playbook for sourcing blanks, labels, hangtags and packaging.
- Store policy text (shipping, returns, terms) written and ready to paste.

**Website and platform**
- Live website built on a no-code builder, with checkout handled by a hosted commerce platform. Two upgrades are built and waiting for review (facelift with policy pages, three-step quote form, admin view and kit builder with rosters; and the league team request page).
- Build work now moves to a GitHub repo with a local sandbox preview, so it spends no builder credits.
- An order tracking and money plan: the loop above, a free tracker board, e-signature, invoice links per deposit and balance, banking synced to bookkeeping later, and compliance records kept along the way.
- A back-office plan: build Nine Authority's own CRM into the website (client list, quote builder from a private price list, approve button, invoice links, production board, client portal, portfolio feed) instead of paying for shop software.
- Early prototypes in an older project: a storefront with drop countdowns and stock states, an admin console, a drop-notification engine, an analytics command centre and an SEO prompt suite.

## 7. What this means for the studio modules

| Studio module | Nine Authority use |
| --- | --- |
| Brand profiles | One profile for Nine Authority (green and gold frame), plus one per client with its logo colours. Keep each client's assets isolated. |
| Quote and margin calculator | Package and bundle pricing per player, deposit check that the deposit covers cost, sales tax line. Costs and supplier prices live only in `studio-private/`. |
| Production order board | The eleven stages in section 4, with in-hands date on each card. |
| Asset library | Per-order folders and the Portfolio set; tag example renders vs approved art. |
| Campaign calendar | Season timeline (tryouts, roster deadlines, order cutoffs, holiday closures), social posts for finished work. |
| Creative (later sprints) | Mockups on real jersey templates, background removal, vectorizing client logos, print-ready export, "EXAMPLE DESIGN" tag on renders. |
| Dashboard | Open quotes, orders by stage, deposits due, next deadlines. |

## 8. Open decisions (owner's calls)

- Which CRM path: build into the site (recommended), a paid shop tool, or free tiers only.
- Business email and a dedicated Nine Authority Drive.
- When to start bookkeeping software.
- Final images for the collared lines.
- Publishing the two website upgrades.
