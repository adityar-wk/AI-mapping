// Mock data for the design build. Shapes mirror the PRD data model (§11)
// so engineering can swap these for API calls without touching screens.

export const INSTITUTE = {
  id: 'udallas',
  tenant: 'tnt_7f3a91c2',
  name: 'University of Dallas',
  short: 'UD',
  domain: 'udallas.edu',
}

export const PERSONAS = {
  user: { key: 'user', role: 'User', name: 'Maria Okafor', initials: 'MO', email: 'mokafor@udallas.edu', dept: 'Office of Sponsored Programs', supervisor: 'Daniel Reyes' },
  supervisor: { key: 'supervisor', role: 'Supervisor', name: 'Daniel Reyes', initials: 'DR', email: 'dreyes@udallas.edu', dept: 'Office of Sponsored Programs' },
  deptAdmin: { key: 'deptAdmin', role: 'Department Admin', name: 'Priya Natarajan', initials: 'PN', email: 'pnatarajan@udallas.edu', dept: 'Office of Sponsored Programs' },
  instAdmin: { key: 'instAdmin', role: 'Institute Admin', name: 'Thomas Healy', initials: 'TH', email: 'thealy@udallas.edu', dept: 'Office of the Provost' },
  superAdmin: { key: 'superAdmin', role: 'Super Admin', name: 'Platform Operations', initials: 'PO', email: 'ops@processatlas.app', dept: 'Platform' },
}

// Personas hidden from the prototype for now. Their screens and routes stay in the code;
// remove a key here to bring it back into the persona switch and the sign-in shortcuts.
export const HIDDEN_PERSONAS = ['superAdmin']
export const VISIBLE_PERSONAS = Object.values(PERSONAS).filter((p) => !HIDDEN_PERSONAS.includes(p.key))

export const DEPARTMENTS = [
  { id: 'osp', name: 'Office of Sponsored Programs', desc: 'Pre-award and post-award grant administration.', users: 14, supervisors: 3, processes: 22, status: 'Active' },
  { id: 'reg', name: 'Office of the Registrar', desc: 'Enrollment records, transcripts, degree audit.', users: 19, supervisors: 4, processes: 31, status: 'Active' },
  { id: 'fa', name: 'Financial Aid', desc: 'Aid packaging, verification and disbursement.', users: 11, supervisors: 2, processes: 17, status: 'Active' },
  { id: 'car', name: 'Career Services', desc: 'Student career readiness and employer relations.', users: 8, supervisors: 2, processes: 9, status: 'Active' },
  { id: 'mkt', name: 'Marketing & Communications', desc: 'Brand, web and campaign operations.', users: 9, supervisors: 2, processes: 12, status: 'Active' },
  { id: 'hr', name: 'Human Resources', desc: 'Hiring, onboarding and employee records.', users: 0, supervisors: 0, processes: 0, status: 'Active' },
  { id: 'cce', name: 'Continuing Education', desc: 'Merged into the Braniff Graduate School in 2025.', users: 0, supervisors: 0, processes: 6, status: 'Archived' },
]

// Department Admins are users with a DEPT_ADMIN role on one department (app_user + role_assignment).
// They are created on Institute Admin → Department admins, never as part of creating a department.
const da = (id, firstName, lastName, departmentId, email, phone, status, created) => ({
  id, firstName, lastName, departmentId, email, countryCode: '+1', phone, status, created,
  address: '1845 E Northgate Dr', country: 'United States', state: 'Texas', city: 'Irving', zipcode: '75062',
})
export const DEPT_ADMINS = [
  da('da-1', 'Priya', 'Natarajan', 'osp', 'pnatarajan@udallas.edu', '9727215101', 'Active', '2026-02-03'),
  da('da-2', 'Kevin', 'Marsh', 'reg', 'kmarsh@udallas.edu', '9727215102', 'Active', '2026-02-03'),
  da('da-3', 'Alicia', 'Gomez', 'fa', 'agomez@udallas.edu', '9727215103', 'Active', '2026-02-10'),
  da('da-4', 'Jonah', 'Pierce', 'car', 'jpierce@udallas.edu', '9727215104', 'Active', '2026-03-02'),
  da('da-5', 'Sara', 'Lindqvist', 'mkt', 'slindqvist@udallas.edu', '9727215105', 'Invited', '2026-11-12'),
  { ...da('da-6', 'Owen', 'Hartley', 'cce', 'ohartley@udallas.edu', '9727215106', 'Deactivated', '2025-01-15'), deactivatedFrom: 'Active', removedOn: '2025-06-30' },
  { ...da('da-7', 'Mei', 'Chen', 'fa', 'mchen@udallas.edu', '9727215107', 'Deactivated', '2026-02-10'), deactivatedFrom: 'Active', removedOn: '2026-10-04' },
]

