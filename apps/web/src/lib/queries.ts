export const postFields = `
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  updatedAt,
  featured,
  readingMinutes,
  coverImage {
    asset,
    alt,
    caption
  },
  "categories": categories[]->{
    title,
    "slug": slug.current,
    description,
    color
  },
  "tags": tags[]->{
    title,
    "slug": slug.current,
    description
  },
  author->{
    name,
    role,
    bio,
    avatar {
      asset,
      alt
    }
  },
  seoTitle,
  seoDescription,
  body
`;

export const postsQuery = `*[_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()] | order(publishedAt desc) { ${postFields} }`;

export const postBySlugQuery = `*[_type == "post" && slug.current == $slug && defined(publishedAt) && publishedAt <= now()][0] { ${postFields} }`;

export const categoriesQuery = `*[_type == "category" && defined(slug.current)] | order(title asc) {
  title,
  "slug": slug.current,
  description,
  color
}`;

export const tagsQuery = `*[_type == "tag" && defined(slug.current)] | order(title asc) {
  title,
  "slug": slug.current,
  description
}`;

export const siteSettingsQuery = `*[_type == "siteSettings"][0] {
  title,
  description,
  intro,
  siteUrl,
  authorName,
  defaultSeoImage {
    asset,
    alt
  },
  socialLinks[] {
    label,
    href
  }
}`;
