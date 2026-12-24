import { describe, expect, it } from 'vitest';
import { lower } from '@_linked/core/queries/lower';
import { collectQueryTargets } from '@_linked/server-utils/utils/QueryAccess';
import * as schema from '@_linked/schema/ontologies/schema';
import * as irlcg from '../ontologies/irlcg.js';
import { Player } from '../shapes/Player.js';
import { Team } from '../shapes/Team.js';
import { EventTeam } from '../shapes/EventTeam.js';
import { ActionTotal } from '../shapes/ActionTotal.js';
import { ActionPlan } from '../shapes/ActionPlan.js';
import { ActionSubmission } from '../shapes/ActionSubmission.js';
import { TopicScore } from '../shapes/TopicScore.js';
import { Event } from '../shapes/Event.js';
import { ActionOption } from '../shapes/ActionOption.js';
import { Action } from '../shapes/Action.js';
import { Topic } from '../shapes/Topic.js';
import { Resource } from '../shapes/Resource.js';
import { PostalAddress } from '@_linked/schema/shapes/PostalAddress';
import { ThresholdScoreAlgorithm } from '../shapes/score_config/ThresholdScoreAlgorithm.js';
import { UserAccount } from '@_linked/sioc/shapes/UserAccount';
import { AuthCredential } from '@_linked/auth/shapes/AuthCredential';
import { Password } from '@_linked/auth/shapes/Password';
import { RefreshToken } from '@_linked/auth/shapes/RefreshToken';
import * as auth from '@_linked/auth/ontologies/auth';
import * as sioc from '@_linked/sioc/ontologies/sioc';
import {
  type NodeFacts,
  type NodeLookup,
  planeReadRule,
  planeWriteRule,
} from './planeAccess.js';

const ME = 'https://www.peacegame.earth/data/test/person-me';
const MY_ACCOUNT = 'https://www.peacegame.earth/data/test/account-me';
const OTHER = 'https://www.peacegame.earth/data/test/person-other';
const OTHER_ACCOUNT = 'https://www.peacegame.earth/data/test/account-other';
const TEAM = 'https://www.peacegame.earth/data/teams/101';
const MY_PLAN = 'https://www.peacegame.earth/data/plan-mine';
const THEIR_PLAN = 'https://www.peacegame.earth/data/plan-theirs';
const TOTAL = 'https://www.peacegame.earth/data/total-1';
const SUBMISSION = 'https://www.peacegame.earth/data/submission-1';
const CREDENTIAL = 'https://www.peacegame.earth/data/credential-me';
const EVENT = 'https://www.peacegame.earth/data/events/torch-of-peace';
const SCORE = 'https://www.peacegame.earth/data/topicscore-1';
const OPTION = 'https://www.peacegame.earth/data/option-custom';
const NEXT_TEAM = 'https://www.peacegame.earth/data/teams/999';
const ACTION = 'https://www.peacegame.earth/data/action1';
const TOPIC = 'https://www.peacegame.earth/data/topic1';
const RESOURCE = 'https://www.peacegame.earth/data/resource1';
const THRESHOLD = 'https://www.peacegame.earth/data/threshold-oneness';
const MY_NEW_ADDRESS = 'https://www.peacegame.earth/data/address-new';
const THEIR_ADDRESS = 'https://www.peacegame.earth/data/address-theirs';

/** What the store would answer about the nodes above. */
const STORE: Record<string, NodeFacts> = {
  [ME]: { types: [schema.Person.id], creators: [] },
  [OTHER]: { types: [schema.Person.id], creators: [] },
  [TEAM]: { types: [irlcg.Team.id], creators: [] },
  [MY_PLAN]: { types: [irlcg.ActionPlan.id], creators: [MY_ACCOUNT] },
  [THEIR_PLAN]: { types: [irlcg.ActionPlan.id], creators: [OTHER_ACCOUNT] },
  [TOTAL]: { types: [irlcg.ActionTotal.id], creators: [MY_ACCOUNT] },
  [SUBMISSION]: { types: [irlcg.ActionSubmission.id], creators: [] },
  [MY_ACCOUNT]: { types: [sioc.UserAccount.id], creators: [] },
  [OTHER_ACCOUNT]: { types: [sioc.UserAccount.id], creators: [] },
  [CREDENTIAL]: { types: [auth.AuthCredential.id], creators: [] },
  [EVENT]: { types: [irlcg.Event.id], creators: [] },
  [SCORE]: { types: [irlcg.TopicScore.id], creators: [MY_ACCOUNT] },
  [OPTION]: { types: [irlcg.ActionOption.id], creators: [] },
  [ACTION]: { types: [irlcg.Action.id], creators: [] },
  [TOPIC]: { types: [irlcg.Topic.id], creators: [] },
  [RESOURCE]: { types: [irlcg.Resource.id], creators: [] },
  [THRESHOLD]: { types: [irlcg.ThresholdScoreAlgorithm.id], creators: [] },
  [MY_NEW_ADDRESS]: { types: [schema.PostalAddress.id], creators: [] },
  [THEIR_ADDRESS]: { types: [schema.PostalAddress.id], creators: [] },
};
const lookup: NodeLookup = async (_store, ids) =>
  new Map(ids.filter((id) => STORE[id]).map((id) => [id, STORE[id]]));

