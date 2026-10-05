/*
 * Site data. Everything that is rendered from data (tables, helmet grid,
 * calendar, countdown) lives here so the pages stay declarative.
 */
window.LN_DATA = {
  socials: [
    { name: 'TikTok', url: 'https://www.tiktok.com/@landonorris' },
    { name: 'Instagram', url: 'https://www.instagram.com/landonorris/' },
    { name: 'YouTube', url: 'https://www.youtube.com/@LandoNorris' },
    { name: 'Twitch', url: 'https://www.twitch.tv/landonorris' }
  ],

  pages: [
    { name: 'Home', url: 'index.html', key: 'home', art: 'helmet', seed: 3, livery: 'lime' },
    { name: 'On Track', url: 'on-track.html', key: 'on-track', art: 'night', seed: 5 },
    { name: 'Off Track', url: 'off-track.html', key: 'off-track', art: 'padel', seed: 2 },
    { name: 'Calendar', url: 'calendar.html', key: 'calendar', art: 'track', seed: 7 }
  ],

  // Original liveries drawn procedurally by art.js
  helmets: [
    { name: 'Contour', year: 2026, livery: 'contour' },
    { name: 'Mirrorball', year: 2025, livery: 'mirrorball' },
    { name: 'Night Glitter', year: 2025, livery: 'glitter' },
    { name: 'Halftone', year: 2025, livery: 'halftone' },
    { name: 'Speedline', year: 2024, livery: 'speedline' },
    { name: 'Pixel', year: 2024, livery: 'pixel' },
    { name: 'Ink Wave', year: 2024, livery: 'ink' },
    { name: 'Midnight', year: 2024, livery: 'midnight' },
    { name: 'Sunset Grid', year: 2023, livery: 'sunset' },
    { name: 'Chrome', year: 2023, livery: 'chrome' },
    { name: 'Checker', year: 2022, livery: 'checker' },
    { name: 'Origin', year: 2019, livery: 'origin' }
  ],

  career: { podiums: 49, wins: 13, seasons: 8, titles: 1 },

  seasons: [
    { year: 2025, pos: 1, podiums: 18 },
    { year: 2024, pos: 2, podiums: 13 },
    { year: 2023, pos: 6, podiums: 7 },
    { year: 2022, pos: 7, podiums: 1 },
    { year: 2021, pos: 6, podiums: 4 },
    { year: 2020, pos: 9, podiums: 1 },
    { year: 2019, pos: 11, podiums: 0 }
  ],

  wins: [
    { name: 'Netherlands', date: '23 Aug 26' },
    { name: 'Hungary', date: '26 Jul 26' },
    { name: 'Brazil', date: '9 Nov 25' },
    { name: 'Mexico', date: '26 Oct 25' },
    { name: 'Hungary', date: '3 Aug 25' },
    { name: 'United Kingdom', date: '6 Jul 25' },
    { name: 'Austria', date: '29 Jun 25' },
    { name: 'Monaco', date: '25 May 25' },
    { name: 'Australia', date: '16 Mar 25' },
    { name: 'Abu Dhabi', date: '8 Dec 24' },
    { name: 'Singapore', date: '22 Sep 24' },
    { name: 'Netherlands', date: '25 Aug 24' },
    { name: 'Miami', date: '5 May 24' }
  ],

  juniors: [
    { year: 2018, name: 'Formula 2', note: 'Runner-up', icon: 'medal' },
    { year: 2017, name: 'FIA Formula 3 European', note: 'Champion', icon: 'cup' },
    { year: 2016, name: 'Formula Renault Eurocup', note: 'Champion', icon: 'cup' },
    { year: 2016, name: 'Formula Renault NEC', note: 'Champion', icon: 'cup' },
    { year: 2016, name: 'Toyota Racing Series', note: 'Champion', icon: 'cup' },
    { year: 2015, name: 'MSA Formula (British F4)', note: 'Champion', icon: 'cup' },
    { year: 2014, name: 'CIK-FIA KF World Championship', note: 'Champion', icon: 'star' },
    { year: 2013, name: 'CIK-FIA KF Junior World Cup', note: 'Champion', icon: 'star' }
  ],

  // 2026 season. `race` is the race start in UTC, used for the countdown.
  races: [
    { r: 1, name: 'Australia', when: '8 Mar 26', race: '2026-03-08T04:00:00Z', res: '5th' },
    { r: 2, name: 'China', when: '15 Mar 26', race: '2026-03-15T07:00:00Z', res: 'DNS' },
    { r: 3, name: 'Japan', when: '29 Mar 26', race: '2026-03-29T05:00:00Z', res: '5th' },
    { r: 4, name: 'Bahrain', when: '12 Apr 26', race: '2026-04-12T15:00:00Z', res: 'NS' },
    { r: 5, name: 'Saudi Arabia', when: '19 Apr 26', race: '2026-04-19T17:00:00Z', res: 'NS' },
    { r: 6, name: 'Miami', when: '3 May 26', race: '2026-05-03T20:00:00Z', res: '2nd' },
    { r: 7, name: 'Canada', when: '24 May 26', race: '2026-05-24T18:00:00Z', res: 'DNF' },
    { r: 8, name: 'Monaco', when: '7 Jun 26', race: '2026-06-07T13:00:00Z', res: 'DNF' },
    { r: 9, name: 'Catalunya', when: '14 Jun 26', race: '2026-06-14T13:00:00Z', res: '3rd' },
    { r: 10, name: 'Austria', when: '28 Jun 26', race: '2026-06-28T13:00:00Z', res: '7th' },
    { r: 11, name: 'United Kingdom', when: '5 Jul 26', race: '2026-07-05T14:00:00Z', res: '4th' },
    { r: 12, name: 'Belgium', when: '19 Jul 26', race: '2026-07-19T13:00:00Z', res: '7th' },
    { r: 13, name: 'Hungary', when: '26 Jul 26', race: '2026-07-26T13:00:00Z', res: '1st' },
    { r: 14, name: 'Netherlands', when: '23 Aug 26', race: '2026-08-23T13:00:00Z', res: '1st' },
    { r: 15, name: 'Italy', when: '6 Sep 26', race: '2026-09-06T13:00:00Z', res: '4th' },
    { r: 16, name: 'Spain', when: '13 Sep 26', race: '2026-09-13T13:00:00Z', res: '3rd' },
    { r: 17, name: 'Azerbaijan', when: '26 Sep 26', race: '2026-09-26T11:00:00Z', res: 'NS' },
    {
      r: 18, name: 'Singapore', gp: 'Singapore GP', days: '09-11', month: 'Oct', race: '2026-10-11T12:00:00Z',
      laps: 62, dist: 306.14, len: 4.94, first: 2019, seed: 18,
      note: 'A night race on a tight street layout around Marina Bay. Lando won here in 2024, leading every single lap under the lights.',
      sessions: [
        { name: 'Practice 1', day: '9 Oct', time: '10:00' },
        { name: 'Sprint Quali', day: '9 Oct', time: '14:00' },
        { name: 'Sprint', day: '10 Oct', time: '10:00' },
        { name: 'Qualifying', day: '10 Oct', time: '14:00' },
        { name: 'Race', day: '11 Oct', time: '13:00' }
      ]
    },
    { r: 19, name: 'United States', gp: 'United States GP', days: '23-25', month: 'Oct', race: '2026-10-25T20:00:00Z', laps: 56, dist: 308.41, len: 5.51, first: 2019, seed: 19 },
    { r: 20, name: 'Mexico', gp: 'Mexico City GP', days: '30-01', month: 'Nov', race: '2026-11-01T20:00:00Z', laps: 71, dist: 305.35, len: 4.30, first: 2019, seed: 20 },
    { r: 21, name: 'Brazil', gp: 'São Paulo GP', days: '06-08', month: 'Nov', race: '2026-11-08T17:00:00Z', laps: 71, dist: 305.88, len: 4.31, first: 2019, seed: 21 },
    { r: 22, name: 'Las Vegas', gp: 'Las Vegas GP', days: '19-21', month: 'Nov', race: '2026-11-22T04:00:00Z', laps: 50, dist: 309.96, len: 6.20, first: 2023, seed: 22 },
    { r: 23, name: 'Qatar', gp: 'Qatar GP', days: '27-29', month: 'Nov', race: '2026-11-29T16:00:00Z', laps: 57, dist: 308.61, len: 5.42, first: 2021, seed: 23 },
    { r: 24, name: 'Abu Dhabi', gp: 'Abu Dhabi GP', days: '04-06', month: 'Dec', race: '2026-12-06T13:00:00Z', laps: 58, dist: 306.18, len: 5.28, first: 2019, seed: 24 }
  ],

  // Fictional partner wordmarks (placeholders, no real brands)
  partners: [
    { name: 'NORTHLINE', style: 'sans' },
    { name: 'Kartwerk', style: 'serif' },
    { name: 'ORBITAL', style: 'wide' },
    { name: 'halcyon', style: 'mono' },
    { name: 'MERIDIAN', style: 'serif-caps' },
    { name: 'Lumen&Co', style: 'italic' },
    { name: 'AXIOM', style: 'outline' },
    { name: 'fieldhouse', style: 'round' }
  ]
};
