# Final validation with chrome-devtools-mcp

All tools are `mcp__plugin_chrome-devtools-mcp_chrome-devtools__<name>`. The step is mandatory: if the MCP is unavailable, stop and ask the user.

## Recipe

1. `npm run lint` and `npm run build` must pass first. They catch what the browser will not.
2. Start the dev server in the background (`npm run dev`, port 3000) and wait until it answers.
3. `new_page` (or `navigate_page`) to each affected URL, for example `http://localhost:3000/join`.
4. `take_snapshot`: confirm structure, text and hrefs in the hydrated DOM.
5. `take_screenshot` at desktop width, then at mobile (`resize_page` to 375x812, or `emulate`). Repeat in light and dark theme when styles or colors changed.
6. `list_console_messages`: no new errors or warnings (hydration errors such as React #418 count). Open suspicious ones with `get_console_message`.
7. `list_network_requests`: no 4xx/5xx and no missing assets caused by the change.
8. If the change adds behaviour, exercise it (`click`, `fill`, `press_key`, `wait_for`) and re-check console.
9. Performance or accessibility changes: `lighthouse_audit`, or `performance_start_trace` / `performance_stop_trace`.
10. `close_page` and stop the dev server when done.

If the change has no visible surface (config, scripts), still open the main routes and confirm they load without console errors, and say explicitly that the rest was covered by build and tests.

## Evidence report

End the validation with a table the user can scan:

| Acceptance criterion | Evidence | Result |
| --- | --- | --- |
| Title on `/join` does not leave an orphan word at 375px | Screenshot mobile, snapshot `h1` text | pass |
| No console errors on `/join` | `list_console_messages`: 0 errors | pass |

Record it in the plan (under the validation task) so a later chat can see what was checked.
