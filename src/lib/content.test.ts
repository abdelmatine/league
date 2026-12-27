import { describe, expect, it } from 'vitest'
import { profile } from '../content/profile'
import { projects } from '../content/projects'
import { LANES, tech } from '../content/tech'
import { creditLines, lanes, lanesCovered, mainsByUsage, projectsUsing, shownProjects, techById, techCount } from './content'

describe('content data', () => {
  it('has unique slugs and tech ids, and every stack id is a known tech', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
    expect(new Set(tech.map((t) => t.id)).size).toBe(tech.length)
    expect(projects.flatMap((p) => p.stack).filter((id) => !techById(id))).toEqual([])
  })

  it('follows the logo policy: 3D only for Angular and JS, no logo file for name-only marks', () => {
    expect(tech.filter((t) => t.policy === 'extrude').map((t) => t.id)).toEqual(['angular', 'javascript'])
    expect(tech.filter((t) => t.policy === 'name' && t.logo).map((t) => t.id)).toEqual([])
    expect(tech.filter((t) => t.policy === 'name').map((t) => t.id).sort()).toEqual(['c', 'cpp', 'docker', 'ionic', 'java', 'postgresql', 'prisma', 'qt', 'react', 'react-native', 'spring-boot', 'tailwind'])
  })

  it('gives every shown project facts and somewhere to go', () => {
    const weak = shownProjects().filter((p) => p.tag.length > 28 || p.built.length < 3 || !(p.link ?? p.repo)?.startsWith('https://'))
    expect(weak.map((p) => p.slug)).toEqual([])
  })

  it('points each main at a tech of its own lane', () => {
    for (const [lane, id] of Object.entries(profile.mains)) expect({ lane, techLane: techById(id)?.lane }).toEqual({ lane, techLane: lane })
  })
})

describe('content helpers', () => {
  it('hides drafts', () => {
    const shown = shownProjects()
    expect(shown).toHaveLength(8)
    expect(shown.map((p) => p.slug)).not.toEqual(expect.arrayContaining(['mono', 'e-commerce', 'e-books']))
  })

  it('counts shown projects per tech and technologies', () => {
    expect(projectsUsing('nextjs')).toHaveLength(4)
    expect(projectsUsing('spring-boot')).toHaveLength(0)
    expect(techCount()).toBe(22)
  })

  it('orders mains by usage', () => {
    expect(mainsByUsage().map((m) => [m.tech.id, m.count])).toEqual([
      ['typescript', 5],
      ['nextjs', 4],
      ['postgresql', 3],
      ['nestjs', 2],
      ['ionic', 1],
    ])
  })

  it('groups every tech into exactly one lane, in lane order', () => {
    const groups = lanes()
    expect(groups.map((g) => g.lane)).toEqual(Object.keys(LANES))
    expect(groups.flatMap((g) => g.techs)).toHaveLength(tech.length)
  })

  it('counts covered lanes and dedupes credit lines', () => {
    expect(lanesCovered()).toBe(5)
    const lines = creditLines()
    expect(new Set(lines).size).toBe(lines.length)
    expect(lines.filter((l) => l.includes('Meta Platforms'))).toHaveLength(1)
  })
})
