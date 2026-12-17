/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: true,
  devIndicators: false,
  images: { unoptimized: true },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'" },
      ],
    }, {
      // The homepage sets its own indexing policy using the request host and deployment.
      source: '/:path+',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive, nosnippet' }],
    }];
  },
  async redirects() {
    // Preserve legitimate bookmarks during the pause. Leave unknown and spam paths at 404.
    const formerPages = [
      'contact', 'contact-us', 'our-story', 'research', 'reviews', 'pricing',
      'compare', 'why-ketamine', 'why-ketcare/:path*', 'blog', 'posts/:path*',
      'terms-of-use', 'informed-consent', 'login', 'waitlist',
      'anxiety', 'depression', 'ptsd', 'burnout', 'emotional-regulation',
      'getting-unstuck', 'grief', 'habit-change', 'relationships', 'resilience',
      'self-love', 'ketcare101',
      // Original WordPress article bookmarks, from the May 4 pre-spam sitemap.
      'uncover-the-science-behind-habit-change',
      'understanding-the-science-behind-depression',
      'navigating-online-ketamine-therapy-a-comprehensive-guide-for-patients',
      'ketamine-therapy-unlocking-rapid-relief-for-mental-health-challenges',
      'ketamine-for-depression-a-deep-dive-into-rapid-acting-treatment',
      'understanding-ketamine-side-effects-a-comprehensive-guide',
      'unlocking-hope-a-deep-dive-into-nasal-ketamine-for-depression-treatment',
      'ketamine-lozenges-for-depression-a-deep-dive-into-treatment',
      'ketamine-nasal-spray-a-deep-dive-into-rapid-acting-depression-treatment',
      'oral-ketamine-for-depression-a-comprehensive-authority-guide',
      'unlocking-hope-how-nasal-ketamine-redefines-depression-treatment',
      'nasal-spray-ketamine-therapy-a-deep-dive-into-modern-mental-health-treatment',
      'unlocking-hope-a-guide-to-ketamine-lozenge-therapy-for-mental-wellness',
      'ketamine-for-depression-a-revolutionary-path-to-rapid-relief',
      'unlocking-healing-at-home-a-guide-to-telehealth-ketamine-treatment',
      'navigating-at-home-sublingual-ketamine-treatment-a-comprehensive-guide',
      'navigating-online-ketamine-assisted-therapy-your-comprehensive-guide',
      'healing-at-home-navigating-at-home-ketamine-for-anxiety-relief',
      'navigating-ketamine-microdosing-at-home-a-comprehensive-guide',
      'navigating-at-home-ketamine-for-depression-a-comprehensive-guide',
      'navigating-at-home-psychedelic-therapy-a-comprehensive-guide',
      'navigating-ketamine-telehealth-a-modern-path-to-mental-well-being',
      'healing-at-home-navigating-ketamine-treatment-for-ptsd-safely',
      'navigating-at-home-ketamine-therapy-for-chronic-pain-relief',
      'navigating-at-home-ketamine-therapy-for-chronic-pain-relief-2',
      'navigating-telemedicine-ketamine-a-comprehensive-guide-to-remote-treatment',
      'navigating-at-home-ketamine-therapy-safety-best-practices',
      'navigating-at-home-ketamine-nasal-spray-for-depression-treatment',
      'navigating-ketamine-nasal-spray-for-home-use-a-comprehensive-guide',
      'how-music-shapes-the-psychedelic-therapy-experience',
    ];
    return [
      ...formerPages.map(path => ({ source: '/' + path + '/', destination: '/', permanent: false })),
      { source: '/consumer-health-data-privacy-policy/', destination: '/privacy-policy/', permanent: false },
    ];
  },
};
export default config;
