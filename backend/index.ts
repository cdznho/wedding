import {
  db,
  error,
  json,
  requireAdminEmailAllowlist,
  requireAuth,
  router,
} from '@appdeploy/sdk';

const RSVP_TABLE = 'wedding_rsvps';
const TASK_TABLE = 'wedding_tasks';
const INVITEE_TABLE = 'wedding_invitees';
const ADMIN_EMAILS = ['cedric@agenticautomates.com'];
const plannerAccess = [requireAuth(), requireAdminEmailAllowlist(ADMIN_EMAILS)];
const ACTIVITY_VALUES = new Set(['yes', 'no', 'maybe', '']);

type Task = {
  id: string;
  category: string;
  title: string;
  due: string;
  owner: string;
  priority: string;
  done: boolean;
  completed_at: string | null;
};

type StoredTask = Omit<Task, 'id'> & { key: string; id: string };

type Guest = { name: string; type: string };

type RsvpRecord = {
  id: string;
  primaryName: string;
  email: string;
  attending: boolean;
  guests: Guest[];
  diet: string;
  notes: string;
  song: string;
  whatsapp: string;
  activities: Record<string, string>;
  created_at: string;
  updated_at: string;
};

type InviteeRecord = {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
};

const DEFAULT_TASKS: Omit<Task, 'id'>[] = [
  ['Foundation', 'Confirm Blue Venado venue contract and payment schedule', '2026-05-31', 'Both', 'High'],
  ['Foundation', 'Set total wedding budget and category caps', '2026-06-15', 'Both', 'High'],
  ['Vendors', 'Choose local planner or day-of coordinator in Playa del Carmen', '2026-06-30', 'Cedric', 'High'],
  ['Guests', 'Build master guest list with households and emails', '2026-07-15', 'Both', 'High'],
  ['Guests', 'Send save-the-dates and travel heads-up', '2026-08-01', 'Mariana', 'High'],
  ['Travel', 'Reserve hotel block options near the celebration', '2026-08-15', 'Cedric', 'High'],
  ['Vendors', 'Book photographer and videographer', '2026-09-01', 'Both', 'High'],
  ['Vendors', 'Book music for ceremony, cocktail hour, and party', '2026-09-15', 'Both', 'Medium'],
  ['Ceremony', 'Choose officiant and ceremony language flow', '2026-10-01', 'Mariana', 'Medium'],
  ['Food', 'Plan menu, tastings, dietary options, and late-night bites', '2026-11-01', 'Both', 'High'],
  ['Design', 'Define visual direction, florals, lighting, and rentals', '2026-11-15', 'Mariana', 'Medium'],
  ['Attire', 'Choose wedding outfits, fittings, and backup travel plan', '2026-12-01', 'Both', 'Medium'],
  ['Ceremony', 'Confirm civil, religious, and translation paperwork', '2026-12-15', 'Cedric', 'High'],
  ['Guests', 'Publish guest details and RSVP deadline', '2027-01-05', 'Cedric', 'High'],
  ['Guests', 'Send formal invitations', '2027-01-15', 'Mariana', 'High'],
  ['Weekend', 'Confirm Thursday through Tuesday activity schedule', '2027-02-01', 'Both', 'High'],
  ['Travel', 'Arrange airport, hotel, and wedding-day transportation', '2027-02-15', 'Cedric', 'High'],
  ['Guests', 'Close RSVPs and chase missing answers', '2027-02-20', 'Both', 'High'],
  ['Reception', 'Create seating plan and meal counts', '2027-03-01', 'Mariana', 'Medium'],
  ['Weekend', 'Lock full wedding-weekend timeline with vendors', '2027-03-15', 'Both', 'High'],
  ['Finance', 'Send final vendor payments and tips envelope plan', '2027-04-01', 'Cedric', 'High'],
  ['Travel', 'Pack rings, documents, outfits, vows, and emergency kit', '2027-04-20', 'Both', 'Medium'],
].map(([category, title, due, owner, priority]) => ({
  category,
  title,
  due,
  owner,
  priority,
  done: false,
  completed_at: null,
}));

function nowIso() {
  return new Date().toISOString();
}

async function listRsvps() {
  const result = await db.list<RsvpRecord>(RSVP_TABLE, { limit: 500 });
  return result.items;
}

async function listTasks() {
  const current = await db.list<StoredTask>(TASK_TABLE, { limit: 100 });
  if (current.items.length > 0) return current.items;

  await db.add(TASK_TABLE, DEFAULT_TASKS.map((task, index) => ({ ...task, key: `task-${index + 1}` })));
  return (await db.list<StoredTask>(TASK_TABLE, { limit: 100 })).items;
}

async function listInvitees() {
  const result = await db.list<InviteeRecord>(INVITEE_TABLE, { limit: 500 });
  return result.items.sort((a, b) => a.name.localeCompare(b.name));
}

async function seedInvitees(names: unknown) {
  const requested = Array.isArray(names)
    ? [...new Set(names.map((name) => String(name || '').trim()).filter(Boolean))]
    : [];
  const existing = await listInvitees();
  const existingNames = new Set(existing.map((record) => record.name.toLocaleLowerCase()));
  const missing = requested.filter((name) => !existingNames.has(name.toLocaleLowerCase()));
  if (missing.length) {
    const timestamp = nowIso();
    await db.add(INVITEE_TABLE, missing.map((name) => ({ name, created_at: timestamp, updated_at: timestamp })));
  }
  return listInvitees();
}

