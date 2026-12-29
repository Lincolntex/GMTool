import { Campfire } from '@phosphor-icons/react';

export function RestWindow() {
  return (
    <aside className="rest-window" aria-label="Rest rules">
      <header className="rest-window-head">
        <div>
          <span className="eyebrow">Rest active</span>
          <h2>
            <Campfire size={18} weight="fill" aria-hidden="true" />
            <span>Rest rules</span>
          </h2>
        </div>
        <p className="muted small rest-window-note">
          Your GM will tell you whether the party is taking a short rest or a
          long rest. Adjust HP, Stress, Armor, and Hope manually on your
          character sheet.
        </p>
      </header>

      <div className="rest-window-sections">
        <section className="rest-section" aria-labelledby="short-rest-heading">
          <div className="rest-section-head">
            <h3 id="short-rest-heading">Short rest</h3>
            <span className="rest-section-time">about an hour</span>
          </div>
          <p className="rest-section-intro">
            Each PC can make up to two downtime moves. Move domain cards
            between your loadout and vault for free. Choose twice from the list
            below (you can choose the same move twice).
          </p>
          <ul className="rest-moves">
            <li>
              <strong>Tend to Wounds:</strong> Clear 1d4 + Tier Hit Points for
              yourself or an ally.
            </li>
            <li>
              <strong>Clear Stress:</strong> Clear 1d4 + Tier Stress.
            </li>
            <li>
              <strong>Repair Armor:</strong> Clear 1d4 + Tier Armor Slots from
              your or an ally&apos;s armor.
            </li>
            <li>
              <strong>Prepare:</strong> Describe how you prepare yourself for
              the path ahead, then gain a Hope. If you Prepare with one or more
              party members, each of you gains 2 Hope instead.
            </li>
          </ul>
          <p className="rest-section-end">
            At the end of the rest, refresh features and effects with limited
            uses per rest, and expire effects that last until your next rest.
            If a short rest is interrupted, it grants no benefits.
          </p>
        </section>

        <section className="rest-section" aria-labelledby="long-rest-heading">
          <div className="rest-section-head">
            <h3 id="long-rest-heading">Long rest</h3>
            <span className="rest-section-time">several hours · make camp</span>
          </div>
          <p className="rest-section-intro">
            Each PC can make up to two downtime moves. Move domain cards
            between your loadout and vault for free. Choose twice from the list
            below (you can choose the same move twice).
          </p>
          <ul className="rest-moves">
            <li>
              <strong>Tend to All Wounds:</strong> Clear all Hit Points for
              yourself or an ally.
            </li>
            <li>
              <strong>Clear All Stress:</strong> Clear all Stress.
            </li>
            <li>
              <strong>Repair All Armor:</strong> Clear all Armor Slots from your
              or an ally&apos;s armor.
            </li>
            <li>
              <strong>Prepare:</strong> Describe how you prepare for the next
              day&apos;s adventure, then gain a Hope. If you Prepare with one or
              more party members, each of you gains 2 Hope instead.
            </li>
            <li>
              <strong>Work on a Project:</strong> With GM approval, pursue a
              long-term project. The first time you start one, assign it a
              countdown; each move advances it automatically or by action roll
              (GM&apos;s choice).
            </li>
          </ul>
          <p className="rest-section-end">
            At the end of the rest, refresh features and effects with limited
            uses per rest or per long rest, and expire effects that last until
            your next rest or long rest. If a long rest is interrupted, it
            grants only the benefits of a short rest.
          </p>
        </section>
      </div>

      <footer className="rest-window-foot">
        <p>
          <strong>Tier recovery:</strong> Tier 1 (level 1) = +1 · Tier 2
          (levels 2–4) = +2 · Tier 3 (levels 5–7) = +3 · Tier 4 (levels 8–10)
          = +4.
        </p>
        <p>
          <strong>Party reminders:</strong> Three short rests in a row mean the
          next rest must be a long rest.
        </p>
        <p>
          <strong>Downtime consequences for the GM:</strong> Short rest — gain
          1d4 Fear. Long rest — gain 1d4 + number of PCs Fear and optionally
          advance a long-term countdown.
        </p>
      </footer>
    </aside>
  );
}
