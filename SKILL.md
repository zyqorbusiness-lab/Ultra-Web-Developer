# Beast Website Builder

## Start with the workflow

- Read [WORKFLOW.md](WORKFLOW.md) first and follow its phase gates in order.

- Read [AGENTS.md](AGENTS.md) for the repo layout and house rules.

- Read [skills/gravitas-thinking/SKILL.md](skills/gravitas-thinking/SKILL.md) before changing code.

- Run `node skills/premium-website-playbook/scripts/route.mjs --tier premium` from this folder to get the route for the site.

- Use `node skills/premium-website-playbook/scripts/route.mjs --step <id> --tier <tier>` while working so only the current step skills stay in context.

- Open the one or two skills the router names for the current step and finish its gate before opening the next skill.

## Build with guidance and components

- Query Modern Web Guidance before writing UI code with `npm run guidance -- search "<pattern>"` from this folder.

- Retrieve a guide with `npm run guidance -- retrieve "<topic>"` when search points to it.

- Start from a component in [components](components/README.md) before writing a similar UI piece from scratch.

- Keep component files and their shared assets in place because demos use relative references.

- Keep licences and credits intact and add a credit file for every new asset as [skills/imagery-assets-licensing/SKILL.md](skills/imagery-assets-licensing/SKILL.md) describes.

## Check before shipping

- Run `npm run guidance -- legacy-scan <site folder>` after building and fix the patterns it reports.

- Run `npm run validate` and `npm test` from this folder after the last edit and report the result.

- Run the QA harness from [skills/qa-harness/SKILL.md](skills/qa-harness/SKILL.md) on every page you touched and look at the screenshots it produces.

- State what you verified and what you could not verify in the final report.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.
