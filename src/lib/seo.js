import { BASE_URL, SEO_URL } from "@/config/config.mjs";
import { headers } from "next/headers";

const SEO_BASE = (SEO_URL || "").replace(/\/$/, "");

function resolvePathname(slug) {
  if (slug !== undefined && slug !== null && slug !== "") {
    return slug.startsWith("/") ? slug : `/${slug}`;
  }
  return "/";
}

function normalizeCanonical(canonical, pathname, currentUrl) {
  const path = pathname?.startsWith("/") ? pathname : `/${pathname || ""}`;
  if (!canonical) {
    return currentUrl || (path === "/" ? `${SEO_BASE}/` : `${SEO_BASE}${path}`);
  }
  if (/^https?:\/\//i.test(canonical)) return canonical;
  const canonicalPath = canonical.startsWith("/") ? canonical : `/${canonical}`;
  return `${SEO_BASE}${canonicalPath}`;
}

function firstHeaderValue(value) {
  return value?.split(",")[0]?.trim();
}

async function getRequestContext() {
  const headerStore = await headers();
  const pathname = headerStore.get("x-pathname");
  const host =
    firstHeaderValue(headerStore.get("x-forwarded-host")) ||
    headerStore.get("host");
  const protocol =
    firstHeaderValue(headerStore.get("x-forwarded-proto")) ||
    (process.env.NODE_ENV === "development" ? "http" : "https");
  const currentUrl = host
    ? `${protocol}://${host}${pathname || "/"}`
    : null;

  return { pathname, currentUrl };
}

export async function getPageSEO(slug) {
  const requestContext = await getRequestContext();
  const pathname = resolvePathname(slug ?? requestContext.pathname);

  try {
    const apiSlug = pathname === "/" ? "home" : pathname.replace(/^\//, "");

    const res = await fetch(`${BASE_URL}seo/${apiSlug}`, {
      next: { revalidate: 120 }, // was: cache: "no-store"
    });

    if (!res.ok) throw new Error("SEO data not found");
    const data = await res.json();

    return {
      title: data.data.title,
      description: data.data.description,
      keywords: data.data.keywords.length > 0 ? data.data.keywords : "JSS University",
      robots: {
        index: data.data.robots?.index ?? true,
        follow: data.data.robots?.follow ?? true,
        googleBot: {
          index: data.data.robots?.index ?? true,
          follow: data.data.robots?.follow ?? true,
        },
      },
      alternates: {
        canonical: normalizeCanonical(
          data.data.alternates?.canonical,
          pathname,
          requestContext.currentUrl
        ),
      },
      openGraph: {
        title: data.data.openGraph?.title || data.data.title,
        description: data.data.openGraph?.description || data.data.description,
        images: data.data.openGraph?.images || [],
      },
      schema: data.data.schema,
    };
  } catch (error) {
    return {
      title: "JSS University",
      description: "JSS University",
      keywords: "JSS University",
      alternates: {
        canonical: normalizeCanonical(
          null,
          pathname,
          requestContext.currentUrl
        ),
      },
      robots: { index: true, follow: true },
    };
  }
}