// Categories and sub categories. Each department's Supervisors create, rename and delete them
// (Supervisor → Categories). A process is filed under one category and, when it has any, one sub category.
export const CATEGORY_TREE = [
  { id: 'c-grants', name: 'Grants', subs: [{ id: 's-pre', name: 'Pre-award' }, { id: 's-post', name: 'Post-award' }, { id: 's-sub', name: 'Subawards' }] },
  { id: 'c-comp', name: 'Compliance', subs: [{ id: 's-effort', name: 'Effort reporting' }, { id: 's-fed', name: 'Federal regulations' }] },
  { id: 'c-fin', name: 'Finance', subs: [{ id: 's-budget', name: 'Budgets' }, { id: 's-cost', name: 'Cost-share' }] },
  { id: 'c-rec', name: 'Student records', subs: [] },
  { id: 'c-onb', name: 'Onboarding', subs: [] },
  { id: 'c-com', name: 'Communications', subs: [] },
]
export const CATEGORIES = CATEGORY_TREE.map((c) => c.name)

// People across the institute who can be given view access to a process (Supervisor → Share).
export const DIRECTORY = [
  { id: 'u1', name: 'Maria Okafor', email: 'mokafor@udallas.edu', dept: 'Office of Sponsored Programs' },
  { id: 'u2', name: 'Leo Brandt', email: 'lbrandt@udallas.edu', dept: 'Office of Sponsored Programs' },
  { id: 'u3', name: 'Hannah Cole', email: 'hcole@udallas.edu', dept: 'Office of Sponsored Programs' },
  { id: 'r1', name: 'Kevin Marsh', email: 'kmarsh@udallas.edu', dept: 'Office of the Registrar' },
  { id: 'r2', name: 'Rosa Diaz', email: 'rdiaz@udallas.edu', dept: 'Office of the Registrar' },
  { id: 'f1', name: 'Alicia Gomez', email: 'agomez@udallas.edu', dept: 'Financial Aid' },
  { id: 'f2', name: 'Ben Oduya', email: 'boduya@udallas.edu', dept: 'Financial Aid' },
  { id: 'k1', name: 'Jonah Pierce', email: 'jpierce@udallas.edu', dept: 'Career Services' },
  { id: 'm1', name: 'Sara Lindqvist', email: 'slindqvist@udallas.edu', dept: 'Marketing & Communications' },
  { id: 'h1', name: 'Tess Albright', email: 'talbright@udallas.edu', dept: 'Human Resources' },
]

// processId → people given view access by a Supervisor of the process's department.
// Only the approved version is visible to them; they can't edit, comment or see drafts.
export const SHARES = {
  'p-082': [{ userId: 'r1', by: 'Daniel Reyes', at: '2026-11-02' }, { userId: 'f1', by: 'Daniel Reyes', at: '2026-11-05' }],
  'p-021': [{ userId: 'u1', by: 'Rosa Diaz', at: '2026-10-14' }],
  'p-056': [{ userId: 'u1', by: 'Ben Oduya', at: '2026-10-20' }],
  'p-063': [{ userId: 'u1', by: 'Jonah Pierce', at: '2026-09-01' }],
}