const SESSION = { user: { id: ME }, userAccount: { id: MY_ACCOUNT } };

/** Runs the rule on a builder the way the plane does: its IR and the property shapes it uses. */
function decide(builder: any, linkedAuth: any = SESSION) {
  const ir = lower(builder) as any;
  return planeWriteRule(
    { ir, propertyShapes: collectQueryTargets(ir).propertyShapes, store: null, linkedAuth },
    lookup
  );
}

describe('planeWriteRule: the current team', () => {
  const team = { id: TEAM };
  it('refuses currentTeam in an update of the caller, an upsert, a create and a bulk update', async () => {
    expect(await decide(Player.update({ currentTeam: team }).for(ME))).toBe(false);
    expect(await decide(Player.upsert({ currentTeam: team }).for(ME))).toBe(false);
    expect(await decide(Player.create({ givenName: 'X', currentTeam: team }))).toBe(false);
    expect(await decide(Player.update({ currentTeam: team }).forAll())).toBe(false);
    expect(await decide(Player.update({ currentTeam: null }).for(ME))).toBe(false);
  });

  it('refuses currentTeam for another player', async () => {
    expect(await decide(Player.update({ currentTeam: team }).for(OTHER))).toBe(false);
  });
});

describe('planeWriteRule: players', () => {
  it("admits the caller's own fields", async () => {
    expect(await decide(Player.update({ givenName: 'Me' }).for(ME))).toBe(true);
    expect(await decide(Player.update({ languagePreference: 'es' } as any).for(ME))).toBe(true);
  });

  it("refuses another player's node, also when written through another shape", async () => {
    expect(await decide(Player.update({ givenName: 'Them' }).for(OTHER))).toBe(false);
    expect(await decide(TopicScore.upsert({ score: 5 }).for(OTHER))).toBe(false);
  });

  it('refuses creating, deleting and bulk writes of players', async () => {
    expect(await decide(Player.create({ givenName: 'New' }))).toBe(false);
    expect(await decide(Player.delete({ id: ME }))).toBe(false);
    expect(await decide(Player.update({ givenName: 'All' }).forAll())).toBe(false);
    expect(await decide(Player.deleteAll())).toBe(false);
  });
});

describe('planeWriteRule: teams and totals', () => {
  it('refuses any write of a team, an event team or a total', async () => {
    expect(await decide(Team.update({ name: 'Renamed' }).for(TEAM))).toBe(false);
    expect(await decide(EventTeam.update({ name: 'Renamed' }).for(TEAM))).toBe(false);
    expect(await decide(Team.create({ identifier: '999', teamLeader: { id: ME } } as any))).toBe(false);
    expect(await decide(ActionTotal.update({ score: 999 } as any).for(TOTAL))).toBe(false);
    expect(await decide(ActionTotal.delete({ id: TOTAL }))).toBe(false);
  });

  it('refuses a team node written through another shape, and nested team data', async () => {
    expect(await decide(TopicScore.upsert({ score: 5 }).for(TEAM))).toBe(false);
    expect(await decide(TopicScore.upsert({ score: 5 }).for(TOTAL))).toBe(false);
    expect(
      await decide(ActionSubmission.update({ team: { identifier: 'nested' } } as any).for(SUBMISSION))
    ).toBe(false);
  });
});

