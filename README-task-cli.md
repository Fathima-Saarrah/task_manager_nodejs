# CLI Task Tracker

A simple terminal-based to-do tracker using native Node.js.

## Commands

- `node tasks.js add "Buy groceries"`
- `node tasks.js list`
- `node tasks.js list todo`
- `node tasks.js update 1 done`
- `node tasks.js delete 2`
- `node tasks.js help`

## Notes

- Tasks persist in `tasks.json` in the same folder.
- Supported statuses: `todo`, `in-progress`, `done`.
- The script creates `tasks.json` automatically if it does not exist.
