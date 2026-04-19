import { useTranslation } from 'react-i18next';
import styles from './CanvasToolbar.module.css';

interface CanvasToolbarProps {
  onAddPerson: () => void;
  onAutoLayout: () => void;
  onFitView: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function CanvasToolbar({
  onAddPerson,
  onAutoLayout,
  onFitView,
  onZoomIn,
  onZoomOut,
  isFullscreen,
  onToggleFullscreen,
}: CanvasToolbarProps) {
  const { t } = useTranslation('trees');

  return (
    <>
      <div className={styles.toolbar}>
        <button className={styles.toolBtn} onClick={onAddPerson} title={t('addPerson', 'Add Person')}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span>{t('addPerson', 'Add Person')}</span>
        </button>

        <div className={styles.separator} />

        <button className={styles.toolBtn} onClick={onAutoLayout} title={t('autoLayout', 'Auto Layout')}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="1" width="5" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <rect x="9" y="1" width="5" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <rect x="5.5" y="10" width="5" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <path d="M4.5 4v3h7V4M8 7v3" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>{t('autoLayout', 'Auto Layout')}</span>
        </button>

        <button className={styles.toolBtn} onClick={onFitView} title={t('fitView', 'Fit View')}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <button className={styles.toolBtn} onClick={onZoomIn} title="Zoom In">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 5v4M5 7h4M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <button className={styles.toolBtn} onClick={onZoomOut} title="Zoom Out">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M5 7h4M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {onToggleFullscreen && (
          <>
            <div className={styles.separator} />
            <button
              className={styles.toolBtn}
              onClick={onToggleFullscreen}
              title={isFullscreen ? t('exitFullscreen', 'Exit Fullscreen') : t('fullscreen', 'Fullscreen')}
            >
              {isFullscreen ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M5 2v3H2M11 2v3h3M5 14v-3H2M11 14v-3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              <span>{isFullscreen ? t('exitFullscreen', 'Exit Fullscreen') : t('fullscreen', 'Fullscreen')}</span>
            </button>
          </>
        )}
      </div>

      {isFullscreen && onToggleFullscreen && (
        <button
          className={styles.exitFullscreenBtn}
          onClick={onToggleFullscreen}
          title={t('exitFullscreen', 'Exit Fullscreen (Esc)')}
        >
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <path d="M5 2v3H2M11 2v3h3M5 14v-3H2M11 14v-3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t('exitFullscreen', 'Exit Fullscreen')}
        </button>
      )}
    </>
  );
}