describe('planeWriteRule: plans and debriefs', () => {
  it("admits the caller's own plan and refuses someone else's", async () => {
    expect(await decide(ActionPlan.update({ intendedMedal: 2 } as any).for(MY_PLAN))).toBe(true);
    expect(await decide(ActionPlan.update({ intendedMedal: 2 } as any).for(THEIR_PLAN))).toBe(false);
  });

  it('refuses creating, deleting and bulk writes of plans', async () => {
    expect(await decide(ActionPlan.create({ intendedMedal: 1, creator: { id: MY_ACCOUNT }, team: { id: TEAM }, action: { id: 'https://www.peacegame.earth/data/action1' } } as any))).toBe(false);
    expect(await decide(ActionPlan.delete({ id: MY_PLAN }))).toBe(false);
    expect(await decide(ActionPlan.update({ intendedMedal: 1 } as any).forAll())).toBe(false);
  });
});

describe('planeWriteRule: accounts and auth records', () => {
  it("refuses the caller's own account email (admin takeover) and another account", async () => {
    expect(await decide(UserAccount.update({ email: 'admin@semantu.com' } as any).for(MY_ACCOUNT))).toBe(false);
    expect(await decide(UserAccount.update({ email: 'x@example.org' } as any).for(OTHER_ACCOUNT))).toBe(false);
  });

  it('refuses credentials, passwords and tokens, whatever shape names them', async () => {
    expect(await decide(AuthCredential.update({ email: 'x@example.org' } as any).for(CREDENTIAL))).toBe(false);
    expect(await decide(ActionOption.upsert({ points: 1 } as any).for(CREDENTIAL))).toBe(false);
    expect(await decide(ActionOption.delete({ id: CREDENTIAL }))).toBe(false);
  });
});

describe('planeWriteRule: game data', () => {
  it('refuses events, topic scores and submissions', async () => {
    expect(await decide(Event.update({ defaultTeam: { id: TEAM } } as any).for(EVENT))).toBe(false);
    expect(await decide(Event.update({ isEventMode: true } as any).for(EVENT))).toBe(false);
    expect(await decide(Event.delete({ id: EVENT }))).toBe(false);
    expect(await decide(TopicScore.update({ medal: 2 } as any).for(SCORE))).toBe(false);
    expect(await decide(ActionSubmission.update({ quantity: 1 } as any).for(SUBMISSION))).toBe(false);
    expect(await decide(ActionSubmission.delete({ id: SUBMISSION }))).toBe(false);
  });

  it("refuses the player's own telephone, and a plan's creator or team", async () => {
    expect(await decide(Player.update({ telephone: '+100' } as any).for(ME))).toBe(false);
    expect(await decide(ActionPlan.update({ creator: { id: OTHER_ACCOUNT } } as any).for(MY_PLAN))).toBe(false);
    expect(await decide(ActionPlan.update({ team: { id: TEAM } } as any).for(MY_PLAN))).toBe(false);
  });
});

describe('planeWriteRule: nodes the store does not hold', () => {
  it('refuses an update or upsert of an id with no data (a team number not used yet)', async () => {
    expect(await decide(ActionOption.upsert({ points: 1 } as any).for(NEXT_TEAM))).toBe(false);
    expect(await decide(ActionOption.update({ points: 1 } as any).for(NEXT_TEAM))).toBe(false);
  });
});

describe('planeWriteRule: everything else', () => {
  it('admits a custom option (BonusActionInput) and writes of other existing nodes', async () => {
    expect(
      await decide(
        ActionOption.create({ name: 'Mine', description: 'd', isCustom: true, isBonus: true, points: 1 } as any)
      )
    ).toBe(true);
  });

  it('refuses without a session', async () => {
    expect(await decide(Player.update({ givenName: 'Me' }).for(ME), null)).toBe(false);
    expect(await decide(Player.update({ givenName: 'Me' }).for(ME), { user: { id: ME } })).toBe(
      false
    );
  });
});

/** Runs the read rule on a select the way the plane does. */
function decideRead(builder: any, linkedAuth: any = SESSION, admin = false) {
  const ir = lower(builder) as any;
  const targets = collectQueryTargets(ir);
  return planeReadRule(
    {
      ir,
      shapes: targets.shapes,
      propertyShapes: targets.propertyShapes,
      store: null,
      linkedAuth,
    },
    async () => admin
  );
}

describe('planeReadRule: auth secrets', () => {
  it('refuses reads of credentials, passwords and refresh tokens, for admins too', async () => {
    expect(await decideRead(AuthCredential.select((c: any) => [c.forgotPasswordToken]))).toBe(false);
    expect(await decideRead(AuthCredential.select().for(CREDENTIAL))).toBe(false);
    expect(await decideRead(Password.select((p: any) => [p.hash]), SESSION, true)).toBe(false);
    expect(await decideRead(RefreshToken.select((t: any) => [t.tokenHash]))).toBe(false);
  });
});

