// Request handlers for the Task resource. Every query is scoped to the
// logged-in user (req.user), so users can only see and change their own tasks.
// Express 5 forwards rejected promises to the global error handler automatically.
const Task = require('../models/Task');

function notFound(res, id) {
  return res.status(404).json({ error: 'Not Found', message: `Task with id '${id}' was not found` });
}

// POST /api/tasks
exports.createTask = async (req, res) => {
  const task = await Task.create({ ...req.body, owner: req.user._id });
  res.status(201).json(task);
};

// GET /api/tasks?completed=true|false
exports.getTasks = async (req, res) => {
  const filter = { owner: req.user._id };
  const { completed } = req.query;

  if (completed !== undefined) {
    if (completed !== 'true' && completed !== 'false') {
      return res.status(400).json({
        error: 'Bad Request',
        message: "Query parameter 'completed' must be 'true' or 'false'",
      });
    }
    filter.isCompleted = completed === 'true';
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.status(200).json(tasks);
};

// GET /api/tasks/:id
exports.getTaskById = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
  if (!task) return notFound(res, req.params.id);
  res.status(200).json(task);
};

// PUT /api/tasks/:id  and  PATCH /api/tasks/:id
exports.updateTask = async (req, res) => {
  const update = { ...req.body };

  // PUT replaces the editable fields: anything not sent goes back to its default.
  if (req.method === 'PUT') {
    update.description ??= '';
    update.isCompleted ??= false;
    update.dueDate ??= null;
  }

  const task = await Task.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, update, {
    returnDocument: 'after', // return the updated document
    runValidators: true, // enforce schema rules on update
  });
  if (!task) return notFound(res, req.params.id);
  res.status(200).json(task);
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!task) return notFound(res, req.params.id);
  res.status(200).json({ message: 'Task deleted successfully', task });
};
