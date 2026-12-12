# Windows tested-source sync

The installed Windows testing engine was compared with the GitHub Test checkout, ignoring CRLF/LF differences. The only functional differences among existing tracked application source files were in `dashboard/server/journal.mjs` and `dashboard/server/paper-execution.mjs`. Most capabilities described in the completed issues were already present in Test.

Both request boundaries now accept `http://127.0.0.1:5180` and `http://localhost:5180`. This prevents local dashboard requests being rejected solely because of the hostname. An explicitly configured additional dashboard origin is retained. Other origins remain rejected. Reset token and state-ID checks remain in place.

Validation performed in the isolated verification copy, with both source files byte-identical to the installed testing engine:

- `npm run test:mnq`: 174 passed, 0 failed, 0 skipped.
- `node --test tests/loopback-origin.test.mjs`: 2 passed, 0 failed. Both handlers accept both supported dashboard hostnames and reject a foreign origin and the wrong localhost port. Tests use ephemeral loopback servers and temporary fixture state. Journal acceptance is checked at unsupported-contract validation without appending trades.
- The new regression file was then added to the configured `test:mnq` command: the combined suite passed 176 tests with 0 failures and 0 skips.

No installed trading state or broker settings were changed by these tests.

The installed `journal-origin-20261126.test.mjs` contains only an unfinished marker and was not imported. It remains a known failure outside the configured suite. General permanent journal rejection recovery is not established by the hostname fix.

The Sierra output-path correction was a local chart configuration change and is not part of this code commit. Populated browser flows, full installed archive jobs, real feed reconnection and live broker execution retain the verification limits recorded in the issue comments.