describe("planeReadRule: other people's contact details", () => {
  it("admits the caller's own telephone, address and account email", async () => {
    expect(
      await decideRead(
        Player.select((p: any) => [
          p.telephone,
          p.address.select((a: any) => [a.postalCode, a.addressLocality, a.areaServed.name]),
        ]).for(ME)
      )
    ).toBe(true);
    expect(await decideRead(UserAccount.select((a: any) => [a.email]).for(MY_ACCOUNT))).toBe(true);
  });

  it("refuses another player's telephone, birth date, address and email", async () => {
    expect(await decideRead(Player.select((p: any) => [p.telephone]).for(OTHER))).toBe(false);
    expect(await decideRead(Player.select((p: any) => [p.birthDate]).for(OTHER))).toBe(false);
    expect(
      await decideRead(Player.select((p: any) => [p.address.select((a: any) => [a.postalCode])]).for(OTHER))
    ).toBe(false);
    expect(await decideRead(UserAccount.select((a: any) => [a.email]).for(OTHER_ACCOUNT))).toBe(false);
    expect(await decideRead(UserAccount.select((a: any) => [a.email]))).toBe(false);
    expect(await decideRead(PostalAddress.select((a: any) => [a.postalCode]))).toBe(false);
  });

  it('refuses them reached from the caller, or used in a filter', async () => {
    expect(
      await decideRead(
        Player.select((p: any) => [
          p.currentTeam.select((t: any) => [t.members.select((m: any) => [m.telephone])]),
        ]).for(ME)
      )
    ).toBe(false);
    expect(
      await decideRead(Player.select((p: any) => [p.givenName]).where((p: any) => p.telephone.equals('+1')))
    ).toBe(false);
  });

  it('admits admins, and reads without contact details for anyone', async () => {
    expect(await decideRead(Player.select((p: any) => [p.telephone]).for(OTHER), SESSION, true)).toBe(true);
    expect(await decideRead(UserAccount.select((a: any) => [a.email]), SESSION, true)).toBe(true);
    expect(await decideRead(Player.select((p) => [p.givenName, p.currentTeam]))).toBe(true);
    expect(await decideRead(Player.select((p) => [p.givenName]), null)).toBe(true);
    expect(await decideRead(Player.select((p: any) => [p.telephone]).for(ME), null)).toBe(false);
  });
});

describe('planeWriteRule: admin content and options', () => {
  it('refuses actions, topics and resources', async () => {
    expect(await decide(Action.update({ name: 'x' } as any).for(ACTION))).toBe(false);
    expect(await decide(Topic.update({ name: 'x' } as any).for(TOPIC))).toBe(false);
    expect(await decide(Resource.update({ name: 'x' } as any).for(RESOURCE))).toBe(false);
    expect(await decide(Resource.delete({ id: RESOURCE }))).toBe(false);
    expect(await decide(Topic.create({ name: 'x' } as any))).toBe(false);
  });

  it('admits creating an option, never changing or deleting one', async () => {
    expect(await decide(ActionOption.update({ points: 5 } as any).for(OPTION))).toBe(false);
    expect(await decide(ActionOption.delete({ id: OPTION }))).toBe(false);
  });
});

describe('planeWriteRule: the allow-list', () => {
  it('refuses any class the pages do not write, such as a medal threshold', async () => {
    expect(await decide(ThresholdScoreAlgorithm.update({ bronzeMinScore: 0 } as any).for(THRESHOLD))).toBe(false);
    expect(await decide(ThresholdScoreAlgorithm.delete({ id: THRESHOLD }))).toBe(false);
    expect(await decide(ThresholdScoreAlgorithm.create({ bronzeMinScore: 0 } as any))).toBe(false);
  });

  it('refuses address and area creates (the server sets addresses)', async () => {
    expect(
      await decide(PostalAddress.create({ postalCode: '1000', addressLocality: 'Ubud' } as any))
    ).toBe(false);
  });

  it('admits a custom option only as the bonus form makes it', async () => {
    const option = { name: 'Mine', description: 'd', isCustom: true, isBonus: true };
    expect(await decide(ActionOption.create({ ...option, points: 1 } as any))).toBe(true);
    expect(await decide(ActionOption.create({ ...option, points: 1000000 } as any))).toBe(false);
    expect(await decide(ActionOption.create({ ...option, isBonus: false, points: 1 } as any))).toBe(false);
    expect(await decide(ActionOption.create({ name: 'Mine', points: 1 } as any))).toBe(false);
  });

  it("refuses the own Person's other fields and a plan's action or event", async () => {
    expect(await decide(Player.update({ withoutAuthentication: true } as any).for(ME))).toBe(false);
    expect(await decide(Player.update({ hasTakenAction: true } as any).for(ME))).toBe(false);
    expect(await decide(ActionPlan.update({ action: { id: ACTION } } as any).for(MY_PLAN))).toBe(false);
    expect(await decide(Player.update({ attendance: 'home' } as any).for(ME))).toBe(true);
  });
});

