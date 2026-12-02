import { richTextToPlainText } from './content';
import type {
  BlogPost,
  ContentFormat,
  Education,
  HkiEntry,
  Locale,
  Profile,
  Project,
  WorkExperience,
} from '../types';

export type TranslationState = {
  source: Locale | null;
  missing: Locale | null;
  empty: boolean;
  missingFields: string[];
};

type FieldValue = string | string[] | null | undefined;
type LocalizedField = { name: string; id: FieldValue; en: FieldValue };
type BodyField = {
  id: string | null | undefined;
  idFormat: ContentFormat;
  en: string | null | undefined;
  enFormat: ContentFormat;
  name: string;
};

function hasValue<T extends FieldValue>(value: T): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

function hasContent(value: string | null | undefined, format: ContentFormat): boolean {
  if (richTextToPlainText(value, format).length > 0) return true;
  return /<(?:img|figure|iframe|video)\b|!\[/i.test(value ?? '');
}

function missingFields(fields: LocalizedField[], source: Locale | null): string[] {
  if (!source) return [];
  return fields
    .filter((field) => source === 'en'
      ? !hasValue(field.en) && hasValue(field.id)
      : !hasValue(field.id) && hasValue(field.en))
    .map((field) => field.name);
}

function resolve(locale: Locale, enAllowed: boolean, body: BodyField, fields: LocalizedField[]): TranslationState {
  const idReady = hasContent(body.id, body.idFormat);
  const enReady = enAllowed && hasContent(body.en, body.enFormat);

  if (!idReady && !enReady) return { source: null, missing: null, empty: true, missingFields: [] };

  const source: Locale = locale === 'en'
    ? (enReady ? 'en' : 'id')
    : (idReady ? 'id' : 'en');
  const missing: Locale | null = locale === 'en' && !enReady
    ? 'en'
    : locale === 'id' && !idReady
      ? 'id'
      : null;

  return { source, missing, empty: false, missingFields: missingFields(fields, source) };
}

function pickField<T extends FieldValue>(locale: Locale, enAllowed: boolean, id: T, en: T | null | undefined): T {
  if (enAllowed && locale === 'en' && hasValue(en)) return en as T;
  if (hasValue(id)) return id;
  if (enAllowed && hasValue(en)) return en as T;
  return id;
}

function pickBody(locale: Locale, enAllowed: boolean, body: BodyField): { body: string | null | undefined; format: ContentFormat } {
  if (enAllowed && locale === 'en' && hasContent(body.en, body.enFormat)) {
    return { body: body.en, format: body.enFormat };
  }
  if (hasContent(body.id, body.idFormat)) {
    return { body: body.id, format: body.idFormat };
  }
  if (enAllowed && hasContent(body.en, body.enFormat)) {
    return { body: body.en, format: body.enFormat };
  }
  return { body: body.id, format: body.idFormat };
}

export function pickLocalizedField<T extends FieldValue>(locale: Locale, id: T, en: T | null | undefined): T {
  return pickField(locale, true, id, en);
}

function blogBody(post: BlogPost): BodyField {
  return {
    id: post.content, idFormat: post.content_format,
    en: post.content_en, enFormat: post.content_en_format, name: 'content',
  };
}

function blogFields(post: BlogPost): LocalizedField[] {
  return [
    { name: 'title', id: post.title, en: post.title_en },
    { name: 'slug', id: post.slug, en: post.slug_en },
    { name: 'excerpt', id: post.excerpt, en: post.excerpt_en },
    { name: 'tags', id: post.tags, en: post.tags_en },
    blogBody(post),
  ];
}

export function blogTranslationState(post: BlogPost, locale: Locale): TranslationState {
  return resolve(locale, post.translation_status === 'published', blogBody(post), blogFields(post));
}

export function localizeBlog(post: BlogPost, locale: Locale): BlogPost {
  const enAllowed = post.translation_status === 'published';
  const body = pickBody(locale, enAllowed, blogBody(post));
  return {
    ...post,
    title: pickField(locale, enAllowed, post.title, post.title_en),
    slug: pickField(locale, enAllowed, post.slug, post.slug_en),
    content: body.body ?? post.content,
    content_format: body.format,
    excerpt: pickField(locale, enAllowed, post.excerpt, post.excerpt_en),
    tags: pickField(locale, enAllowed, post.tags, post.tags_en),
  };
}

function projectBody(project: Project): BodyField {
  return {
    id: project.description, idFormat: project.description_format,
    en: project.description_en, enFormat: project.description_en_format, name: 'description',
  };
}

function projectFields(project: Project): LocalizedField[] {
  return [
    { name: 'title', id: project.title, en: project.title_en },
    { name: 'tags', id: project.tags, en: project.tags_en },
    projectBody(project),
  ];
}

export function projectTranslationState(project: Project, locale: Locale): TranslationState {
  return resolve(locale, project.translation_status === 'published', projectBody(project), projectFields(project));
}

export function localizeProject(project: Project, locale: Locale): Project {
  const enAllowed = project.translation_status === 'published';
  const body = pickBody(locale, enAllowed, projectBody(project));
  return {
    ...project,
    title: pickField(locale, enAllowed, project.title, project.title_en),
    description: body.body ?? project.description,
    description_format: body.format,
    tags: pickField(locale, enAllowed, project.tags, project.tags_en),
  };
}

function workBody(item: WorkExperience): BodyField {
  return {
    id: item.description, idFormat: item.description_format,
    en: item.description_en, enFormat: item.description_en_format, name: 'description',
  };
}

function workFields(item: WorkExperience): LocalizedField[] {
  return [
    { name: 'title', id: item.title, en: item.title_en },
    { name: 'company', id: item.company, en: item.company_en },
    workBody(item),
  ];
}

export function workTranslationState(item: WorkExperience, locale: Locale): TranslationState {
  return resolve(locale, true, workBody(item), workFields(item));
}

export function localizeWork(item: WorkExperience, locale: Locale): WorkExperience {
  const body = pickBody(locale, true, workBody(item));
  return {
    ...item,
    title: pickField(locale, true, item.title, item.title_en),
    company: pickField(locale, true, item.company, item.company_en),
    description: body.body ?? item.description,
    description_format: body.format,
  };
}

function educationBody(item: Education): BodyField {
  return {
    id: item.description, idFormat: item.description_format,
    en: item.description_en, enFormat: item.description_en_format, name: 'description',
  };
}

function educationFields(item: Education): LocalizedField[] {
  return [
    { name: 'title', id: item.title, en: item.title_en },
    { name: 'institution', id: item.institution, en: item.institution_en },
    educationBody(item),
  ];
}

export function educationTranslationState(item: Education, locale: Locale): TranslationState {
  return resolve(locale, true, educationBody(item), educationFields(item));
}

export function localizeEducation(item: Education, locale: Locale): Education {
  const body = pickBody(locale, true, educationBody(item));
  return {
    ...item,
    title: pickField(locale, true, item.title, item.title_en),
    institution: pickField(locale, true, item.institution, item.institution_en),
    description: body.body ?? item.description,
    description_format: body.format,
  };
}

function hkiBody(item: HkiEntry): BodyField {
  return {
    id: item.description, idFormat: item.description_format,
    en: item.description_en, enFormat: item.description_en_format, name: 'description',
  };
}

function hkiFields(item: HkiEntry): LocalizedField[] {
  return [
    { name: 'title', id: item.title, en: item.title_en },
    { name: 'status', id: item.status, en: item.status_en },
    { name: 'holder', id: item.holder, en: item.holder_en },
    hkiBody(item),
  ];
}

export function hkiTranslationState(item: HkiEntry, locale: Locale): TranslationState {
  return resolve(locale, item.translation_status === 'published', hkiBody(item), hkiFields(item));
}

export function localizeHki(item: HkiEntry, locale: Locale): HkiEntry {
  const enAllowed = item.translation_status === 'published';
  const body = pickBody(locale, enAllowed, hkiBody(item));
  return {
    ...item,
    title: pickField(locale, enAllowed, item.title, item.title_en),
    description: body.body ?? item.description,
    description_format: body.format,
    status: pickField(locale, enAllowed, item.status, item.status_en),
    holder: pickField(locale, enAllowed, item.holder, item.holder_en),
  };
}

function profileBody(profile: Profile): BodyField {
  return {
    id: profile.bio, idFormat: profile.bio_format,
    en: profile.bio_en, enFormat: profile.bio_en_format, name: 'bio',
  };
}

function profileFields(profile: Profile): LocalizedField[] {
  return [
    { name: 'tagline', id: profile.tagline, en: profile.tagline_en },
    profileBody(profile),
  ];
}

export function profileTranslationState(profile: Profile, locale: Locale): TranslationState {
  return resolve(locale, true, profileBody(profile), profileFields(profile));
}

export function localizeProfile(profile: Profile, locale: Locale): Profile {
  const body = pickBody(locale, true, profileBody(profile));
  return {
    ...profile,
    tagline: pickField(locale, true, profile.tagline, profile.tagline_en),
    bio: body.body ?? profile.bio,
    bio_format: body.format,
  };
}