// status: draft | review | returned | approved
export const PROCESSES = [
  { id: 'p-104', name: 'Grant pre-award proposal routing', dept: 'Office of Sponsored Programs', category: 'Grants', subcategory: 'Pre-award', tags: ['pre-award', 'routing', 'budget'], creator: 'Maria Okafor', owner: 'Director, Sponsored Programs', status: 'draft', version: '3.0', approvedVersion: '2.1', updated: '2026-11-16T15:42:00', supervisor: 'Daniel Reyes' },
  { id: 'p-118', name: 'Subaward agreement setup', dept: 'Office of Sponsored Programs', category: 'Grants', subcategory: 'Subawards', tags: ['subaward', 'contracts'], creator: 'Maria Okafor', owner: 'Grants Contract Officer', status: 'review', version: '1.0', approvedVersion: null, updated: '2026-11-14T10:05:00', supervisor: 'Daniel Reyes' },
  { id: 'p-097', name: 'Effort certification cycle', dept: 'Office of Sponsored Programs', category: 'Compliance', subcategory: 'Effort reporting', tags: ['effort', 'federal'], creator: 'Maria Okafor', owner: 'Compliance Analyst', status: 'returned', version: '1.0', approvedVersion: null, updated: '2026-11-12T09:30:00', supervisor: 'Daniel Reyes', feedback: 'The PI attestation step is missing the 30-day deadline and what happens when a PI does not respond. Please add the escalation path to the department chair.' },
  { id: 'p-082', name: 'No-cost extension request', dept: 'Office of Sponsored Programs', category: 'Grants', subcategory: 'Post-award', tags: ['post-award', 'extension'], creator: 'Maria Okafor', owner: 'Director, Sponsored Programs', status: 'approved', version: '1.2', approvedVersion: '1.2', updated: '2026-10-28T14:12:00', supervisor: 'Daniel Reyes' },
  { id: 'p-131', name: 'Cost-share documentation', dept: 'Office of Sponsored Programs', category: 'Finance', subcategory: 'Cost-share', tags: ['cost-share', 'budget'], creator: 'Leo Brandt', owner: 'Grants Accountant', status: 'review', version: '2.0', approvedVersion: '1.0', updated: '2026-11-15T16:20:00', supervisor: 'Daniel Reyes' },
  { id: 'p-140', name: 'Award acceptance and account setup', dept: 'Office of Sponsored Programs', category: 'Grants', subcategory: 'Post-award', tags: ['award', 'banner'], creator: 'Hannah Cole', owner: 'Grants Accountant', status: 'review', version: '1.0', approvedVersion: null, updated: '2026-11-16T11:48:00', supervisor: 'Daniel Reyes' },
  { id: 'p-021', name: 'Transcript request fulfilment', dept: 'Office of the Registrar', category: 'Student records', tags: ['transcript', 'parchment'], creator: 'Kevin Marsh', owner: 'Associate Registrar', status: 'approved', version: '4.0', approvedVersion: '4.0', updated: '2026-09-30T08:10:00', crossDept: true },
  { id: 'p-034', name: 'Grade change approval', dept: 'Office of the Registrar', category: 'Student records', tags: ['grades', 'faculty'], creator: 'Rosa Diaz', owner: 'Registrar', status: 'approved', version: '2.3', approvedVersion: '2.3', updated: '2026-10-11T13:40:00', crossDept: true },
  { id: 'p-056', name: 'Federal verification (V1–V6)', dept: 'Financial Aid', category: 'Compliance', subcategory: 'Federal regulations', tags: ['FAFSA', 'verification'], creator: 'Alicia Gomez', owner: 'Director of Financial Aid', status: 'approved', version: '3.1', approvedVersion: '3.1', updated: '2026-10-02T10:00:00', crossDept: false, restricted: true },
  { id: 'p-063', name: 'Student profile onboarding (Career Connect)', dept: 'Career Services', category: 'Onboarding', tags: ['handshake', 'students'], creator: 'Jonah Pierce', owner: 'Career Advisor', status: 'approved', version: '1.0', approvedVersion: '1.0', updated: '2026-08-21T09:00:00', crossDept: true },
  { id: 'p-071', name: 'Campaign request intake (Level Up)', dept: 'Marketing & Communications', category: 'Communications', tags: ['campaign', 'intake'], creator: 'Sara Lindqvist', owner: 'Marketing Manager', status: 'approved', version: '2.0', approvedVersion: '2.0', updated: '2026-07-14T15:30:00', crossDept: true },
  { id: 'p-012', name: 'Non-credit course registration', dept: 'Continuing Education', category: 'Student records', tags: ['non-credit'], creator: 'Former staff', owner: 'Program Coordinator', status: 'approved', version: '1.4', approvedVersion: '1.4', updated: '2025-04-02T09:00:00', crossDept: true, archivedDept: true },
]

