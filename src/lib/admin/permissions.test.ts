import { describe, expect, it } from 'vitest'
import { adminRoles } from '@/db/schema'
import { can, canAll, permissions, permissionsFor, roleLabels } from './permissions'

/**
 * The permission matrix, asserted explicitly.
 *
 * This is written as a full grid rather than as spot checks, because the failure
 * this test exists to catch is a *widening* — somebody adds a permission to a
 * role while doing something else and nobody notices that consultants can now
 * export the customer list. A spot check for what each role CAN do would pass
 * happily through that change; only asserting the negatives catches it.
 *
 * If you intend to change what a role can do, change this table in the same
 * commit. The diff is then the record of the decision.
 */
const EXPECTED: Record<string, Record<string, boolean>> = {
  //                    owner  manager consultant viewer
  'enquiries:read':   { owner: true,  manager: true,  consultant: true,  viewer: true },
  'enquiries:write':  { owner: true,  manager: true,  consultant: true,  viewer: false },
  'enquiries:export': { owner: true,  manager: true,  consultant: false, viewer: false },
  'enquiries:delete': { owner: true,  manager: true,  consultant: false, viewer: false },
  'content:read':     { owner: true,  manager: true,  consultant: false, viewer: true },
  'content:write':    { owner: true,  manager: true,  consultant: false, viewer: false },
  // A manager publishes. The whole point of the portal is that non-developer
  // staff operate the website; reserving publication for the owner would mean
  // every content change waits on one person.
  'content:publish':  { owner: true,  manager: true,  consultant: false, viewer: false },
  // Destroying a document is owner-only. Archiving is the normal removal and
  // needs only content:write.
  'content:delete':   { owner: true,  manager: false, consultant: false, viewer: false },
  'users:manage':     { owner: true,  manager: false, consultant: false, viewer: false },
  'audit:read':       { owner: true,  manager: true,  consultant: false, viewer: false },
}

describe('permission matrix', () => {
  it('covers every permission in the union type', () => {
    // Guards against adding a permission and forgetting to decide who holds it.
    expect(Object.keys(EXPECTED).sort()).toEqual([...permissions].sort())
  })

  it('covers every role', () => {
    for (const permission of Object.keys(EXPECTED)) {
      expect(Object.keys(EXPECTED[permission]!).sort()).toEqual([...adminRoles].sort())
    }
  })

  for (const [permission, byRole] of Object.entries(EXPECTED)) {
    for (const [role, expected] of Object.entries(byRole)) {
      it(`${role} ${expected ? 'has' : 'does NOT have'} ${permission}`, () => {
        expect(can(role as never, permission as never)).toBe(expected)
      })
    }
  }
})

describe('role invariants', () => {
  it('gives the owner every permission', () => {
    expect([...permissionsFor('owner')].sort()).toEqual([...permissions].sort())
  })

  it('never grants a role more than the owner', () => {
    for (const role of adminRoles) {
      expect(canAll('owner', permissionsFor(role))).toBe(true)
    }
  })

  it('lets only the owner manage accounts', () => {
    const managers = adminRoles.filter((role) => can(role, 'users:manage'))
    expect(managers).toEqual(['owner'])
  })

  it('lets every role at least read enquiries', () => {
    // A role that can see nothing has no reason to be able to sign in.
    for (const role of adminRoles) {
      expect(can(role, 'enquiries:read')).toBe(true)
    }
  })

  it('never lets a role write without also being able to read', () => {
    for (const role of adminRoles) {
      if (can(role, 'enquiries:write')) expect(can(role, 'enquiries:read')).toBe(true)
      if (can(role, 'content:write')) expect(can(role, 'content:read')).toBe(true)
      if (can(role, 'content:publish')) expect(can(role, 'content:write')).toBe(true)
      if (can(role, 'content:delete')) expect(can(role, 'content:write')).toBe(true)
    }
  })

  it('lets only the owner destroy content permanently', () => {
    expect(adminRoles.filter((role) => can(role, 'content:delete'))).toEqual(['owner'])
  })

  it('never lets a role publish content it cannot read', () => {
    for (const role of adminRoles) {
      if (can(role, 'content:publish')) expect(can(role, 'content:read')).toBe(true)
    }
  })

  it('describes every role in Vietnamese for the UI', () => {
    for (const role of adminRoles) {
      expect(roleLabels[role].name.length).toBeGreaterThan(0)
      expect(roleLabels[role].description.length).toBeGreaterThan(0)
    }
  })
})
