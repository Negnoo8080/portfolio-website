/**
 * All the words on the site live in this file.
 * Edit the text between the quotes, save, and the page updates.
 */

export type Link = { label: string; href: string; download?: boolean };

const resume = "/Negin_Noorinasab_Resume.pdf"; // file in the /public folder
/** Public version of the co-op presentation. Set to null to hide its link. */
const presentation: string | null = "/Negin_Noorinasab_Coop_Presentation.pdf";
const email = "neginnoorin4@gmail.com";
const github = "https://github.com/Negnoo8080";
const linkedin = "https://www.linkedin.com/in/negin-noorinasab/";

export const site = {
  name: "Negin Noorinasab",
  title: "Negin Noorinasab, Software Developer",
  description:
    "Portfolio of Negin Noorinasab, a software development and network engineering student and full-stack developer, looking for a Summer 2027 co-op in the Greater Toronto Area, or remote.",
  contact: { label: "Contact", href: "#contact" } as Link,
};

/**
 * Your portrait. `first` is shown when the page opens. While you scroll, the head turns through the numbered
 * frames and ends on `last`. All files are in /public/portrait.
 */
export const portrait = {
  first: "/portrait/first.webp",
  last: "/portrait/last.webp",
  frames: Array.from({ length: 22 }, (_, i) => `/portrait/${String(i + 1).padStart(2, "0")}.webp`),
  width: 1024,
  height: 1536,
  alt: "Illustrated portrait of Negin Noorinasab in a cream blazer",
};

export const hero = {
  name: ["Negin", "Noorinasab"],
  tagline: ["Built in layers,", "designed with purpose,", "from blueprint to production."],
  intro:
    "Software development and network engineering student with a business mindset and a creative eye. Passionate about building software that solves real problems and moves the business forward. Seeking a Summer 2027 co-op in the Greater Toronto Area, or remote.",
  primary: { label: "View Projects", href: "#projects" } as Link,
  secondary: { label: "Download Résumé", href: resume, download: true } as Link,
};

export const about = {
  id: "about",
  nav: "About",
  headline: ["Every detail has a reason."],
  paragraphs: [
    "I study Computer Systems Technology – Software Development and Network Engineering at Sheridan College, and I work as a full-stack developer intern at Cloud2 Software.",
    "My background is in architecture and interior decorating, where I learned to work step by step, think in layers, respect hierarchy and care about every detail. A well-designed space suits the people who use it: their taste, their comfort and their safety. Every choice has a reason behind it, and I build software the same way.",
    "I then moved into business operations and administration, where I worked with stakeholders, managed deadlines and documents, and coordinated projects from start to finish. I followed the market closely to help my team stay ahead of its competitors, and I stepped in to solve its technical and IT problems.",
    "Home staging design was also part of that role, and it showed me how persuasive good design can be. A well-staged home helps a buyer say yes, but it still has to work as a home. I want my software to do both: win people over and help them reach their goals.",
    "Together, these experiences make me a developer who understands the code, the people who use it and the business behind it. I’m looking for a Summer 2027 software development co-op in the Greater Toronto Area, or remote, and I’m open to tech roles that connect engineering with business. If your team needs someone who can do both,",
  ],
  /** Finishes the last paragraph and links to Contact. */
  invite: { label: "I would love to hear from you.", href: "#contact" } as Link,
  facts: [
    { label: "Available", value: "Summer 2027 co-op, from May" },
    { label: "Based in", value: "Greater Toronto Area, open to remote" },
    { label: "Languages", value: "English and Farsi" },
  ],
};

export const experience = {
  id: "experience",
  nav: "Experience",
  jobs: [
    {
      label: "Experience · Software",
      role: "Full-Stack Software Developer Intern",
      company: "Cloud2 Software Inc.",
      when: "September 2026 to Present",
      points: [
        "Work on a digital asset management platform, across its React and TypeScript front end and Java microservices.",
        "Turn Figma designs into responsive, accessible interfaces, including work on a new advanced search menu.",
        "Build back-end features with Java, MongoDB and OpenSearch, such as searchable file details and metadata.",
        "Debug and fix production issues, and write automated tests with JUnit, Jest and Playwright.",
        "Use Claude AI to support the team’s productivity, code reviews and testing, and verify the results before anything is merged.",
        "Split a large feature into clear tickets and review teammates’ code. 14 of my own pull requests are merged, through Jenkins and SonarQube checks.",
      ],
    },
    {
      label: "Experience · Business",
      role: "Real Estate Operations and Administration Assistant | Home Staging Designer",
      company: "Century 21 Heritage Group Ltd.",
      when: "June 2023 to Present",
      points: [
        "Run daily operations for residential, commercial, and business purchase and sale transactions, from start to finish.",
        "Coordinate clients, property owners, business owners, mortgage brokers, lawyers and other stakeholders, and keep conditions and deadlines on track.",
        "Prepare transaction paperwork and compliance records, and audit property records for accuracy.",
        "Create presentations, social media content and marketing materials.",
        "Design home staging that helps buyers connect with a property.",
        "Solve simple day-to-day technical and IT problems for the team.",
      ],
    },
  ],
};