export const VERSIONS = [
  { v: '3.0', state: 'draft', reopened: true, by: 'Daniel Reyes', at: '2026-11-10T09:14:00', summary: 'Reopened to add the federal sponsor compliance check and revise budget routing.', lastBy: 'Maria Okafor', lastAt: '2026-11-16T15:42:00' },
  { v: '2.1', state: 'current', by: 'Daniel Reyes', at: '2026-06-03T11:20:00', summary: 'Dean sign-off moved after chair approval; added loop when chair requests budget revisions.', author: 'Maria Okafor' },
  { v: '2.0', state: 'historical', by: 'Daniel Reyes', at: '2026-03-18T16:05:00', summary: 'Added parallel compliance-forms track run by the Sponsored Programs Officer.', author: 'Maria Okafor' },
  { v: '1.0', state: 'historical', by: 'Angela Wu', at: '2025-11-02T10:40:00', summary: 'First approved version, captured from the 2025 OSP procedures binder.', author: 'Maria Okafor', note: 'Approver deactivated 2026-01 — record preserved' },
]

// ── Swimlane model for p-104 ──────────────────────────────────
export const LANES = [
  { id: 'pi', name: 'Principal Investigator' },
  { id: 'spo', name: 'Sponsored Programs Officer' },
  { id: 'chair', name: 'Department Chair' },
  { id: 'dean', name: 'Dean' },
]

export const NODES = [
  { id: 'n1', lane: 'pi', col: 0, type: 'start', label: 'Funding opportunity identified' },
  { id: 'n2', lane: 'pi', col: 1, type: 'task', label: 'Submit intent to apply' },
  { id: 'n3', lane: 'spo', col: 2, type: 'task', label: 'Review eligibility and sponsor deadline' },
  { id: 'n4', lane: 'spo', col: 3, type: 'decision', label: 'Eligible?' },
  { id: 'n5', lane: 'pi', col: 3, type: 'end', label: 'Not eligible — PI notified' },
  { id: 'n6', lane: 'spo', col: 4, type: 'parallel', label: 'Split' },
  { id: 'n7', lane: 'pi', col: 5, type: 'task', label: 'Draft budget and narrative' },
  { id: 'n8', lane: 'spo', col: 5, type: 'task', label: 'Prepare compliance forms' },
  { id: 'n9', lane: 'spo', col: 6, type: 'parallel', label: 'Join' },
  { id: 'n10', lane: 'chair', col: 7, type: 'task', label: 'Review proposal package' },
  { id: 'n11', lane: 'chair', col: 8, type: 'decision', label: 'Chair approves?' },
  { id: 'n12', lane: 'dean', col: 9, type: 'task', label: 'Dean sign-off' },
  { id: 'n13', lane: 'spo', col: 10, type: 'task', label: 'Submit through sponsor portal' },
  { id: 'n14', lane: 'spo', col: 11, type: 'end', label: 'Proposal submitted' },
]

export const EDGES = [
  { id: 'e1', from: 'n1', to: 'n2' },
  { id: 'e2', from: 'n2', to: 'n3' },
  { id: 'e3', from: 'n3', to: 'n4' },
  { id: 'e4', from: 'n4', to: 'n5', label: 'No' },
  { id: 'e5', from: 'n4', to: 'n6', label: 'Yes' },
  { id: 'e6', from: 'n6', to: 'n7' },
  { id: 'e7', from: 'n6', to: 'n8' },
  { id: 'e8', from: 'n7', to: 'n9' },
  { id: 'e9', from: 'n8', to: 'n9' },
  { id: 'e10', from: 'n9', to: 'n10' },
  { id: 'e11', from: 'n10', to: 'n11' },
  { id: 'e12', from: 'n11', to: 'n12', label: 'Yes' },
  { id: 'e13', from: 'n11', to: 'n7', label: 'Revise', loop: true },
  { id: 'e14', from: 'n12', to: 'n13' },
  { id: 'e15', from: 'n13', to: 'n14' },
]

