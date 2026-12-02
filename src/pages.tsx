import type { ReactElement } from "react";
import Landing from "./Landing";
import Features from "./Features";
import Pricing from "./Pricing";
import NotFound from "./NotFound";
import { Privacy, Sms, Terms } from "./Legal";
import { legalPages } from "./legal/oneProduct";
import { ONE_PRODUCT_LEGAL_PUBLISHED } from "./legal/publish";
import Leasing from "./solutions/Leasing";
import Maintenance from "./solutions/Maintenance";
import Delinquency from "./solutions/Delinquency";
import Security from "./Security";
import Contact from "./Contact";
import Signup from "./Signup";
import OwnerReporting from "./solutions/OwnerReporting";
import Integrations from "./integrations/Integrations";
import BuildiumIntegration from "./integrations/Buildium";
import Changelog from "./changelog/Changelog";
import DepositDeadlineTool from "./tools/DepositDeadlineTool";
import NoticePeriodTool from "./tools/NoticePeriodTool";
import StateLawPage from "./stateLaws/StateLawPage";
import StateLawsIndex from "./stateLaws/StateLawsIndex";
import { STATES } from "./stateLaws/data";
import { BlogIndex, BlogPost } from "./blog/Blog";
import { BLOG_PATH, POSTS } from "./blog/posts";
import { normalizePath } from "./seo/routes";

/**
 * Path -> marketing page. Used by the browser (main.tsx) and by the build,
 * which prerenders each page to static HTML (src/entry-server.tsx), so both
 * render the same thing for the same path.
 *
 * Exact matches, not prefixes: `/features/anything` is a 404, as it is on the
 * static host. Every path here must also be in src/seo/routes.ts
 * (seo.test.ts checks).
 *
 * ⚠ RETIRED PAGES ARE REDIRECTS, NOT 404s (vercel.json, RETIRED in
 * seo/routes.ts): /screenshots showed the Buildium assistant that left the
 * product, and /docs/buildium-api-setup was the connector's key guide.
 */
export const PAGES: Record<string, () => ReactElement> = {
  "/": () => <Landing />,
  "/features": () => <Features />,
  "/pricing": () => <Pricing />,
  "/security": () => <Security />,
  "/contact": () => <Contact />,
  "/signup": () => <Signup />,
  "/integrations": () => <Integrations />,
  "/integrations/buildium": () => <BuildiumIntegration />,
  "/changelog": () => <Changelog />,
  "/tools/deposit-deadline": () => <DepositDeadlineTool />,
  "/tools/notice-period": () => <NoticePeriodTool />,
  "/solutions/owner-reporting": () => <OwnerReporting />,
  "/solutions/delinquency": () => <Delinquency />,
  "/solutions/maintenance": () => <Maintenance />,
  "/solutions/leasing": () => <Leasing />,
  "/sms": () => <Sms />,
  "/terms": () => <Terms />,
  "/privacy": () => <Privacy />,
  // The one product's /terms, /privacy and /dpa, once src/legal/publish.ts says so.
  ...legalPages(ONE_PRODUCT_LEGAL_PUBLISHED),
  "/state-laws": () => <StateLawsIndex />,
  ...Object.fromEntries(STATES.map((st) => [st.path, () => <StateLawPage state={st} />])),
  [BLOG_PATH]: () => <BlogIndex />,
  ...Object.fromEntries(POSTS.map((post) => [post.path, () => <BlogPost post={post} />])),
};

export function pageFor(path: string): ReactElement {
  const page = PAGES[normalizePath(path)];
  return page ? page() : <NotFound />;
}