export const ai = {
  id: "ai",
  nav: "AI & Automation",
  headline: ["AI in the workflow.", "Judgment in charge."],
  principles: [
    { title: "Context Engineering", text: "AI is only as good as the context behind it. Clear goals, constraints and project knowledge turn generic answers into useful work." },
    { title: "Agentic Development", text: "AI is moving from answering questions to completing multi-step tasks. Directing agents through real codebases is becoming a core engineering skill." },
    { title: "Workflow Automation", text: "Repeated work should run as a system. Reusable skills and automated workflows give teams more time for the problems that need real thinking." },
    { title: "Human Verification", text: "Faster output makes review more important, not less. Testing, code review and accountability turn AI speed into software people can trust." },
  ],
  practice: { label: "In practice", text: "Claude Code for development, testing and code review, and custom AI skills for recurring work." },
};

export const projects = {
  id: "projects",
  nav: "Projects",
  headline: ["Things", "I’ve built."],
  intro: "Course projects from Sheridan College. The code for each one is on GitHub.",
  items: [
    {
      title: "AWS Cloud Labs",
      text: "A Linux web server on EC2, a custom VPC with public and private subnets, and S3 files shared through a bucket policy.",
      tech: "AWS EC2, VPC, S3, Linux",
      href: `${github}/aws-cloud-labs`,
    },
    {
      title: "Loan Approval API",
      text: "A machine learning model I trained and put behind a Flask REST API that takes applicant data and returns a prediction.",
      tech: "Python, Scikit-Learn, Pandas, Flask",
      href: `${github}/ml-projects`,
    },
    {
      title: "Spring Boot Apps and REST API",
      text: "Three Java apps that go from hand-written SQL to JPA to a REST API with validation, error handling and Swagger docs.",
      tech: "Java, Spring Boot, JPA, Swagger",
      href: `${github}/enterprise-java-spring-boot`,
    },
    {
      title: "Next.js Student Manager",
      text: "A front end for an existing student API: list, add, edit and delete records, with form validation and clear loading and error messages.",
      tech: "Next.js, React, TypeScript, TanStack Query, zod",
      href: `${github}/react-typescript-web-apps`,
    },
  ],
  more: { label: "All projects on GitHub", href: `${github}?tab=repositories` } as Link,
};

/** The dashboard card. Every number here is real: keep it that way when you edit. */
export const dashboard = {
  id: "skills",
  nav: "Skills & Education",
  title: "Skills and education",
  links: [
    { label: "Résumé", href: resume, download: true, icon: "file" },
    { label: "Email", href: `mailto:${email}`, icon: "mail" },
    { label: "LinkedIn", href: linkedin, icon: "person" },
    { label: "GitHub", href: github, icon: "code" },
    ...(presentation ? [{ label: "Co-op Presentation", href: presentation, icon: "slides" }] : []),
  ],
  numbers: [
    { label: "Pull requests merged", value: "14", unit: "at Cloud2" },
    { label: "Projects and labs", value: "30", unit: "on GitHub" },
    { label: "Business operations", value: "3.5+", unit: "years" },
    { label: "Graduation", value: "Dec 2028", unit: "expected" },
  ],
  status: "Open to co-op",
  next: { label: "Next co-op term", detail: "from May", value: "Summer 2027", action: { label: "Email Me", href: `mailto:${email}` } as Link },
  /** The gold steps. They light up one by one while you scroll. */
  flow: {
    title: "From idea to production",
    note: "The tools I use at each step",
    steps: [
      { name: "Design", tools: ["Figma"] },
      { name: "Build", tools: ["React", "TypeScript", "Java"] },
      { name: "Test", tools: ["JUnit", "Jest", "Playwright"] },
      { name: "Review", tools: ["GitHub", "SonarQube"] },
      { name: "Deliver", tools: ["Docker", "Jenkins"] },
    ],
  },
  education: {
    title: "Education and certificates",
    items: [
      { name: "Computer Systems Technology", by: "Software Development and Network Engineering, Sheridan College", when: "Dec 2028" },
      { name: "AI Fluency: Framework and Foundations", by: "Anthropic certificate (Claude Academy)", when: "Dec 2026" },
      { name: "Google Cloud Computing Foundations", by: "Google Cloud certificate", when: "Dec 2026" },
      { name: "Introduction to Generative AI", by: "Google Cloud certificate", when: "Nov 2026" },
      { name: "Google Associate Cloud Engineer", by: "Google Cloud certification", when: "In progress" },
    ],
  },
  skills: {
    title: "Skills",
    groups: [
      { label: "Languages", items: ["TypeScript", "JavaScript", "Java", "Python", "SQL"], icon: "code" },
      { label: "Frameworks", items: ["React", "Next.js", "Spring Boot", "Express", "Quarkus"], icon: "window" },
      { label: "APIs and data", items: ["REST APIs", "MongoDB"], icon: "data" },
      { label: "Delivery", items: ["Git", "GitHub", "Docker", "CI/CD"], icon: "cycle" },
    ],
  },
};

export const contact = {
  id: "contact",
  available: "Available May 2027 · Greater Toronto Area or remote",
  headline: ["Your next project deserves", "someone who cares."],
  second: "Good software starts with the right team.",
  intro: "I am looking for a team where I can learn quickly, contribute fully and grow. If you are hiring for Summer 2027, I would be pleased to hear from you.",
  primary: { label: "Start a Conversation", href: `mailto:${email}` } as Link,
  secondary: hero.secondary,
  links: [
    { label: email, href: `mailto:${email}` },
    { label: "LinkedIn", href: linkedin },
    { label: "GitHub", href: github },
  ] as Link[],
};

/** Menu order. "Contact" is the button at the end of the menu. */
export const menu: Link[] = [about, experience, ai, projects, dashboard].map((s) => ({ label: s.nav, href: `#${s.id}` }));