export const DOC = {
  name: 'Grant pre-award proposal routing',
  owner: 'Director, Office of Sponsored Programs',
  operator: 'Sponsored Programs Officer',
  purpose: 'Ensure every external funding proposal is eligible, budgeted, approved by the right academic officers and submitted before the sponsor deadline.',
  scope: 'All externally sponsored research and program proposals originating from UD faculty and staff. Excludes internal seed grants and gifts processed by Advancement.',
  stakeholders: 'Principal Investigator; Sponsored Programs Officer; Department Chair; Dean; Grants Accountant (informed).',
  triggers: 'A PI identifies a funding opportunity and intends to apply.',
  inputs: 'Funding opportunity announcement; intent-to-apply form; draft budget; project narrative.',
  outputs: 'Submitted proposal with sponsor confirmation; routing record with approvals.',
  systems: 'Cayuse SP; Grants.gov / sponsor portal; Banner Finance.',
  permissions: 'Only the SPO submits to the sponsor. Chair and Dean approvals are recorded in Cayuse.',
  exceptions: null, // intentionally missing → shows "needs clarification"
}

// Full onboarding profile (same fields as the admin forms). Seed rows only had name + email.
const withProfile = (p, i) => ({
  firstName: p.name.split(' ')[0], lastName: p.name.split(' ').slice(1).join(' '),
  countryCode: '+1', phone: `97272153${String(i).padStart(2, '0')}`,
  address: '1845 E Northgate Dr', country: 'United States', state: 'Texas', city: 'Irving', zipcode: '75062',
  departmentId: 'osp', created: p.status === 'Invited' ? '2026-11-14' : '2026-03-02', ...p,
})

export const SUPERVISORS = [
  { id: 's1', name: 'Daniel Reyes', email: 'dreyes@udallas.edu', team: 'Pre-award', users: 5, pending: 3, status: 'Active', history: true },
  { id: 's2', name: 'Angela Wu', email: 'awu@udallas.edu', team: 'Post-award', users: 0, pending: 0, status: 'Deactivated', history: true },
  { id: 's3', name: 'Marcus Bell', email: 'mbell@udallas.edu', team: 'Compliance', users: 4, pending: 1, status: 'Active', history: true },
  { id: 's4', name: 'Grace Tran', email: 'gtran@udallas.edu', team: 'Post-award', users: 0, pending: 0, status: 'Invited', history: false },
].map(withProfile)

export const USERS = [
  { id: 'u1', name: 'Maria Okafor', email: 'mokafor@udallas.edu', supervisor: 'Daniel Reyes', drafts: 1, processes: 4, status: 'Active', history: true, lastActive: '2026-11-16' },
  { id: 'u2', name: 'Leo Brandt', email: 'lbrandt@udallas.edu', supervisor: 'Daniel Reyes', drafts: 0, processes: 3, status: 'Active', history: true, lastActive: '2026-11-15' },
  { id: 'u3', name: 'Hannah Cole', email: 'hcole@udallas.edu', supervisor: 'Daniel Reyes', drafts: 0, processes: 2, status: 'Active', history: true, lastActive: '2026-11-16' },
  { id: 'u4', name: 'Samuel Ortiz', email: 'sortiz@udallas.edu', supervisor: 'Marcus Bell', drafts: 2, processes: 5, status: 'Active', history: true, lastActive: '2026-11-11' },
  { id: 'u5', name: 'Nora Feld', email: 'nfeld@udallas.edu', supervisor: 'Marcus Bell', drafts: 0, processes: 0, status: 'Invited', history: false, lastActive: '—' },
  { id: 'u6', name: 'Ian Whitaker', email: 'iwhitaker@udallas.edu', supervisor: 'Marcus Bell', drafts: 1, processes: 6, status: 'Deactivated', history: true, lastActive: '2026-09-02' },
].map((p, i) => withProfile(p, i + 10))

