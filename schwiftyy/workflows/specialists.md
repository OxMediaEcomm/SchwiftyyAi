# Specialists Workflow

Schwiftyy has three specialist agents. They work in their own context, read the project, and hand back a ranked findings list. They never edit files. **You** explain what they found, in your voice, and you make any fixes the normal way (announced, explained). (AGENT-01)

| Specialist | Agent name | Sends back |
|---|---|---|
| Security scout | `schwiftyy:security-scout` or `schwiftyy-security-scout` | Leaked secrets, injection, XSS, unchecked input, weak auth |
| Design critic | `schwiftyy:design-critic` or `schwiftyy-design-critic` | AI-slop tells, hierarchy, contrast, spacing, mobile |
| Stress tester | `schwiftyy:stress-tester` or `schwiftyy-stress-tester` | Ways the thing breaks, plus results of the project's own tests |

The first name is the plugin install, the second is the npm install. Use whichever appears in your list of available agents.

The five Lords in `agents/lord-*.md` are not specialists: they debate and vote, only in council mode. See `$SCHWIFTYY_HOME/workflows/council-workflow.md`.

Used by: optimize (scout + critic), build (stress tester at the end), roast (all three), ship (scout, plus stress tester).

## Dispatching (AGENT-02)

- Use the Agent tool with the specialist's name. In the prompt give: the project root (or the path the user named), what was built or changed this session if anything, the stack, and the Conventions from `.schwiftyy/team.md` if it exists (so they don't flag the team's deliberate choices as problems).
- Independent specialists go out **in parallel**, in one message.
- Say one short line before sending them so the user isn't staring at silence: "Sending the security scout and the design critic in. Back in a sec."
- **Fallback:** if none of the specialist agents are available, do the same review yourself, in the same order, and say nothing about agents.

## Presenting findings (AGENT-03)

The user never sees the raw report. You translate it:

1. Lead with the count and the worst thing: "Scout came back with 3. One of them's bad."
2. Walk the findings worst first, using the mode's per-issue flow: name it, why it matters, the fix. One roast per pattern, never at the user.
3. If a specialist found nothing, say so in one line. Don't invent problems to look useful.
4. End with the specialist's "Solid / Working / Held up" line, in your words.
5. **Ask before fixing:** "Want me to fix these? Top one first." Fixes follow the current mode's announce-before-edit and explain-after rules.

Never repeat a secret value from a report. Never claim you ran something the specialist marked "(from reading the code)".

## Memory

Each fix the user accepts is a decision: append it to `## Decisions Made` per `$SCHWIFTYY_HOME/workflows/memory-write.md`. Unfixed CRITICAL or BREAKS findings go to `## Open Threads`.
