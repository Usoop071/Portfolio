import profile from '../assets/images/profile.jpg';
import linuxFastfetch from '../assets/images/linux-fastfetch.png';
import blocksortPrimary from '../assets/images/blocksort-primary.png';
import blocksortVisualizer from '../assets/images/blocksort-visualizer.png';
import blocksortConverter from '../assets/images/blocksort-converter.png';
import portfolioGoodMorning from '../assets/images/portfolio-goodmorning.png';
import portfolioTerminal from '../assets/images/portfolio-terminal.png';
import portfolioTeal from '../assets/images/portfolio-teal.png';

/* -------------------------------------------------------------------------- */
/*  Site-wide configuration                                                   */
/*  Only verified links are listed here. Add new URLs in this one file.       */
/* -------------------------------------------------------------------------- */

export const site = {
  name: 'Utsab Shah',
  alias: 'Usoop',
  location: 'Kathmandu, Nepal',
  timezone: 'UTC+5:45',
  email: 'shahutsab071@gmail.com',
  github: 'https://github.com/Usoop071',
  // No LinkedIn URL was provided, so nothing is invented here.
  // Paste the profile URL below and every LinkedIn button will switch on.
  linkedin: '',
  blocksort: {
    live: 'https://blocksort-zeta.vercel.app/',
    repo: 'https://github.com/Usoop071/Blocksort',
  },
};

/* -------------------------------------------------------------------------- */
/*  Real assets                                                               */
/*  Every image here comes from the supplied data folder or a real capture    */
/*  of Utsab's work. Missing server captures stay `null` on purpose and are   */
/*  rendered as clearly labelled placeholder slots — never faked.             */
/* -------------------------------------------------------------------------- */

export const assets = {
  profile,
  linux: {
    fastfetch: linuxFastfetch,
  },
  blocksort: {
    primary: blocksortPrimary,
    visualizer: blocksortVisualizer,
    converter: blocksortConverter,
  },
  portfolio: {
    goodMorning: portfolioGoodMorning,
    terminal: portfolioTerminal,
    teal: portfolioTeal,
  },
  server: {
    // Drop real captures into src/assets/images/ and import them here.
    // Suggested files: server-hardware.jpg, server-terminal.png,
    // server-cockpit.png, server-filebrowser.png
    hardware: null,
    terminal: null,
    cockpit: null,
    fileBrowser: null,
  },
};

export const navItems = [
  { id: 'journey', label: 'JOURNEY' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'infrastructure', label: 'INFRASTRUCTURE' },
  { id: 'about', label: 'ABOUT' },
  { id: 'contact', label: 'CONTACT' },
];

export const tickerItems = [
  'LINUX',
  'ARCH',
  'HYPRLAND',
  'REACT',
  'VITE',
  'GSAP',
  'JAVASCRIPT',
  'UBUNTU SERVER',
  'TAILSCALE',
  'SELF-HOSTED',
  'BLOCKSORT',
  'KATHMANDU',
];

export const linuxLabels = [
  { text: 'ARCH LINUX', tone: 'blue' },
  { text: 'OMARCHY', tone: 'yellow' },
  { text: 'HYPRLAND', tone: 'green' },
  { text: 'TERMINAL', tone: 'coral' },
  { text: 'SYSTEM CONFIGURATION', tone: 'blue' },
];

export const linuxFocus = [
  {
    title: 'Arch-based Omarchy',
    text: 'My daily driver is an Arch Linux-based Omarchy setup, tuned from the ground up.',
  },
  {
    title: 'Hyprland on Wayland',
    text: 'A tiling, keyboard-driven desktop that I configure and keep refining.',
  },
  {
    title: 'Terminal-first workflow',
    text: 'Most of my work happens in the shell — from files to packages to services.',
  },
  {
    title: 'Configuration',
    text: 'Dotfiles, desktop behaviour and tooling adjusted to the way I actually work.',
  },
  {
    title: 'Package management',
    text: 'Installing, updating and cleaning up software with pacman.',
  },
  {
    title: 'Troubleshooting',
    text: 'Reading logs, tracing failures and fixing things when they break.',
  },
  {
    title: 'Networking & services',
    text: 'Learning how Linux machines talk to each other and how services stay alive.',
  },
];

