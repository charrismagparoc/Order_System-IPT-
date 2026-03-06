export type Theme = 'dark' | 'light';

export function getT(theme: Theme) {
  const d = theme === 'dark';
  return {
    isDark: d,
    bg:        d ? '#0c0e14'                      : '#eef1f8',
    surface:   d ? '#13161f'                      : '#ffffff',
    surface2:  d ? '#191d28'                      : '#f5f7fc',
    surface3:  d ? '#1e2333'                      : '#eaecf5',
    border:    d ? 'rgba(255,255,255,0.08)'        : 'rgba(15,20,50,0.1)',
    border2:   d ? 'rgba(255,255,255,0.15)'        : 'rgba(15,20,50,0.2)',
    text:      d ? '#eef1f8'                      : '#0d1117',
    textSub:   d ? '#7a88a0'                      : '#4a5568',
    textMuted: d ? '#3a4255'                      : '#9aa3b5',
    inputBg:   d ? '#0f1219'                      : '#ffffff',
    navBg:     d ? 'rgba(12,14,20,0.97)'          : 'rgba(255,255,255,0.97)',
    shadow:    d ? '0 8px 32px rgba(0,0,0,0.55)'  : '0 4px 24px rgba(15,20,50,0.09)',
    shadowSm:  d ? '0 2px 10px rgba(0,0,0,0.3)'  : '0 2px 8px rgba(15,20,50,0.06)',
    rowAlt:    d ? 'rgba(255,255,255,0.022)'      : 'rgba(15,20,50,0.018)',
    rowHover:  d ? 'rgba(255,255,255,0.045)'      : 'rgba(15,20,50,0.035)',
  };
}