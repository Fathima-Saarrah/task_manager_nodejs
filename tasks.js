#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.resolve(__dirname, 'tasks.json');
const VALID_STATUSES = ['todo', 'in-progress', 'done'];

async function loadTasks() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function saveTasks(tasks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

function printTasks(tasks, filterStatus) {
  const items = filterStatus
    ? tasks.filter((task) => task.status === filterStatus)
    : tasks;

  if (!items.length) {
    console.log(filterStatus ? `No tasks with status '${filterStatus}'.` : 'No tasks found.');
    return;
  }

  console.log('ID  STATUS       TITLE');
  console.log('--- ----------- --------------------------------');
  items.forEach((task) => {
    console.log(
      String(task.id).padEnd(3) +
        ' ' +
        task.status.padEnd(11) +
        ' ' +
        task.title
    );
  });
}

function showHelp() {
  console.log(`Task Tracker CLI

Usage:
  node tasks.js add "Task title"
  node tasks.js list [status]
  node tasks.js update <id> <status>
  node tasks.js delete <id>
  node tasks.js help

Commands:
  add       Add a new task with status 'todo'
  list      List all tasks or tasks by status ('todo', 'in-progress', 'done')
  update    Change the status of a task by ID
  delete    Remove a task by ID
  help      Show this message
`);
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Task ID must be a positive integer.');
  }
  return id;
}

async function addTask(title) {
  if (!title) {
    console.error('Error: Task title is required.');
    process.exit(1);
  }

  const tasks = await loadTasks();
  const nextId = tasks.length ? Math.max(...tasks.map((task) => task.id)) + 1 : 1;
  const task = { id: nextId, title: title.trim(), status: 'todo', createdAt: new Date().toISOString() };

  tasks.push(task);
  await saveTasks(tasks);
  console.log(`Added task ${task.id}: ${task.title}`);
}

async function listTasks(status) {
  if (status && !VALID_STATUSES.includes(status)) {
    console.error(`Error: Status must be one of ${VALID_STATUSES.join(', ')}.`);
    process.exit(1);
  }
  const tasks = await loadTasks();
  printTasks(tasks, status);
}

async function updateTask(idValue, status) {
  const id = parseId(idValue);
  if (!VALID_STATUSES.includes(status)) {
    console.error(`Error: Status must be one of ${VALID_STATUSES.join(', ')}.`);
    process.exit(1);
  }

  const tasks = await loadTasks();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    console.error(`Error: No task found with ID ${id}.`);
    process.exit(1);
  }

  tasks[index].status = status;
  tasks[index].updatedAt = new Date().toISOString();
  await saveTasks(tasks);
  console.log(`Updated task ${id} to '${status}'.`);
}

async function deleteTask(idValue) {
  const id = parseId(idValue);
  const tasks = await loadTasks();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    console.error(`Error: No task found with ID ${id}.`);
    process.exit(1);
  }

  const [deleted] = tasks.splice(index, 1);
  await saveTasks(tasks);
  console.log(`Deleted task ${deleted.id}: ${deleted.title}`);
}

async function run() {
  const [,, command, ...args] = process.argv;

  try {
    switch (command) {
      case 'add':
        await addTask(args.join(' '));
        break;
      case 'list':
        await listTasks(args[0]);
        break;
      case 'update':
        await updateTask(args[0], args[1]);
        break;
      case 'delete':
        await deleteTask(args[0]);
        break;
      case 'help':
      case undefined:
        showHelp();
        break;
      default:
        console.error(`Unknown command: ${command}`);
        showHelp();
        process.exit(1);
    }
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

run();
