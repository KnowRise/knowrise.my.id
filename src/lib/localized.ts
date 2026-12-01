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
};

type ContentFields = {
  title: string | null | undefined;
  body: string | null | undefined;
  format: ContentFormat;
};

function hasText(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}

function hasValue<T>(value: T | null | undefined): value is T {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

function hasContent(value: string | null | undefined, format: ContentFormat): boolean {
  return richTextToPlainText(value, format).length > 0;
}

function resolve(locale: Locale, status: string, id: ContentFields, en: ContentFields): TranslationState {
  const idReady = hasText(id.title) && hasContent(id.body, id.format);
  const enReady = status === 'published' && hasText(en.title) && hasContent(en.body, en.format);

  if (!idReady && !enReady) return { source: null, missing: null, empty: true };
  if (locale === 'en') {
    return enReady
      ? { source: 'en', missing: null, empty: false }
      : { source: 'id', missing: 'en', empty: false };
  }
  return idReady
    ? { source: 'id', missing: null, empty: false }
    : { source: 'en', missing: 'id', empty: false };
}

function pick<T>(source: Locale | null, id: T, en: T | null | undefined): T {
  return source === 'en' && hasValue(en) ? en : id;
}

function pickFormat(source: Locale | null, idFormat: ContentFormat, enFormat: ContentFormat, enBody: string | null | undefined): ContentFormat {
  return source === 'en' && hasValue(enBody) ? enFormat : idFormat;
}

function available(state: TranslationState): boolean {
  return !state.empty && state.missing === null;
}

export function blogTranslationState(post: BlogPost, locale: Locale): TranslationState {
  return resolve(
    locale,
    post.translation_status,
    { title: post.title, body: post.content, format: post.content_format },
    { title: post.title_en, body: post.content_en, format: post.content_en_format },
  );
}

export function localizeBlog(post: BlogPost, locale: Locale): BlogPost {
  const state = blogTranslationState(post, locale);
  return {
    ...post,
    title: pick(state.source, post.title, post.title_en),
    slug: pick(state.source, post.slug, post.slug_en),
    content: pick(state.source, post.content, post.content_en),
    content_format: pickFormat(state.source, post.content_format, post.content_en_format, post.content_en),
    excerpt: pick(state.source, post.excerpt, post.excerpt_en),
    tags: pick(state.source, post.tags, post.tags_en),
  };
}

export function blogTranslationAvailable(post: BlogPost, locale: Locale): boolean {
  return available(blogTranslationState(post, locale));
}

export function projectTranslationState(project: Project, locale: Locale): TranslationState {
  return resolve(
    locale,
    project.translation_status,
    { title: project.title, body: project.description, format: project.description_format },
    { title: project.title_en, body: project.description_en, format: project.description_en_format },
  );
}

export function localizeProject(project: Project, locale: Locale): Project {
  const state = projectTranslationState(project, locale);
  return {
    ...project,
    title: pick(state.source, project.title, project.title_en),
    description: pick(state.source, project.description, project.description_en),
    description_format: pickFormat(state.source, project.description_format, project.description_en_format, project.description_en),
    tags: pick(state.source, project.tags, project.tags_en),
  };
}

export function projectTranslationAvailable(project: Project, locale: Locale): boolean {
  return available(projectTranslationState(project, locale));
}

export function workTranslationState(item: WorkExperience, locale: Locale): TranslationState {
  return resolve(
    locale,
    item.translation_status,
    { title: item.title, body: item.description, format: item.description_format },
    { title: item.title_en, body: item.description_en, format: item.description_en_format },
  );
}

export function localizeWork(item: WorkExperience, locale: Locale): WorkExperience {
  const state = workTranslationState(item, locale);
  return {
    ...item,
    title: pick(state.source, item.title, item.title_en),
    company: pick(state.source, item.company, item.company_en),
    description: pick(state.source, item.description, item.description_en),
    description_format: pickFormat(state.source, item.description_format, item.description_en_format, item.description_en),
  };
}

export function workTranslationAvailable(item: WorkExperience, locale: Locale): boolean {
  return available(workTranslationState(item, locale));
}

export function educationTranslationState(item: Education, locale: Locale): TranslationState {
  return resolve(
    locale,
    item.translation_status,
    { title: item.title, body: item.description, format: item.description_format },
    { title: item.title_en, body: item.description_en, format: item.description_en_format },
  );
}

export function localizeEducation(item: Education, locale: Locale): Education {
  const state = educationTranslationState(item, locale);
  return {
    ...item,
    title: pick(state.source, item.title, item.title_en),
    institution: pick(state.source, item.institution, item.institution_en),
    description: pick(state.source, item.description, item.description_en),
    description_format: pickFormat(state.source, item.description_format, item.description_en_format, item.description_en),
  };
}

export function educationTranslationAvailable(item: Education, locale: Locale): boolean {
  return available(educationTranslationState(item, locale));
}

export function hkiTranslationState(item: HkiEntry, locale: Locale): TranslationState {
  return resolve(
    locale,
    item.translation_status,
    { title: item.title, body: item.description, format: item.description_format },
    { title: item.title_en, body: item.description_en, format: item.description_en_format },
  );
}

export function localizeHki(item: HkiEntry, locale: Locale): HkiEntry {
  const state = hkiTranslationState(item, locale);
  return {
    ...item,
    title: pick(state.source, item.title, item.title_en),
    description: pick(state.source, item.description, item.description_en),
    description_format: pickFormat(state.source, item.description_format, item.description_en_format, item.description_en),
    status: pick(state.source, item.status, item.status_en),
    holder: pick(state.source, item.holder, item.holder_en),
  };
}

export function hkiTranslationAvailable(item: HkiEntry, locale: Locale): boolean {
  return available(hkiTranslationState(item, locale));
}

export function profileTranslationState(profile: Profile, locale: Locale): TranslationState {
  return resolve(
    locale,
    profile.translation_status,
    { title: profile.tagline, body: profile.bio, format: profile.bio_format },
    { title: profile.tagline_en, body: profile.bio_en, format: profile.bio_en_format },
  );
}

export function localizeProfile(profile: Profile, locale: Locale): Profile {
  const state = profileTranslationState(profile, locale);
  return {
    ...profile,
    tagline: pick(state.source, profile.tagline, profile.tagline_en),
    bio: pick(state.source, profile.bio, profile.bio_en),
    bio_format: pickFormat(state.source, profile.bio_format, profile.bio_en_format, profile.bio_en),
  };
}

export function profileTranslationAvailable(profile: Profile, locale: Locale): boolean {
  return available(profileTranslationState(profile, locale));
}