export const linuxFacts = [
  { label: 'OS', value: 'OMARCHY 4.6.1-1' },
  { label: 'WM', value: 'HYPRLAND 0.57.2' },
  { label: 'KERNEL', value: 'LINUX 7.3.6-17' },
  { label: 'PACKAGES', value: '959 · PACMAN' },
];

export const linuxCards = [
  {
    no: '01',
    title: 'CONFIGURE',
    tone: 'blue',
    text: 'Desktop, keybindings, dotfiles and a setup that fits the way I work.',
  },
  {
    no: '02',
    title: 'MAINTAIN',
    tone: 'yellow',
    text: 'Packages, updates, logs and troubleshooting when something breaks.',
  },
  {
    no: '03',
    title: 'CONNECT',
    tone: 'green',
    text: 'Linux networking, services and the basics of keeping a machine online.',
  },
];

export const webStack = [
  { no: '01', name: 'HTML', tone: 'coral' },
  { no: '02', name: 'CSS', tone: 'blue' },
  { no: '03', name: 'JAVASCRIPT', tone: 'yellow' },
  { no: '04', name: 'REACT', tone: 'green' },
  { no: '05', name: 'VITE', tone: 'blue' },
  { no: '06', name: 'GIT', tone: 'coral' },
  { no: '07', name: 'GITHUB', tone: 'yellow' },
  { no: '08', name: 'RESPONSIVE DESIGN', tone: 'green' },
  { no: '09', name: 'UI ANIMATION', tone: 'blue' },
];

export const webProjects = [
  {
    id: 'goodmorning',
    eyebrow: 'PREVIOUS SITE / 2026',
    title: 'Good morning, Kathmandu.',
    description:
      'A personal site built around a live Kathmandu clock, a profile card and a dashboard-like hero that greets visitors for the hour of the day.',
    points: ['Live local-time dashboard', 'Dark editorial layout', 'Profile card + status chips'],
    image: assets.portfolio.goodMorning,
    alt: 'Screenshot of a dark personal portfolio with a live golden clock reading 10:58 and the name Utsab Shah.',
    label: 'SCREENSHOT / DASHBOARD HERO',
    caption: 'PERSONAL SITE',
    captionRight: 'GOLD-ON-DARK · LIVE CLOCK',
    live: 'https://utsabshah.com.np/',
    repo: 'https://github.com/Usoop071/portfolio01',
    liveLabel: 'Visit live site',
  },
  {
    id: 'terminal',
    eyebrow: 'EARLIER ITERATION',
    title: 'The terminal era.',
    description:
      'An earlier portfolio that opened with a terminal-style header, a deep green grid and oversized serif type. A first serious pass at making a personal site feel like a system.',
    image: assets.portfolio.terminal,
    alt: 'Screenshot of an earlier dark green portfolio with a terminal-style heading "~/utsab_shah" and large serif type reading Utsab Shah.',
    label: 'SCREENSHOT / TERMINAL-ERA BUILD',
    caption: 'utsabshah.github.io',
    captionRight: 'DARK GREEN · SERIF TYPE',
    live: 'https://usoop071.github.io/utsabshah.github.io/',
    repo: 'https://github.com/Usoop071/utsabshah.github.io',
    liveLabel: 'Visit live site',
  },
  {
    id: 'teal',
    eyebrow: 'EARLIER ITERATION',
    title: 'Big type, full-bleed photo.',
    description:
      'A design experiment with a teal accent, massive type over a full-bleed photograph and a single bright call-to-action. Testing how loud a personal homepage could be.',
    image: assets.portfolio.teal,
    alt: 'Screenshot of an earlier portfolio with oversized teal and white text reading Utsab Shah over a full-bleed photograph.',
    label: 'SCREENSHOT / TEAL TYPE EXPERIMENT',
    caption: 'utsabshah1.github.io',
    captionRight: 'TEAL · BIG TYPE',
    live: 'https://usoop071.github.io/utsabshah1.github.io/',
    repo: 'https://github.com/Usoop071/utsabshah1.github.io',
    liveLabel: 'Visit live site',
  },
];

