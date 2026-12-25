// Built-in defaults and navigation. Services, products, portfolio, team and contact details are
// managed in the admin dashboard; the values below are only the fallback if settings are not saved yet.
export const site = {
  name: 'DeMenta Technologies',
  tagline: 'Practical technology for schools, businesses and communities in Uganda.',
  contact: {
    // PLACEHOLDER: replace all of these with real details
    phone: '+256 700 000 000',
    whatsapp: '+256 700 000 000',
    email: 'info@example.com',
    address: 'Kampala, Uganda',
    hours: 'Mon to Sat, 8:00 am to 6:00 pm',
  },
  social: [
    // PLACEHOLDER links
    { label: 'Facebook', href: '#' },
    { label: 'X', href: '#' },
    { label: 'LinkedIn', href: '#' },
  ],
};

export const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/products', label: 'Products' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/team', label: 'Team' },
  { to: '/contact', label: 'Contact' },
];

export const statusLabel = { live: 'Live', beta: 'Beta', soon: 'Coming soon' };