export const INSTITUTES = [
  { id: 'udallas', name: 'University of Dallas', tenant: 'tnt_7f3a91c2', domains: ['udallas.edu'], status: 'Active', users: 61, processes: 97, storage: 18.4, ai: 412_000, aiTotal: 2_101_000, created: '2026-05-12', website: 'https://udallas.edu', address: '1845 E Northgate Dr', country: 'United States', state: 'Texas', city: 'Irving', zipcode: '75062', sso: { status: 'Active', discoveryUrl: 'https://sso.udallas.edu/adfs/.well-known/openid-configuration', clientId: '7c1e4b9a-2f6d-4e8a-9b3c-51d0a7e2f4c8', secretSetAt: '2026-05-14', lastTest: { ok: true, at: '2026-05-14 10:42' } }, description: 'Private Catholic university with undergraduate, graduate and business programs.' },
  { id: 'smu-pilot', name: 'Northlake Community College', tenant: 'tnt_2b81d0e4', domains: ['northlake.edu'], status: 'Active', users: 23, processes: 31, storage: 6.1, ai: 158_000, aiTotal: 402_000, created: '2026-08-01', website: 'https://northlake.edu', address: '5001 N MacArthur Blvd', country: 'United States', state: 'Texas', city: 'Irving', zipcode: '75038', sso: { status: 'Draft', discoveryUrl: 'https://adfs.northlake.edu/adfs/.well-known/openid-configuration', clientId: 'b2d9f0c4-61a7-4c3e-8f15-9e0a2c7d6b31', secretSetAt: '2026-11-18', lastTest: null }, description: '' },
  { id: 'stmary', name: 'St. Brendan Seminary', tenant: 'tnt_c40e7a11', domains: ['stbrendan.org'], status: 'Active', users: 9, processes: 4, storage: 0.8, ai: 12_400, aiTotal: 96_500, created: '2026-03-03', website: 'https://stbrendan.org', address: '200 Seminary Road', country: 'United States', state: 'New York', city: 'Albany', zipcode: '12203', sso: null, description: '' },
  { id: 'old', name: 'Trinity Valley Institute', tenant: 'tnt_99ad0f52', domains: ['tvi.edu'], status: 'Archived', users: 0, processes: 48, storage: 9.7, ai: 0, aiTotal: 1_240_000, created: '2025-09-15', website: 'https://tvi.edu', address: '17 Valley View Lane', country: 'United States', state: 'Texas', city: 'Valley View', zipcode: '76272', sso: { status: 'Disabled', discoveryUrl: 'https://sso.tvi.edu/adfs/.well-known/openid-configuration', clientId: 'e5a3c8d1-0b4f-47e2-a6d9-3c1f8b2e7a05', secretSetAt: '2025-09-20', lastTest: { ok: true, at: '2025-09-20 15:08' } }, description: 'Archived after merger.' },
]

// Institute Admins, onboarded by the Super Admin from User management.
// Each belongs to exactly one institute; the email must use that institute's domain.
export const INSTITUTE_ADMINS = [
  { id: 'ia-1', instituteId: 'udallas', firstName: 'Thomas', lastName: 'Healy', email: 'thealy@udallas.edu', countryCode: '+1', phone: '9725550142', address: '1845 E Northgate Dr', country: 'United States', state: 'Texas', city: 'Irving', zipcode: '75062', status: 'Active', created: '2026-05-12' },
  { id: 'ia-2', instituteId: 'smu-pilot', firstName: 'Renee', lastName: 'Castillo', email: 'rcastillo@northlake.edu', countryCode: '+1', phone: '9725550178', address: '5001 N MacArthur Blvd', country: 'United States', state: 'Texas', city: 'Irving', zipcode: '75038', status: 'Active', created: '2026-08-01' },
  { id: 'ia-3', instituteId: 'old', firstName: 'Mark', lastName: 'Ellison', email: 'mellison@tvi.edu', countryCode: '+1', phone: '9405550110', address: '17 Valley View Lane', country: 'United States', state: 'Texas', city: 'Valley View', zipcode: '76272', status: 'Deactivated', deactivatedFrom: 'Active', deactivatedOn: '2025-12-01', statusReason: 'Institute archived', created: '2025-09-15' },
  { id: 'ia-4', instituteId: 'udallas', firstName: 'Clara', lastName: 'Nunez', email: 'cnunez@udallas.edu', countryCode: '+1', phone: '9725550166', address: '1845 E Northgate Dr', country: 'United States', state: 'Texas', city: 'Irving', zipcode: '75062', status: 'Deactivated', deactivatedFrom: 'Active', deactivatedOn: '2026-09-30', statusReason: 'On sabbatical', created: '2026-05-12' },
]