describe('planeReadRule: unknown properties and shapes fail closed', () => {
  const readIr = (ir: any) =>
    planeReadRule(
      { ir, shapes: new Set(), propertyShapes: new Set(), store: null, linkedAuth: SESSION },
      async () => false
    );
  const base = (extra: any) => ({
    kind: 'select',
    root: { kind: 'shape_scan', shape: 'https://linked.cm/shape/peace-game/Player', alias: 'a0' },
    patterns: [],
    projection: [
      {
        alias: 'a1',
        expression: {
          kind: 'property_expr',
          sourceAlias: 'a0',
          property: 'https://linked.cm/shape/schema/Person/givenName',
        },
      },
    ],
    ...extra,
  });

  it('admits a plain read of names', async () => {
    expect(await readIr(base({}))).toBe(true);
  });

  it('refuses an order-by on a raw telephone predicate', async () => {
    expect(
      await readIr(
        base({
          orderBy: [
            {
              expression: { kind: 'property_expr', sourceAlias: 'a0', property: schema.telephone.id },
              direction: 'ASC',
            },
          ],
        })
      )
    ).toBe(false);
  });

  it('refuses a minus pattern on a raw address predicate or an unknown shape', async () => {
    expect(
      await readIr(
        base({
          patterns: [
            {
              kind: 'minus',
              patterns: [{ kind: 'traverse', from: 'a0', to: 'm1', property: schema.address.id }],
            },
          ],
        })
      )
    ).toBe(false);
    expect(
      await readIr(
        base({
          patterns: [
            {
              kind: 'minus',
              patterns: [{ kind: 'shape_scan', shape: 'https://example.org/NotAShape', alias: 'm1' }],
            },
          ],
        })
      )
    ).toBe(false);
  });
});

describe('planeWriteRule: client ids and shapes on creates', () => {
  it('refuses a create that names an existing node or another shape', async () => {
    const option = { name: 'Mine', description: 'd', isCustom: true, isBonus: true, points: 1 };
    expect(await decide(ActionOption.create({ ...option, __id: OPTION } as any))).toBe(false);
    expect(await decide(PostalAddress.create({ postalCode: '1', __id: ME } as any))).toBe(false);
    const ir = lower(PostalAddress.create({ postalCode: '1' } as any)) as any;
    ir.data.shape = 'https://linked.cm/shape/peace-game/Team';
    expect(
      await planeWriteRule(
        { ir, propertyShapes: collectQueryTargets(ir).propertyShapes, store: null, linkedAuth: SESSION },
        lookup
      )
    ).toBe(false);
  });
});

describe('planeWriteRule: the address link', () => {
  it('refuses any address write through the plane, a fresh address included', async () => {
    expect(await decide(Player.update({ address: { id: MY_NEW_ADDRESS } } as any).for(ME))).toBe(false);
    expect(await decide(Player.update({ address: { id: THEIR_ADDRESS } } as any).for(ME))).toBe(false);
    expect(await decide(Player.update({ address: null } as any).for(ME))).toBe(false);
  });
});

describe('planeReadRule: postal addresses', () => {
  it('refuses scanning or naming addresses, admits the own address through the own link', async () => {
    expect(await decideRead(PostalAddress.select())).toBe(false);
    expect(await decideRead(PostalAddress.select().for(THEIR_ADDRESS))).toBe(false);
    expect(
      await decideRead(
        Player.select((p: any) => [p.address.select((a: any) => [a.postalCode])]).for(ME)
      )
    ).toBe(true);
    expect(await decideRead(PostalAddress.select(), SESSION, true)).toBe(true);
  });
});