async function saveInvitee(body: unknown) {
  const payload = (body || {}) as Record<string, unknown>;
  const name = String(payload.name || '').trim();
  if (!name) return error('Invitee name is required', 400);

  const id = String(payload.id || '').trim();
  const timestamp = nowIso();
  if (id) {
    const [existing] = await db.get<InviteeRecord>(INVITEE_TABLE, [id]);
    if (!existing) return error('Invitee not found', 404);
    const [updated] = await db.update(INVITEE_TABLE, [{
      id,
      record: { ...existing, name, updated_at: timestamp },
    }]);
    if (!updated) return error('Unable to update invitee', 500);
  } else {
    const [createdId] = await db.add(INVITEE_TABLE, [{ name, created_at: timestamp, updated_at: timestamp }]);
    if (!createdId) return error('Unable to create invitee', 500);
  }

  const invitees = await listInvitees();
  const invitee = id
    ? invitees.find((record) => record.id === id)
    : invitees.find((record) => record.name === name);
  if (!invitee) return error('Unable to read saved invitee', 500);
  return json({ invitee, invitees });
}

function publicTask(task: StoredTask): Task {
  return { ...task, id: task.key };
}

function summary(rsvps: RsvpRecord[]) {
  const attending = rsvps.filter((record) => record.attending);
  return {
    tasks_total: 0,
    tasks_done: 0,
    rsvps_total: rsvps.length,
    rsvps_confirmed: attending.length,
    party_count: attending.reduce((count, record) => count + 1 + record.guests.length, 0),
  };
}

function publicRsvp(record: RsvpRecord) {
  return {
    id: record.id,
    primaryName: record.primaryName,
    attending: record.attending,
    activities: record.activities,
  };
}

function cleanGuests(value: unknown): Guest[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((guest): guest is Record<string, unknown> => Boolean(guest) && typeof guest === 'object')
    .map((guest) => ({ name: String(guest.name || '').trim(), type: String(guest.type || 'Guest') }))
    .filter((guest) => guest.name);
}

function cleanActivities(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([key, choice]) => Boolean(key) && typeof choice === 'string' && ACTIVITY_VALUES.has(choice))
      .map(([key, choice]) => [key, choice as string]),
  );
}

async function saveRsvp(body: unknown) {
  const payload = (body || {}) as Record<string, unknown>;
  const primaryName = String(payload.primaryName || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  if (!primaryName) return error('Name is required', 400);

  const candidate = {
    primaryName,
    email,
    attending: Boolean(payload.attending),
    guests: cleanGuests(payload.guests),
    diet: String(payload.diet || '').trim(),
    notes: String(payload.notes || '').trim(),
    song: String(payload.song || '').trim(),
    whatsapp: String(payload.whatsapp || '').trim(),
    activities: cleanActivities(payload.activities),
    updated_at: nowIso(),
  };

  const id = String(payload.id || '').trim();
  const rsvpsBeforeSave = await listRsvps();
  const existing = id
    ? rsvpsBeforeSave.find((record) => record.id === id)
    : rsvpsBeforeSave.find((record) => email && record.email === email);
  let record: RsvpRecord;
  if (existing) {
    record = { ...existing, ...candidate };
    const [updated] = await db.update(RSVP_TABLE, [{ id: existing.id, record }]);
    if (!updated) return error('Unable to update RSVP', 500);
  } else {
    const [id] = await db.add(RSVP_TABLE, [{ ...candidate, created_at: nowIso() }]);
    if (!id) return error('Unable to save RSVP', 500);
    const [created] = await db.get<RsvpRecord>(RSVP_TABLE, [id]);
    if (!created) return error('Unable to read saved RSVP', 500);
    record = created;
  }

  const rsvps = await listRsvps();
  return json({ rsvp: record, summary: summary(rsvps) });
}

export const handler = router({
  'GET /api/state': [
    ...plannerAccess,
    async () => {
      const [tasks, rsvps] = await Promise.all([listTasks(), listRsvps()]);
      return json({
        tasks: tasks.map(publicTask),
        rsvps,
        summary: summary(rsvps),
      });
    },
  ],
  'GET /api/public-state': [async () => {
    const rsvps = await listRsvps();
    return json({
      tasks: [],
      rsvps: rsvps.map(publicRsvp),
      summary: summary(rsvps),
    });
  }],
  'GET /api/invitees': [
    ...plannerAccess,
    async () => json({ invitees: await listInvitees() }),
  ],
  'GET /api/public-invitees': [async () => json({ invitees: (await listInvitees()).map(({ name }) => ({ name })) })],
  'POST /api/invitees/seed': [
    ...plannerAccess,
    async ({ body }) => {
      const payload = (body || {}) as Record<string, unknown>;
      return json({ invitees: await seedInvitees(payload.names) });
    },
  ],
  'POST /api/invitees': [
    ...plannerAccess,
    async ({ body }) => saveInvitee(body),
  ],
  'POST /api/rsvps': [async ({ body }) => saveRsvp(body)],
  'POST /api/tasks': [
    ...plannerAccess,
    async ({ body }) => {
      const payload = (body || {}) as Record<string, unknown>;
      const key = String(payload.id || '');
      const tasks = await listTasks();
      const existing = tasks.find((task) => task.key === key);
      if (!existing) return error('Task not found', 404);
      const record = {
        ...existing,
        done: Boolean(payload.done),
        completed_at: payload.done ? nowIso() : null,
      };
      const [updated] = await db.update(TASK_TABLE, [{ id: existing.id, record }]);
      if (!updated) return error('Unable to update task', 500);
      return json({ task: publicTask({ ...record, id: existing.id }) });
    },
  ],
});
