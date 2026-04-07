export interface Profile {
  id: string
  name: string | null
  role: string | null
  description: string | null
  photo_url: string | null
  cv_url: string | null
  email: string | null
  github_url: string | null
  linkedin_url: string | null
  instagram_url: string | null
}

export interface Education {
  id: string
  university_name: string | null
  gpa: number | null
  start_year: number | null
  end_year: number | null
  program_studi: string | null
}

export interface Organization {
  id: string
  name: string | null
  role: string | null
  start_date: string | null
  end_date: string | null
}

export interface Skill {
  id: string
  name: string | null
  icon_url: string | null
  category: string | null
}

export interface Project {
  id: string
  name: string | null
  short_description: string | null
  long_description: string | null
  github_url: string | null
  live_url: string | null
  image_url: string | null
  is_featured: boolean | null
  project_tech_stack?: { skills: Skill | null }[]
}

export interface Experience {
  id: string
  company_name: string | null
  role: string | null
  start_date: string | null
  end_date: string | null
  description: string | null
  highlights?: string[] | null
  image_url: string | null
}

export interface Certificate {
  id: string
  name: string | null
  issuer: string | null
  date: string | null
  image_url: string | null
  credential_url: string | null
  description: string | null
}

export interface Contact {
  id: string
  name: string | null
  email: string | null
  message: string | null
  created_at: string | null
}
