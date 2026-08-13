import { describe, expect, it } from 'vitest'
import { contentTypes } from '@/db/schema'
import { decodeForm, encodeField, encodeLocalized, fieldsFor } from './form-model'
import { contentTypeDefinitions, definitionBySegment, projectionOf } from './registry'

/**
 * The schema-derived editor.
 *
 * The failure these guard against is silent and slow: a field is added to a
 * content schema, the editor does not grow a control for it, and nobody
 * notices for months because nothing errors — the field simply cannot be
 * edited. So the tests assert the DERIVATION, not a snapshot of today's forms.
 */

describe('field derivation', () => {
  it('produces a field for every editable key of every content type', () => {
    for (const type of contentTypes) {
      const shape = (contentTypeDefinitions[type].schema as unknown as { shape: Record<string, unknown> }).shape
      const editable = Object.keys(shape).filter(
        (key) => key !== 'provenance' && key !== 'provenanceNote',
      )

      expect(fieldsFor(type).map((field) => field.name), type).toEqual(editable)
    }
  })

  it('excludes provenance, which has its own audited action', () => {
    for (const type of contentTypes) {
      const names = fieldsFor(type).map((field) => field.name)
      expect(names, type).not.toContain('provenance')
      expect(names, type).not.toContain('provenanceNote')
    }
  })

  it('gives every field a Vietnamese label rather than a raw identifier', () => {
    // A camelCase key leaking into the interface means somebody has to guess
    // what the box is for. Falling back to the key is deliberate — it is
    // visible, so it gets noticed and fixed — but none should be left.
    const untranslated: string[] = []
    for (const type of contentTypes) {
      for (const field of fieldsFor(type)) {
        if (field.label === field.name) untranslated.push(`${type}.${field.name}`)
      }
    }
    expect(untranslated).toEqual([])
  })

  it('classifies the localized, list and scalar shapes correctly', () => {
    const byName = Object.fromEntries(fieldsFor('teacher').map((f) => [f.name, f]))

    expect(byName.name!.kind).toBe('text')
    expect(byName.role!.kind).toBe('localizedText')
    expect(byName.bio!.kind).toBe('localizedTextarea')
    expect(byName.credentials!.kind).toBe('list')
    expect(byName.specialties!.kind).toBe('localizedList')
    expect(byName.yearsTeaching!.kind).toBe('number')
    expect(byName.programIds!.kind).toBe('referenceList')
    expect(byName.bioLong!.kind).toBe('localizedList')
  })

  it('routes id fields to a picker of the type they actually point at', () => {
    const article = Object.fromEntries(fieldsFor('article').map((f) => [f.name, f]))
    // `authorId` names a teacher, which no naming convention would reveal.
    expect(article.authorId!.kind).toBe('reference')
    expect(article.authorId!.referenceType).toBe('teacher')

    const course = Object.fromEntries(fieldsFor('course').map((f) => [f.name, f]))
    expect(course.programId!.referenceType).toBe('program')
    expect(course.teacherIds!.kind).toBe('referenceList')
    expect(course.teacherIds!.referenceType).toBe('teacher')
  })

  it('offers the real options for an enum', () => {
    const status = fieldsFor('course').find((f) => f.name === 'status')
    expect(status?.kind).toBe('enum')
    expect(status?.options?.map((o) => o.value).sort()).toEqual([
      'active',
      'coming_soon',
      'in_development',
      'interest_only',
    ])
  })

  it('marks optional fields optional', () => {
    const byName = Object.fromEntries(fieldsFor('teacher').map((f) => [f.name, f]))
    expect(byName.name!.required).toBe(true)
    expect(byName.yearsTeaching!.required).toBe(false)
    expect(byName.photo!.required).toBe(false)
  })

  it('falls back to a structured editor only for genuinely nested shapes', () => {
    // Documented as a deliberate limitation rather than a feature — see the
    // note in form-model.ts. This test pins WHICH fields are affected, so the
    // set cannot quietly grow.
    const structured: string[] = []
    for (const type of contentTypes) {
      for (const field of fieldsFor(type)) {
        if (field.kind === 'structured') structured.push(`${type}.${field.name}`)
      }
    }

    expect(structured.sort()).toEqual([
      // Repeating groups of localized text. Each would need a bespoke
      // add/remove/reorder editor; they are written once and edited rarely.
      'area.approach',
      'course.curriculum',
      'pathway.stages',
      'program.audiences',
      'program.service',
      // A discriminated union — "contact for pricing" or a currency range —
      // which needs a control that changes shape with the selected mode.
      'course.tuition',
    ].sort())
  })

  it('gives SEO and delivery modes real controls rather than a JSON box', () => {
    // Both are named in the brief as things staff must manage, and both would
    // otherwise have fallen through to `structured`.
    const course = Object.fromEntries(fieldsFor('course').map((f) => [f.name, f]))
    expect(course.seo!.kind).toBe('seo')
    expect(course.delivery!.kind).toBe('enumList')
    expect(course.delivery!.options?.map((o) => o.value).sort()).toEqual([
      'hybrid',
      'in-person',
      'online',
    ])
  })

  it('treats a localized slug as a pair of text inputs', () => {
    for (const type of contentTypes) {
      const slug = fieldsFor(type).find((f) => f.name === 'slug')
      if (slug) expect(slug.kind, type).toBe('localizedText')
    }
  })
})

