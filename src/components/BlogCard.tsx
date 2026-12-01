import Image from 'next/image';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { dateLocale, localizePath } from '../lib/i18n';
import { blogTranslationState, localizeBlog } from '../lib/localized';
import { estimateReadTime } from '../lib/content';
import type { BlogCardProps } from '../types';

export default function BlogCard({ post, sizes }: BlogCardProps) {
  const { locale, t } = useLocale();
  const view = localizeBlog(post, locale);
  const state = blogTranslationState(post, locale);
  const notice = state.empty
    ? t('blog.emptyContent')
    : state.missing === 'id'
      ? t('blog.fallbackId')
      : state.missing === 'en'
        ? t('blog.fallback')
        : null;
  const date = view.published_at
    ? new Date(view.published_at).toLocaleDateString(dateLocale(locale), {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : null;
  const readTime = state.empty ? null : estimateReadTime(view.content, view.content_format);

  return (
    <Link
      href={localizePath(locale, `/blog/${view.slug}`)}
      className="group block overflow-hidden rounded-xl border transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
      style={{ background: 'var(--card-bg)', borderColor: 'var(--card-border)' }}
      data-aos="fade-up"
    >
      {/* Cover */}
      <div className="relative aspect-video w-full overflow-hidden">
        {view.cover_url ? (
          <Image
            src={view.cover_url}
            alt={`Cover untuk ${view.title}`}
            fill
            sizes={sizes ?? '(min-width: 768px) 50vw, 100vw'}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex w-full h-full items-center justify-center"
            style={{ background: 'var(--tag-bg)' }}
          >
            <FileText className="w-10 h-10" style={{ color: 'var(--text-muted)' }} />
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        {/* Meta row */}
        <div className="flex flex-wrap gap-2 items-center mb-3">
          {date && (
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{date}</span>
          )}
          {view.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: 'var(--green-tag-bg)', color: 'var(--green-tag-text)' }}
            >
              {tag}
            </span>
          ))}
        </div>

        <h3 className="font-bold font-montserrat mb-2 group-hover:text-(--green) transition-colors" style={{ color: 'var(--text-primary)' }}>
          {view.title || t('common.untitled')}
        </h3>

        {view.excerpt && (
          <p className="text-sm leading-relaxed mb-3 line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
            {view.excerpt}
          </p>
        )}

        {notice && (
          <span className="text-[10px] italic mb-2" style={{ color: 'var(--text-muted)' }}>{notice}</span>
        )}
        {readTime && (
          <span className="text-xs font-semibold mt-auto" style={{ color: 'var(--green)' }}>
            {t('blog.readMore', { n: readTime })}
          </span>
        )}
      </div>
    </Link>
  );
}