export const blocksortTags = [
  { text: 'INTERACTIVE SORTING PLAYGROUND', tone: 'ink' },
  { text: '13 ALGORITHMS', tone: 'yellow' },
  { text: 'HTML · CSS · JAVASCRIPT', tone: 'paper' },
  { text: 'NO FRAMEWORK', tone: 'blue' },
];

export const blocksortFeatures = [
  {
    title: 'Interactive sorting visualizer',
    text: 'Bars shuffle, compare and swap in front of you — with play, pause and step controls.',
  },
  {
    title: '13 sorting algorithms',
    text: 'From Bubble and Merge to Radix, each one is selectable and visualised step by step.',
  },
  {
    title: 'Step-by-step visualization',
    text: 'Move forward one operation at a time and see exactly what the algorithm is doing.',
  },
  {
    title: 'Comparisons and swaps',
    text: 'Live counters track comparisons, moves and the current step as the sort runs.',
  },
  {
    title: 'Algorithm explanations',
    text: 'Plain-English notes explain the idea behind each algorithm while you watch it work.',
  },
  {
    title: 'Base converter',
    text: 'A built-in converter for binary, decimal, hexadecimal and octal — four bases side by side.',
  },
  {
    title: 'Algorithm notes',
    text: 'Pseudocode, complexity notes and when-to-use guidance that updates with your selection.',
  },
  {
    title: 'Interactive controls',
    text: 'Array size, speed, starting order, custom arrays and keyboard shortcuts.',
  },
];

export const blocksortAlgorithms = [
  'Bubble',
  'Selection',
  'Insertion',
  'Merge',
  'Quick',
  'Heap',
  'Shell',
  'Cocktail',
  'Comb',
  'Gnome',
  'Odd-Even',
  'Counting',
  'Radix',
];

export const blocksortSpecs = [
  { label: 'TYPE', value: 'Interactive web playground' },
  { label: 'STACK', value: 'HTML · CSS · JavaScript' },
  { label: 'ALGORITHMS', value: '13 · visualised & explained' },
  { label: 'EXTRAS', value: 'Base converter + notes' },
  { label: 'STATUS', value: 'Live on the web' },
];

export const serverLabels = [
  { text: 'SELF-HOSTED', tone: 'green' },
  { text: 'UBUNTU SERVER', tone: 'yellow' },
  { text: 'TAILSCALE', tone: 'blue' },
  { text: 'SSH', tone: 'coral' },
  { text: 'COCKPIT', tone: 'yellow' },
  { text: 'FILE BROWSER', tone: 'green' },
];

export const serverServices = [
  {
    no: '01',
    icon: 'terminal',
    title: 'SSH',
    subtitle: 'Remote access',
    tone: 'yellow',
    text: 'A secure shell into the server for administration and everyday commands.',
  },
  {
    no: '02',
    icon: 'network',
    title: 'TAILSCALE',
    subtitle: 'Private networking',
    tone: 'blue',
    text: 'A private mesh between my devices, so the server stays off the public internet.',
  },
  {
    no: '03',
    icon: 'gauge',
    title: 'COCKPIT',
    subtitle: 'Server management',
    tone: 'green',
    text: 'A browser dashboard for keeping an eye on the system and its services.',
  },
  {
    no: '04',
    icon: 'folder',
    title: 'FILE BROWSER',
    subtitle: 'File access',
    tone: 'coral',
    text: 'A self-hosted file manager for reaching files on the server from a browser.',
  },
  {
    no: '05',
    icon: 'wifi',
    title: 'WI-FI + ETHERNET',
    subtitle: 'Networking',
    tone: 'blue',
    text: 'How the machine connects, on the local network and beyond it.',
  },
  {
    no: '06',
    icon: 'server',
    title: 'SERVICES',
    subtitle: 'Linux administration',
    tone: 'yellow',
    text: 'Starting, stopping and checking services on Ubuntu Server.',
  },
];

