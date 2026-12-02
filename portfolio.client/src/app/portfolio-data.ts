export interface PortfolioProject {
  title: string;
  category: string;
  summary: string;
  metricValue: string;
  metricLabel: string;
}

export interface PortfolioExperience {
  company: string;
  jobTitle: string;
  period: string;
  summary: string;
}

export interface PortfolioDetails {
  fullName: string;
  roleTitle: string;
  location: string;
  summary: string;
  email: string;
  phone: string;
  totalExperienceYears: number;
  enterpriseApplicationsMaintained: number;
  skills: readonly string[];
  projects: readonly PortfolioProject[];
  experience: readonly PortfolioExperience[];
}

export const PORTFOLIO_PROFILE: PortfolioDetails = {
  fullName: 'Naveenraj G',
  roleTitle: 'Full-Stack Developer',
  location: 'Chennai, India',
  summary: 'Full-stack developer with 4+ years of experience building enterprise applications and REST APIs with C#/.NET and SQL Server.',
  email: 'naveenraj.02g@gmail.com',
  phone: '+919840012267',
  totalExperienceYears: 4,
  enterpriseApplicationsMaintained: 28,
  skills: [
    'C# / .NET',
    'Angular',
    'SQL Server',
    'REST APIs',
    'Azure',
    'Entity Framework Core',
    'JavaScript',
    'Git / GitHub',
  ],
  projects: [
    {
      title: 'Payroll Integration Pipelines',
      category: 'Payroll / Integration Automation',
      summary: 'Built and maintained C#/.NET payroll integrations with Entity Framework Core and Dapper across more than 25 enterprise client systems. Automated reconciliation and reporting workflows.',
      metricValue: '~40 hours',
      metricLabel: 'of manual work saved each week',
    },
    {
      title: 'Client Onboarding Sandbox',
      category: 'ASP.NET Core / REST APIs',
      summary: 'Developed sandbox APIs for client onboarding, helping integration teams validate their implementations sooner.',
      metricValue: '20 → 10 days',
      metricLabel: 'integration testing turnaround',
    },
    {
      title: 'Enterprise Modernization',
      category: '.NET Framework → .NET Core / .NET 6',
      summary: 'Migrated legacy enterprise applications to modern .NET platforms and reusable modular services.',
      metricValue: '8+',
      metricLabel: 'enterprise applications modernized',
    },
  ],
  experience: [
    {
      company: 'TeamLease RegTech',
      jobTitle: 'Associate Software Developer',
      period: 'Aug 2025 — Present',
      summary: 'Develop payroll integrations with C#/.NET, EF Core and Dapper across 25+ client systems. Automated reconciliation and reporting to save around 40 hours each week, improved batch processing by 40%, and built ASP.NET Core onboarding APIs that halved integration testing turnaround.',
    },
    {
      company: 'Cognizant Technology Solutions',
      jobTitle: 'Junior Software Engineer',
      period: 'Dec 2022 — Jul 2025',
      summary: 'Maintained 28 enterprise applications across 8 client accounts and built 100+ REST APIs for Angular, React and third-party consumers. Modernized 8+ .NET applications, reduced high-traffic query response time from 200ms to 110ms, and supported production releases with structured root-cause analysis.',
    },
  ],
};

/**
 * Hero avatar. `still` shows on load, on touch screens and for reduced motion.
 * `clip` is a short muted MP4 of the head turning from left (first frame) to right
 * (last frame) at an even speed with a static camera. It is never played: the cursor
 * scrubs it. If the clip is missing the still simply stays.
 */
export const HERO_AVATAR = {
  still: '/images/naveenraj-profile.jpg',
  clip: '/images/avatar-turn.mp4',
  alt: 'Portrait of Naveenraj G',
  /**
   * Focus mode: an accessory (headphones, glasses…) dropped onto the avatar while the
   * head locks on the visitor. Use a PNG with transparency (`blend: 'normal'`) or an
   * image on pure black (`blend: 'screen'`). Line it up with the clip's middle frame
   * using top/left/width, given as % of the portrait frame. The toggle stays hidden
   * until the image exists.
   */
  accessory: {
    src: '/images/avatar-focus.png',
    blend: 'normal' as 'normal' | 'screen',
    top: '-2%',
    left: '12%',
    width: '76%',
  },
} as const;
