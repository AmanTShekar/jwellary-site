import { defineType, defineField } from "sanity";

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "hero",
      title: "Hero Section",
      type: "object",
      fields: [
        { name: "heading", title: "Heading", type: "string" },
        { name: "subheading", title: "Subheading", type: "text" },
        { name: "image", title: "Image", type: "image" },
        { name: "ctaText", title: "CTA Button Text", type: "string" },
        { name: "ctaLink", title: "CTA Button Link", type: "string" },
      ],
    }),
    defineField({
      name: "sections",
      title: "Content Sections",
      type: "array",
      of: [
        {
          type: "object",
          name: "textSection",
          title: "Text Section",
          fields: [
            { name: "heading", title: "Heading", type: "string" },
            { name: "content", title: "Content", type: "array", of: [{ type: "block" }] },
          ],
        },
        {
          type: "object",
          name: "imageSection",
          title: "Image Section",
          fields: [
            { name: "image", title: "Image", type: "image" },
            { name: "caption", title: "Caption", type: "string" },
            { name: "fullWidth", title: "Full Width", type: "boolean" },
          ],
        },
        {
          type: "object",
          name: "featureGrid",
          title: "Feature Grid",
          fields: [
            { name: "heading", title: "Heading", type: "string" },
            {
              name: "features",
              title: "Features",
              type: "array",
              of: [
                {
                  type: "object",
                  fields: [
                    { name: "icon", title: "Icon", type: "string" },
                    { name: "title", title: "Title", type: "string" },
                    { name: "description", title: "Description", type: "text" },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "object",
      fields: [
        { name: "metaTitle", title: "Meta Title", type: "string" },
        { name: "metaDescription", title: "Meta Description", type: "text" },
        { name: "ogImage", title: "OG Image", type: "image" },
      ],
    }),
    defineField({
      name: "published",
      title: "Published",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "title", slug: "slug.current" },
    prepare: ({ title, slug }) => ({ title, subtitle: slug ? `/${slug}` : "no slug" }),
  },
});