export const serverCaptures = [
  {
    id: 'terminal',
    icon: 'terminal',
    title: 'SERVER TERMINAL',
    subtitle: 'SSH session',
    file: 'server-terminal.png',
    tone: 'yellow',
    hint: 'Placeholder — a real SSH session on the Ubuntu Server will sit here.',
    src: assets.server.terminal,
  },
  {
    id: 'cockpit',
    icon: 'gauge',
    title: 'COCKPIT DASHBOARD',
    subtitle: 'Server overview',
    file: 'server-cockpit.png',
    tone: 'green',
    hint: 'Placeholder — the real Cockpit web dashboard will sit here.',
    src: assets.server.cockpit,
  },
  {
    id: 'filebrowser',
    icon: 'folder',
    title: 'FILE BROWSER',
    subtitle: 'File access UI',
    file: 'server-filebrowser.png',
    tone: 'coral',
    hint: 'Placeholder — the real File Browser interface will sit here.',
    src: assets.server.fileBrowser,
  },
];

export const interests = [
  {
    no: 'E.01',
    title: 'Cybersecurity',
    tone: 'blue',
    icon: 'shield',
    status: 'EXPLORING',
    text: 'How systems are attacked, hardened and defended — starting with the fundamentals.',
  },
  {
    no: 'E.02',
    title: 'Artificial Intelligence',
    tone: 'yellow',
    icon: 'spark',
    status: 'LEARNING',
    text: 'How models learn from data and where they fit into real tools.',
  },
  {
    no: 'E.03',
    title: 'Robotics',
    tone: 'green',
    icon: 'bot',
    status: 'EXPLORING',
    text: 'How code turns into motion — sensing, planning and controlling machines.',
  },
  {
    no: 'E.04',
    title: 'Embedded Systems',
    tone: 'coral',
    icon: 'cpu',
    status: 'LEARNING',
    text: 'Software meeting hardware under tight constraints, close to the metal.',
  },
  {
    no: 'E.05',
    title: 'Electronics',
    tone: 'yellow',
    icon: 'circuit',
    status: 'EXPLORING',
    text: 'Circuits, components and the physical layer underneath every device.',
  },
  {
    no: 'E.06',
    title: 'Physics',
    tone: 'blue',
    icon: 'atom',
    status: 'EXPLORING',
    text: 'The principles that explain why machines — and the world — behave the way they do.',
  },
  {
    no: 'E.07',
    title: 'Mathematics',
    tone: 'green',
    icon: 'sigma',
    status: 'LEARNING',
    text: 'The language behind algorithms, proofs and structured problem solving.',
  },
  {
    no: 'E.08',
    title: 'Systems Programming',
    tone: 'coral',
    icon: 'terminal',
    status: 'LEARNING',
    text: 'Working closer to the operating system — memory, processes and low-level C.',
  },
  {
    no: 'E.09',
    title: 'Linux Infrastructure',
    tone: 'yellow',
    icon: 'server',
    status: 'EXPLORING',
    text: 'Servers, services and networks — learned by running my own home server.',
  },
];

export const journeyLog = [
  { no: '00', label: 'THE STARTING POINT', href: '#top' },
  { no: '01', label: 'LINUX', href: '#journey' },
  { no: '02', label: 'WEB DEVELOPMENT', href: '#web' },
  { no: '03', label: 'BLOCKSORT', href: '#projects' },
  { no: '04', label: 'HOME SERVER', href: '#infrastructure' },
  { no: '05', label: 'WHAT I’M EXPLORING', href: '#about' },
  { no: '06', label: 'THE NEXT CHAPTER', href: '#contact' },
];
