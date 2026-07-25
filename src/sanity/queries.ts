import groq from "groq";
import type { SanityImageSource } from "@sanity/image-url";

export interface SanityPage {
  _id: string;
  title: string;
  slug: string;
  hero?: {
    heading?: string;
    subheading?: string;
    image?: SanityImageSource;
    ctaText?: string;
    ctaLink?: string;
  };
  sections?: Record<string, unknown>[];
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    ogImage?: SanityImageSource;
  };
}

export interface SanityCollection {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: SanityImageSource;
  order?: number;
}

export interface SanityProduct {
  _id: string;
  name: string;
  slug: string;
  description?: unknown[];
  price: number;
  images?: SanityImageSource[];
  collection?: { _ref: string; name?: string; slug?: string };
  material?: string;
  weight?: string;
  features?: string[];
  featured?: boolean;
}

export const pageBySlugQuery = groq`*[_type == "page" && slug.current == $slug && published == true][0]{
  _id, title,
  "slug": slug.current,
  hero, sections, seo
}`;

export const allPagesQuery = groq`*[_type == "page" && published == true]{
  _id, title,
  "slug": slug.current,
  hero { heading, subheading },
  seo { metaTitle, metaDescription }
}`;

export const collectionsQuery = groq`*[_type == "collection"] | order(order asc){
  _id, name,
  "slug": slug.current,
  description, image, order
}`;

export const collectionBySlugQuery = groq`*[_type == "collection" && slug.current == $slug][0]{
  _id, name,
  "slug": slug.current,
  description, image
}`;

export const productsQuery = groq`*[_type == "product"]{
  _id, name,
  "slug": slug.current,
  price, images, material, weight, features, featured,
  "collection": collection->{ name, "slug": slug.current }
}`;

export const productsByCollectionQuery = groq`*[_type == "product" && collection->slug.current == $slug]{
  _id, name,
  "slug": slug.current,
  price, images, material, weight, features, featured,
  "collection": collection->{ name, "slug": slug.current }
}`;

export const productBySlugQuery = groq`*[_type == "product" && slug.current == $slug][0]{
  _id, name,
  "slug": slug.current,
  description, price, images, material, weight, features, featured,
  "collection": collection->{ name, "slug": slug.current },
  seo
}`;

export const featuredProductsQuery = groq`*[_type == "product" && featured == true]{
  _id, name,
  "slug": slug.current,
  price, images, material, featured,
  "collection": collection->{ name, "slug": slug.current }
}`;