describe('form decoding', () => {
  const form = (entries: [string, string][]) => {
    const data = new FormData()
    for (const [key, value] of entries) data.append(key, value)
    return data
  }

  it('reads a localized pair back into the shape the schema expects', () => {
    const body = decodeForm(
      'teacher',
      form([
        ['id', 'gv-a'],
        ['name', 'Nguyễn A'],
        ['role.vi', 'Giảng viên'],
        ['role.en', 'Instructor'],
        ['bio.vi', 'Tiểu sử'],
        ['bio.en', 'Bio'],
        ['credentials', 'CELTA\nDELTA'],
        ['specialties.vi', 'Giao tiếp\nPhát âm'],
        ['specialties.en', 'Speaking\nPronunciation'],
      ]),
    )

    expect(body.role).toEqual({ vi: 'Giảng viên', en: 'Instructor' })
    expect(body.credentials).toEqual(['CELTA', 'DELTA'])
    expect(body.specialties).toEqual({
      vi: ['Giao tiếp', 'Phát âm'],
      en: ['Speaking', 'Pronunciation'],
    })
  })

  it('drops blank lines from a list rather than storing empty entries', () => {
    // Typing a list into a textarea leaves a trailing newline almost every
    // time; storing it as an empty credential would render a blank chip.
    const body = decodeForm(
      'teacher',
      form([
        ['id', 'gv-a'],
        ['name', 'A'],
        ['credentials', 'CELTA\n\n  \nDELTA\n'],
      ]),
    )
    expect(body.credentials).toEqual(['CELTA', 'DELTA'])
  })

  it('collects a multi-checkbox relation into an array', () => {
    const data = new FormData()
    data.append('id', 'gv-a')
    data.append('name', 'A')
    data.append('programIds', 'english')
    data.append('programIds', 'chinese')

    expect(decodeForm('teacher', data).programIds).toEqual(['english', 'chinese'])
  })

  it('treats an unchecked relation as an empty array, not as missing', () => {
    // The distinction matters: `undefined` would leave the previous teachers
    // attached, so unticking every box would appear to do nothing.
    const body = decodeForm('teacher', form([['id', 'gv-a'], ['name', 'A']]))
    expect(body.programIds).toEqual([])
  })

  it('converts a number field to a number', () => {
    const body = decodeForm(
      'teacher',
      form([['id', 'gv-a'], ['name', 'A'], ['yearsTeaching', '9']]),
    )
    expect(body.yearsTeaching).toBe(9)
  })

  it('leaves invalid JSON as a string so the schema reports it against the right field', () => {
    // Throwing here would lose every other edit on the page; passing the raw
    // string through makes Zod say "expected object, received string" at
    // `curriculum`, which the editor shows beside that box.
    const body = decodeForm('course', form([['id', 'c'], ['curriculum', '{not json']]))
    expect(body.curriculum).toBe('{not json')
  })

  it('round-trips a document through encode and decode unchanged', () => {
    const original = {
      id: 'gv-round',
      name: 'Trần Đại',
      role: { vi: 'Giảng viên', en: 'Instructor' },
      credentials: ['CELTA', 'MA TESOL'],
      bio: { vi: 'Ngắn', en: 'Short' },
      specialties: { vi: ['A', 'B'], en: ['C', 'D'] },
      programIds: ['english'],
      yearsTeaching: 9,
    }

    const data = new FormData()
    for (const field of fieldsFor('teacher')) {
      const value = (original as Record<string, unknown>)[field.name]
      if (value === undefined) continue

      if (field.kind.startsWith('localized')) {
        data.append(`${field.name}.vi`, encodeLocalized(field, value, 'vi'))
        data.append(`${field.name}.en`, encodeLocalized(field, value, 'en'))
      } else if (field.kind === 'referenceList') {
        for (const id of value as string[]) data.append(field.name, id)
      } else {
        data.append(field.name, encodeField(field, value))
      }
    }

    const decoded = decodeForm('teacher', data)
    for (const [key, value] of Object.entries(original)) {
      expect(decoded[key], key).toEqual(value)
    }
  })
})

describe('registry', () => {
  it('resolves every type by its URL segment, uniquely', () => {
    const segments = Object.values(contentTypeDefinitions).map((d) => d.segment)
    expect(new Set(segments).size).toBe(segments.length)

    for (const definition of Object.values(contentTypeDefinitions)) {
      expect(definitionBySegment(definition.segment)?.type).toBe(definition.type)
    }
  })

  it('returns nothing for an unknown segment', () => {
    expect(definitionBySegment('../../etc/passwd')).toBeUndefined()
    expect(definitionBySegment('nope')).toBeUndefined()
  })

  it('covers every content type in the database vocabulary', () => {
    // Adding a type to the schema without registering it would make it
    // invisible in the admin and unreachable to an editor.
    expect(Object.keys(contentTypeDefinitions).sort()).toEqual([...contentTypes].sort())
  })

  it('only points references at types that exist', () => {
    for (const definition of Object.values(contentTypeDefinitions)) {
      for (const reference of definition.references) {
        expect(contentTypes, `${definition.type} → ${reference}`).toContain(reference)
      }
    }
  })

  it('gives every type at least one list column, so a list is never blank', () => {
    for (const definition of Object.values(contentTypeDefinitions)) {
      expect(definition.listColumns.length, definition.type).toBeGreaterThan(0)
    }
  })

  it('lifts slug and order out of a document body consistently', () => {
    expect(projectionOf({ slug: { vi: 'a', en: 'b' }, order: 3 })).toEqual({
      slugVi: 'a',
      slugEn: 'b',
      sortOrder: 3,
    })
    // Types with no slug or order — FAQs, teachers — must not blow up.
    expect(projectionOf({})).toEqual({ slugVi: null, slugEn: null, sortOrder: 0 })
  })

  it('declares hasSlug exactly for the types that carry one', () => {
    for (const definition of Object.values(contentTypeDefinitions)) {
      const shape = (definition.schema as unknown as { shape: Record<string, unknown> }).shape
      expect(definition.hasSlug, definition.type).toBe('slug' in shape)
    }
  })
})