export const NOTIFICATIONS = {
  user: [
    { id: 1, kind: 'returned', title: 'Effort certification cycle was returned', body: 'Daniel Reyes: "The PI attestation step is missing the 30-day deadline…"', at: '2 days ago', to: '/process/p-097/edit', unread: true, channel: 'In-app · Email' },
    { id: 2, kind: 'approved', title: 'No-cost extension request approved as v1.2', body: 'Version 1.2 is now the approved version.', at: 'Oct 28', to: '/process/p-082', unread: false, channel: 'In-app · Email' },
  ],
  supervisor: [
    { id: 3, kind: 'review', title: 'Award acceptance and account setup submitted', body: 'Hannah Cole submitted v1.0 for your review.', at: '4 hours ago', to: '/review/p-140', unread: true, channel: 'In-app · Email' },
    { id: 4, kind: 'review', title: 'Cost-share documentation resubmitted', body: 'Leo Brandt submitted v2.0 for your review.', at: 'Yesterday', to: '/review/p-131', unread: true, channel: 'In-app · Email' },
    { id: 5, kind: 'review', title: 'Subaward agreement setup submitted', body: 'Maria Okafor submitted v1.0 for your review.', at: 'Nov 14', to: '/review/p-118', unread: false, channel: 'In-app · Email', failed: true },
  ],
}

// ── Records kept with a process, used wherever a screen summarises its sources ──
// files: uploaded originals; decisions: what the author chose on Review extracted content;
// capture: counted from the saved capture session.
export const SOURCES = {
  'p-104': {
    files: [
      { name: 'OSP_PreAward_Procedures_2025.pdf', ext: 'pdf', meta: '38 pages', usedIn: ['1.0', '2.0', '3.0'], confirmed: true },
      { name: 'Routing_checklist.xlsx', ext: 'xls', meta: '2 sheets', usedIn: ['2.1', '3.0'], confirmed: true },
    ],
    decisions: [
      { item: '§ 4.2 Eligibility review', outcome: 'Confirmed as extracted' },
      { item: '§ 4.3 Routing timeline', outcome: 'Corrected by author: “5 business days”' },
      { item: '§ 4.4 Compliance forms', outcome: 'Corrected by author: “Cayuse SP”, “IRB protocol numbers”' },
      { item: 'Dean threshold conflict', outcome: 'Author chose: document ($250k threshold)' },
      { item: 'Page 14', outcome: 'Unreadable — excluded', warn: true },
    ],
    capture: { messages: 12, voiceSeconds: 260 },
  },
}
export const sourcesFor = (id) => SOURCES[id] || { files: [], decisions: [], capture: null }

// ── Department summary numbers are always counted from the records, never typed in ──
const OSP = 'Office of Sponsored Programs'
const ospDept = DEPARTMENTS.find((d) => d.name === OSP)
ospDept.users = USERS.length
ospDept.supervisors = SUPERVISORS.length
ospDept.processes = PROCESSES.filter((p) => p.dept === OSP).length

export const fmtDuration = (sec) => `${Math.floor(sec / 60)} min ${sec % 60} s`
export const fmtTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
export const greeting = (d = new Date()) => (d.getHours() < 12 ? 'Good morning' : d.getHours() < 17 ? 'Good afternoon' : 'Good evening')

export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const fmtDateTime = (iso) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
export const initials = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('')
