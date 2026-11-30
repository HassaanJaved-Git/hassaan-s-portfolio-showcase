// Single source of truth for personal links and project data.
export const profile = {
  name: "Hassaan Javed",
  email: "hassaanjaved1432@gmail.com",
  github: "https://github.com/HassaanJaved-Git",
  linkedin: "https://www.linkedin.com/in/m-hassaan-javed/",
  cv: "/Hassaan_Javed_MERN_Stack.pdf",
};

const IOS_APP_STORE_ID = import.meta.env.VITE_IOS_APP_STORE_ID ?? "6783627862";
const ANDROID_PACKAGE_ID = import.meta.env.VITE_ANDROID_PACKAGE_ID ?? "com.dentment.app";

export type ProjectLink = { label: string; href: string };

export type Project = {
  id: string;
  title: string;
  /** i18n key for the one-line kind, e.g. "Web platform" */
  kindKey: string;
  /** i18n key for the description */
  descriptionKey: string;
  stack: string[];
  /** which 3D device shows the screen */
  device: "browser" | "phone";
  /** still screenshot: the device screen outside this project's turn, and the mobile fallback */
  screen: string;
  /** tall full-page capture that scrolls inside the browser while this project is on screen */
  scroll?: string;
  /** several app screens the phone steps through while this project is on screen */
  screens?: string[];
  live?: boolean;
  /** i18n key for a caption shown with the visual (e.g. concept renders) */
  visualNoteKey?: string;
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    id: "dentment-web",
    title: "DentMent",
    kindKey: "work.kinds.dentmentWeb",
    descriptionKey: "work.descriptions.dentmentWeb",
    stack: ["Next.js", "React"],
    device: "browser",
    screen: "/work/dentment-web.png",
    scroll: "/work/dentment-scroll.jpg",
    live: true,
    links: [{ label: "dent-ment.com", href: "https://dent-ment.com" }],
  },
  {
    id: "dentment-app",
    title: "DentMent App",
    kindKey: "work.kinds.dentmentApp",
    descriptionKey: "work.descriptions.dentmentApp",
    stack: ["React Native", "iOS", "Android"],
    device: "phone",
    screen: "/work/dentment-app-1.jpg",
    screens: ["/work/dentment-app-1.jpg", "/work/dentment-app-2.jpg", "/work/dentment-app-3.jpg"],
    live: true,
    links: [
      { label: "App Store", href: `https://apps.apple.com/app/id${IOS_APP_STORE_ID}` },
      { label: "Google Play", href: `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_ID}` },
    ],
  },
  {
    id: "emilia",
    title: "Emilia Dental Studio",
    kindKey: "work.kinds.emilia",
    descriptionKey: "work.descriptions.emilia",
    stack: ["WordPress", "Custom theme", "Elementor"],
    device: "browser",
    screen: "/work/emilia-web.jpg",
    scroll: "/work/emilia-scroll.jpg",
    live: true,
    links: [{ label: "emiliadental.com", href: "https://emiliadental.com" }],
  },
  {
    id: "easyturf",
    title: "EasyTurf",
    kindKey: "work.kinds.easyturf",
    descriptionKey: "work.descriptions.easyturf",
    stack: ["React", "Tailwind"],
    device: "browser",
    screen: "/work/easyturf.jpg",
    visualNoteKey: "work.visualNote",
    live: true,
    links: [
      { label: "Live site", href: "https://easyturf.onrender.com" },
      { label: "Source", href: "https://github.com/HassaanJaved-Git/EasyTurf" },
    ],
  },
];

/** The stack, top to bottom: each layer is one plate of the 3D stack in the skills section. */
export const capabilities = [
  { code: "UI", titleKey: "skills.groups.web", items: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
  { code: "APP", titleKey: "skills.groups.mobile", items: ["React Native", "iOS & Android", "App Store & Play releases"] },
  { code: "CMS", titleKey: "skills.groups.cms", items: ["WordPress", "Custom themes", "Elementor"] },
  { code: "API", titleKey: "skills.groups.backend", items: ["Node.js", "Express", "REST APIs", "MongoDB"] },
  { code: "OPS", titleKey: "skills.groups.shipping", items: ["Git & GitHub", "Postman", "Vercel · Netlify · Render"] },
];
