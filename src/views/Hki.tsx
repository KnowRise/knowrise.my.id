'use client';
import { useEffect, useState } from 'react';
import { FileText, ExternalLink, Award, Columns2, Columns3, Rows3 } from 'lucide-react';
import PaginationControls from '../components/PaginationControls';
import SearchInput from '../components/SearchInput';
import ViewToggle, { type ViewOption } from '../components/ViewToggle';
import { usePagination } from '../hooks/usePagination';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useStoredState } from '../hooks/useStoredState';
import { GRID_COLUMN_OPTIONS, gridClass, type GridColumns } from '../lib/grid';
import { supabase } from '../lib/supabase';
import { useLocale } from '../context/LocaleContext';
import { dateLocale, translationNotice, type MessageKey } from '../lib/i18n';
import { hkiTranslationState, localizeHki } from '../lib/localized';
import { renderRichContent } from '../lib/content';
import RichContent from '../components/RichContent';
import type { HkiEntry } from '../types';

const TYPE_META: Record<string, { key: MessageKey; icon: string }> = {
  patent: { key: 'hki.type.patent', icon: '⚙️' },
  copyright_creator: { key: 'hki.type.copyright_creator', icon: '🎨' },
  copyright_software: { key: 'hki.type.copyright_software', icon: '💻' },
  trademark: { key: 'hki.type.trademark', icon: '🏷️' },
  industrial_design: { key: 'hki.type.industrial_design', icon: '📐' },
};

export default function Hki() {
  const { locale, t } = useLocale();
  const [items, setItems] = useState<HkiEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [columns, setColumns] = useStoredState<GridColumns>('knowrise:hki-view', '2', GRID_COLUMN_OPTIONS);
  const pg = usePagination(8);
  const debounced = useDebouncedValue(search, 350);
  const viewOptions: ViewOption<GridColumns>[] = [
    { value: '1', label: t('view.columns', { n: 1 }), icon: Rows3 },
    { value: '2', label: t('view.columns', { n: 2 }), icon: Columns2 },
    { value: '3', label: t('view.columns', { n: 3 }), icon: Columns3 },
  ];

  useEffect(() => {
    if (pg.page !== 1) pg.resetPage();
  }, [debounced]);

  useEffect(() => { fetchData(); }, [pg.page, debounced, locale]);

  async function fetchData() {
    setLoading(true);
    if (supabase) {
      let query: any = supabase.from('hki').select('*', { count: 'exact' });
      const term = debounced.trim();
      if (term) {
        const esc = term.replace(/[%_]/g, (m) => '\\' + m);
        query = query.or([
          `title.ilike.%${esc}%`,
          `type.ilike.%${esc}%`,
          `status.ilike.%${esc}%`,
          `holder.ilike.%${esc}%`,
          `description.ilike.%${esc}%`,
          `and(translation_status.eq.published,title_en.ilike.%${esc}%)`,
          `and(translation_status.eq.published,status_en.ilike.%${esc}%)`,
          `and(translation_status.eq.published,holder_en.ilike.%${esc}%)`,
          `and(translation_status.eq.published,description_en.ilike.%${esc}%)`,
        ].join(','));
      }
      const { data, count } = await query.order('sort_order', { ascending: true }).range(pg.from, pg.to);
      setItems((data || []) as HkiEntry[]);
      if (count !== null) pg.setTotal(count);
    } else {
      setItems([]);
      pg.setTotal(0);
    }
    setLoading(false);
  }

  const pageItems = items;

  return (
    <div className="py-14 page-in">
      <h1 className="text-3xl font-bold font-montserrat text-center mb-3" style={{ color: 'var(--text-primary)' }}>
        {t('hki.title')}
      </h1>
      <p className="text-center mb-10 text-sm" style={{ color: 'var(--text-secondary)' }}>
        {t('hki.subtitle')}
      </p>

      {!loading && (
        <div className="mb-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <SearchInput value={search} onChange={setSearch} placeholder={t('hki.search')} className="w-full sm:max-w-md" />
          <ViewToggle value={columns} onChange={setColumns} options={viewOptions} label={t('view.label')} />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16" role="status" aria-live="polite"><span className="inline-block animate-spin text-4xl leading-none select-none" aria-hidden="true">🌀</span><span className="sr-only">Loading</span></div>
      ) : items.length === 0 ? (
        <div className="text-center py-16" style={{ color: 'var(--text-muted)' }}>
          <Award className="w-10 h-10 mx-auto mb-3" />
          {search.trim() ? <p>{t('hki.noResults')}</p> : <p>{t('hki.empty')}</p>}
        </div>
      ) : (
        <div>
          <div className={gridClass(columns)}>
            {pageItems.map((item) => {
            const typeMeta = TYPE_META[item.type];
            const typeInfo = typeMeta ? { label: t(typeMeta.key), icon: typeMeta.icon } : { label: item.type, icon: '📄' };
            const view = localizeHki(item, locale);
            const state = hkiTranslationState(item, locale);
            const notice = state.empty
              ? t('hki.emptyContent')
              : translationNotice(locale, state.missing, state.missingFields, t);
            return (
              <div
                key={item.id}
                className="p-5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--card-border)' }}
                data-aos="fade-up"
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl">{typeInfo.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-bold font-montserrat" style={{ color: 'var(--text-primary)' }}>
                      {view.title || t('common.untitled')}
                    </h3>
                    <p className="text-xs font-semibold mt-1" style={{ color: 'var(--green)' }}>
                      {typeInfo.label}
                      {view.status && ` · ${view.status}`}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm mb-4">
                  {item.registration_number && (
                    <p style={{ color: 'var(--text-secondary)' }}>
                      <span className="font-semibold">{t('hki.registration')}:</span> {item.registration_number}
                    </p>
                  )}
                   {view.holder && (
                     <p style={{ color: 'var(--text-secondary)' }}>
                       <span className="font-semibold">{t('hki.holder')}:</span> {view.holder}
                     </p>
                   )}
                  {item.grant_date && (
                    <p style={{ color: 'var(--text-secondary)' }}>
                      <span className="font-semibold">{t('hki.date')}:</span> {new Date(item.grant_date).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  )}
                  {notice && !state.empty && (
                    <p className="pt-1 text-[10px] italic" style={{ color: 'var(--text-muted)' }}>{notice}</p>
                  )}
                  {state.empty ? (
                    <p className="pt-1 text-[10px] italic" style={{ color: 'var(--text-muted)' }}>{notice}</p>
                  ) : view.description && (
                    <RichContent
                      className="rich-content pt-1 text-sm"
                      html={renderRichContent(view.description, view.description_format)}
                    />
                  )}
                </div>

                {(item.document_url || item.url) && (
                  <div className="flex flex-wrap gap-3 text-sm font-semibold">
                    {item.document_url && (
                      <a href={item.document_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 hover:opacity-80 transition-opacity" style={{ color: 'var(--green)' }}>
                        <FileText className="w-3.5 h-3.5" /> {t('hki.document')}
                      </a>
                    )}
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 hover:opacity-80 transition-opacity" style={{ color: 'var(--green)' }}>
                        <ExternalLink className="w-3.5 h-3.5" /> {t('hki.detail')}
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          </div>
          <PaginationControls page={pg.page} pageSize={pg.pageSize} total={pg.total} onChange={pg.setPage} />
        </div>
      )}
    </div>
  );
}