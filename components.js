export const LOGO_ASSET_PATH =
  "https://raw.githubusercontent.com/engineeringcampus/EC/cb56093c9e5d8909c688b96c1453a652a62e598b/icon-1254.png";

export function createBrandLogo({ size = 150, glow = true, id = "" } = {}) {
  const idAttr = id ? ` id="${id}"` : "";
  const glowClass = glow ? " ec-logo-glow" : "";
  return `
    <div class="ec-logo-frame${glowClass}"${idAttr} style="width:${size}px;height:${size}px;">
      <img src="${LOGO_ASSET_PATH}" alt="Engineering Campus Logo">
    </div>
  `;
}

export function createPrimaryButton({
  label,
  id,
  type = "button",
  compact = false,
  withArrow = true
}) {
  const compactClass = compact ? " ec-btn-compact" : "";
  const arrowHtml = withArrow
    ? `<span class="ec-btn-arrow-circle" aria-hidden="true">&#8594;</span>`
    : "";
  return `
    <button type="${type}" id="${id}" class="ec-btn-primary${compactClass}">
      <span>${label}</span>
      ${arrowHtml}
    </button>
  `;
}

export function createInputField({
  id,
  label,
  type = "text",
  placeholder = "",
  iconSvg = "",
  withToggle = false,
  prefixBadge = "",
  required = true
}) {
  const reqAttr = required ? " required" : "";
  const prefixHtml = prefixBadge ? `<span class="phone-code-badge">${prefixBadge}</span>` : "";
  const leftIconHtml = iconSvg ? `<span style="display:inline-flex;color:var(--royal);">${iconSvg}</span>` : "";
  const toggleHtml = withToggle
    ? `
      <button type="button" class="ec-eye-toggle" data-toggle-target="${id}" aria-label="Toggle password visibility">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      </button>
    `
    : "";

  return `
    <div class="ec-field-group">
      <label class="ec-field-label" for="${id}">${label}</label>
      <div class="ec-input-shell">
        ${prefixHtml}
        ${leftIconHtml}
        <input type="${type}" id="${id}" class="ec-input-control" placeholder="${placeholder}"${reqAttr}>
        ${toggleHtml}
      </div>
    </div>
  `;
}

export const ICONS = {
  mail: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  lock: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  indiaFlag: `<svg width="20" height="14" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.33" y="0" fill="#FF9933"/><rect width="24" height="5.33" y="5.33" fill="#FFFFFF"/><rect width="24" height="5.34" y="10.66" fill="#138808"/><circle cx="12" cy="8" r="2" fill="none" stroke="#000080" stroke-width="1"/></svg>`
};
