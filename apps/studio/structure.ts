import type { StructureBuilder, StructureResolver } from "sanity/structure";

const postDefaultOrdering = [{ field: "publishedAt", direction: "desc" as const }];

function postList(S: StructureBuilder, title: string, filter: string) {
  return S.documentList()
    .title(title)
    .schemaType("post")
    .filter(filter)
    .defaultOrdering(postDefaultOrdering);
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title("内容管理")
    .items([
      S.listItem()
        .title("站点设置")
        .schemaType("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      S.listItem()
        .title("文章工作台")
        .schemaType("post")
        .child(
          S.list()
            .title("文章工作台")
            .items([
              S.documentTypeListItem("post").title("全部文章"),
              S.divider(),
              S.listItem()
                .title("草稿")
                .schemaType("post")
                .child(postList(S, "草稿", `_type == "post" && _id in path("drafts.**")`)),
              S.listItem()
                .title("待校对")
                .schemaType("post")
                .child(postList(S, "待校对", `_type == "post" && editorialStatus == "review"`)),
              S.listItem()
                .title("可发布")
                .schemaType("post")
                .child(postList(S, "可发布", `_type == "post" && editorialStatus == "ready"`)),
              S.listItem()
                .title("已排期")
                .schemaType("post")
                .child(
                  postList(
                    S,
                    "已排期",
                    `_type == "post" && defined(publishedAt) && publishedAt > now()`
                  ).defaultOrdering([{ field: "publishedAt", direction: "asc" }])
                ),
              S.listItem()
                .title("已发布")
                .schemaType("post")
                .child(
                  postList(
                    S,
                    "已发布",
                    `_type == "post" && !(_id in path("drafts.**")) && defined(publishedAt) && publishedAt <= now()`
                  )
                ),
              S.divider(),
              S.listItem()
                .title("精选文章")
                .schemaType("post")
                .child(postList(S, "精选文章", `_type == "post" && featured == true`)),
              S.listItem()
                .title("发布信息待补")
                .schemaType("post")
                .child(
                  postList(
                    S,
                    "发布信息待补",
                    `_type == "post" && (!defined(slug.current) || !defined(excerpt) || !defined(body[0]) || !defined(categories[0]))`
                  )
                ),
              S.listItem()
                .title("SEO 待补")
                .schemaType("post")
                .child(
                  postList(
                    S,
                    "SEO 待补",
                    `_type == "post" && (!defined(seoTitle) || !defined(seoDescription) || !defined(coverImage.asset))`
                  )
                )
            ])
        ),
      S.documentTypeListItem("category").title("分类"),
      S.documentTypeListItem("tag").title("标签"),
      S.documentTypeListItem("author").title("作者")
    ]);
