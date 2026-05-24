import { authorType } from "./author";
import { categoryType } from "./category";
import { postType } from "./post";
import { siteSettingsType } from "./siteSettings";
import { tagType } from "./tag";

export const schemaTypes = [postType, categoryType, tagType, authorType, siteSettingsType];
