/**
 * Expected values for the portfolio site.
 * Keep test data here so specs stay readable and a content change is a one-line fix.
 */
const navLinks = [
  { text: 'Experience', href: '#experience', sectionId: 'experience', heading: 'Professional Experience' },
  { text: 'Skills', href: '#skills', sectionId: 'skills', heading: 'Technical Skills' },
  { text: 'Certs', href: '#certifications', sectionId: 'certifications', heading: 'Certifications & Learning' },
  { text: 'Education', href: '#education', sectionId: 'education', heading: 'Education & Background' },
  { text: 'Contact', href: '#contact', sectionId: 'contact', heading: null }, // #contact is the contact strip, it has no heading
];

const brand = {
  name: 'Vidyullatha Pesaru',
  href: '#',
  pageTitle: 'Vidyullatha Pesaru — Senior QA Engineer',
};

const contact = {
  phone: '(737) 235-6759',
  phoneHref: 'tel:7372356759',
  location: 'United States',
  linkedInText: 'linkedin.com/in/vidyullathapesaru',
  linkedInUrl: 'https://www.linkedin.com/in/vidyullathapesaru',
};

/** Inputs for negative scenarios. */
const invalid = {
  hash: '#no-such-section',
  path: 'this-page-does-not-exist/',
  notFoundStatus: 404,
};

module.exports = { navLinks, brand, contact, invalid };
