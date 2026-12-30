import 'dotenv/config';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Client, Pool } from 'pg';

async function main(): Promise<void> {
  const baseUrl = process.env.DATABASE_URL;
  if (!baseUrl) throw new Error('DATABASE_URL is required.');

  const databaseName = `gmtool_rest_${crypto.randomBytes(4).toString('hex')}`;
  const adminUrl = new URL(baseUrl);
  adminUrl.pathname = '/postgres';
  const admin = new Client({ connectionString: adminUrl.toString() });
  await admin.connect();

  let testPool: Pool | null = null;

  try {
    await admin.query(`CREATE DATABASE "${databaseName}"`);
    const testUrl = new URL(baseUrl);
    testUrl.pathname = `/${databaseName}`;
    process.env.DATABASE_URL = testUrl.toString();

    const { runMigrations } = await import('../server/db/migrate');
    const { pool, db } = await import('../server/db/client');
    testPool = pool;
    await runMigrations();

    const { eq } = await import('drizzle-orm');
    const { rooms } = await import('../server/db/schema');
    const {
      createRoom,
      getActiveRoom,
      hydrateActiveRoom,
      publicRoom,
      setCombatActive,
      setRestActive,
    } = await import('../server/rooms');

    const room = await createRoom({
      title: 'Rest Check',
      scenes: [
        {
          title: 'Rest Scene',
          background: { type: 'preset', preset: 'snow' },
          grid: null,
          tokens: [],
        },
      ],
    });

    assert.equal(room.rest, false, 'Rest starts inactive for a new session');
    assert.equal(publicRoom(room).rest, false);
    const [initialRow] = await db
      .select({ rest: rooms.rest, combat: rooms.combat })
      .from(rooms)
      .where(eq(rooms.id, room.id));
    assert.equal(initialRow?.rest, false);
    assert.equal(initialRow?.combat, false);

    await setRestActive(room, true);
    assert.equal(room.rest, true);
    assert.equal(publicRoom(room).rest, true);
    const [activeRow] = await db
      .select({ rest: rooms.rest })
      .from(rooms)
      .where(eq(rooms.id, room.id));
    assert.equal(activeRow?.rest, true);

    // Rest persists across active-room hydration/reloads.
    await hydrateActiveRoom();
    const hydrated = getActiveRoom();
    assert.ok(hydrated);
    assert.equal(hydrated.rest, true);
    assert.equal(publicRoom(hydrated).rest, true);

    // Rest and Combat are independent session states.
    await setCombatActive(hydrated, true);
    assert.equal(hydrated.rest, true, 'Combat does not deactivate Rest');
    assert.equal(hydrated.combat, true);
    await setRestActive(hydrated, false);
    assert.equal(hydrated.rest, false);
    assert.equal(hydrated.combat, true, 'Rest does not deactivate Combat');
    await setCombatActive(hydrated, false);

    const [inactiveRow] = await db
      .select({ rest: rooms.rest })
      .from(rooms)
      .where(eq(rooms.id, room.id));
    assert.equal(inactiveRow?.rest, false);

    console.log('Rest API check passed.');
    console.log(
      'Rest room state default, GM-controlled persistence, public room exposure, active-room hydration, and independence from Combat verified.',
    );
  } finally {
    if (testPool) await testPool.end();
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    await admin.end();
  }
}

main().catch((error: unknown) => {
  console.error('Rest API check failed.', error);
  process.exitCode = 1;
});
