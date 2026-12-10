// Board of Directors and Executive Management with their verbatim Vision statements for Virnobyte Private Limited.

export interface Leader {
  slug: string;
  group: 'board' | 'executive';
  name: string;
  role: string;
  area: string;
  founder: boolean;
  initials: string;
  vision: string[];
}

export const BOARD_OF_DIRECTORS: Leader[] = [
  {
    slug: 'saurabh-virnodkar',
    group: 'board',
    name: 'Mr. Saurabh Virnodkar',
    role: 'Director – Technology & Infrastructure',
    area: 'Technology & Infrastructure',
    founder: true,
    initials: 'SV',
    vision: [
      'Virnobyte’s vision is to establish a technology-driven organization recognized for delivering resilient, secure, scalable, and future-ready IT solutions to businesses of all sizes.',
      'We are committed to continuously expanding our capabilities across IT infrastructure, enterprise hardware, networking, cybersecurity, cloud computing, data backup and recovery, systems integration, and technical support, enabling our clients to operate with greater efficiency, resilience, and confidence.',
      'At Virnobyte, technology is regarded as a strategic business enabler—addressing complex operational challenges, enhancing productivity, minimizing downtime, strengthening security, and supporting sustainable long-term growth. Our approach is centred on adopting advanced and emerging technologies while maintaining rigorous standards of quality, reliability, innovation, security, and service excellence.',
      'As Virnobyte continues to expand, the organization will strategically invest in advanced technical capabilities, skilled professionals, streamlined service delivery frameworks, robust infrastructure, and emerging technologies. The long-term objective is to establish Virnobyte as a trusted technology partner for businesses across India, delivering measurable value and supporting their ongoing digital transformation.',
    ],
  },
  {
    slug: 'aditya-karad',
    group: 'board',
    name: 'Mr. Aditya Karad',
    role: 'Director – Business Resources',
    area: 'Business Resources',
    founder: true,
    initials: 'AK',
    vision: [
      'Virnobyte’s vision is to establish a strategically resource-driven, operationally efficient, competitive, and resilient organization supported by dependable business resources, strong commercial partnerships, and sustainable procurement practices.',
      'The organization is committed to developing comprehensive resource management frameworks, reliable vendor and supplier networks, efficient procurement systems, strategic sourcing capabilities, structured inventory management, and effective resource allocation that support operational excellence and long-term business growth.',
      'At Virnobyte, effective business resource management is regarded as a fundamental pillar of organizational strength and competitive advantage. By establishing strategic relationships with manufacturers, distributors, suppliers, and industry partners, optimizing procurement processes, maintaining rigorous product quality standards, and ensuring the timely availability of essential business resources, we aim to enhance operational efficiency and deliver consistent value to customers and stakeholders.',
      'As Virnobyte continues to expand, the focus will remain on strengthening supply chain capabilities, developing strategic vendor partnerships, enhancing procurement efficiency, expanding resource availability, and building a robust business resource ecosystem. The long-term objective is to support responsible nationwide expansion, strengthen organizational capabilities, and establish a sustainable foundation for Virnobyte’s growth within India’s technology and IT infrastructure industry.',
    ],
  },
  {
    slug: 'sagar-bansode',
    group: 'board',
    name: 'Mr. Sagar Bansode',
    role: 'Director – Human Resources & Corporate Affairs',
    area: 'Human Resources & Corporate Affairs',
    founder: true,
    initials: 'SB',
    vision: [
      'Virnobyte’s vision is to cultivate a professional, disciplined, people-centric, and well-governed organization where employees are empowered to develop, perform at a high level, and contribute with confidence and accountability.',
      'The organization is committed to establishing robust human resources frameworks, transparent workplace policies, efficient administrative systems, structured employee development programs, effective legal coordination, and a positive organizational culture that supports both workforce excellence and sustainable business growth.',
      'At Virnobyte, people are recognized as a critical foundation of organizational strength. By attracting capable talent, fostering continuous professional development, maintaining equitable and transparent employment practices, and ensuring efficient administrative operations, we aim to build a dependable, engaged, and high-performing workforce.',
      'As Virnobyte continues to expand, the focus will remain on strengthening organizational structure, employee engagement, workforce governance, compliance processes, internal administration, and cross-functional coordination to support responsible, scalable, and sustainable growth.',
    ],
  },
];

export const EXECUTIVE_MANAGEMENT: Leader[] = [
  {
    slug: 'shubham-virnodkar',
    group: 'executive',
    name: 'Mr. Shubham Virnodkar',
    role: 'Legal, Finance & Corporate Governance',
    area: 'Legal, Finance & Corporate Governance',
    founder: false,
    initials: 'SV',
    vision: [
      'Virnobyte’s vision is to build a financially resilient, legally compliant, transparent, and responsibly governed organization positioned for sustainable long-term growth.',
      'The organization is committed to maintaining rigorous financial discipline, strategic budgeting, accurate financial reporting, regulatory compliance, enterprise risk management, and sound corporate governance while supporting Virnobyte’s broader strategic objectives and expansion initiatives.',
      'At Virnobyte, strong financial stewardship, legal integrity, and governance excellence are regarded as fundamental pillars for establishing credibility and long-term trust with customers, employees, business partners, investors, regulators, and other key stakeholders.',
      'As Virnobyte continues to scale, the focus will remain on developing robust financial, legal, compliance, and governance frameworks that strengthen accountability, support informed executive decision-making, mitigate organizational risk, safeguard business interests, and enable responsible expansion into new markets and strategic opportunities.',
    ],
  },
  {
    slug: 'sandesh-autade',
    group: 'executive',
    name: 'Mr. Sandesh Autade',
    role: 'Client Acquisition & Business Development',
    area: 'Client Acquisition & Business Development',
    founder: false,
    initials: 'SA',
    vision: [
      'Virnobyte’s vision is to cultivate enduring business relationships by developing a comprehensive understanding of each client’s technology requirements and delivering reliable, cost-efficient, scalable, and business-focused IT solutions.',
      'Our objective extends beyond the delivery of products and services. We strive to establish Virnobyte as a strategic technology partner that supports clients through professional engagement, transparent communication, responsive technical assistance, and solutions aligned with their operational and commercial priorities.',
      'Virnobyte is committed to expanding its presence across the corporate, SME, and enterprise segments by strengthening client acquisition, strategic partnerships, service excellence, and long-term account relationships.',
      'As the organization continues to grow, we will further enhance our capabilities across IT hardware, networking infrastructure, Annual Maintenance Contract services, security solutions, software support, systems integration, and technology consulting. Our focus will remain on delivering sustainable business value, strengthening customer relationships, and creating mutually beneficial partnerships that contribute to long-term growth.',
    ],
  },
];

export const LEADERS: Leader[] = [...BOARD_OF_DIRECTORS, ...EXECUTIVE_MANAGEMENT];

export const COMPANY_VISION =
  'To become a trusted technology solutions company across India by delivering reliable IT services, innovative infrastructure solutions and long-term business value.';
