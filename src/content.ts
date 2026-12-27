export type Link = { label: string; url: string }
export type Project = {
  slug: string
  name: string
  year: string
  summary: string
  tools: string[]
  cover: { src: string; small?: string; alt: string }
  story: { heading: string; text: string }[]
  links?: Link[]
}

export type Portfolio = {
  name: string
  role: string
  introduction: string
  availability?: { text: string; open: boolean }
  email: string
  location: string
  timeZone: string
  resumeUrl?: string
  links: Link[]
  projects: Project[]
  experience: { company: string; position: string; period: string; details: string }[]
  about: string[]
  education?: string
  skills: { group: string; items: string[] }[]
  contact: { heading: string; message: string }
  labels: {
    projects: string; experience: string; about: string; contact: string
    browse: string; resume: string; workHeading: string; tools: string
    next: string; back: string; home: string; print: string
    copy: string; copied: string; top: string; skip: string
    list: string; grid: string; theme: string; menu: string
    viewArtwork: string; closeArtwork: string
    assemble: string; expand: string; spacing: string; illustration: string
  }
}
