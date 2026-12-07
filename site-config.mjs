export function siteConfig() {
  const configuredId = process.env.GA_MEASUREMENT_ID ?? '';
  const analyticsId = /^G-[A-Z0-9]+$/.test(configuredId) ? configuredId : '';
  return `window.dhikrAnalyticsId = ${JSON.stringify(analyticsId)};\n`;
}
