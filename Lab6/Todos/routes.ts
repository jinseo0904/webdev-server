import TodosDao from "./dao";
export default function TodoRoutes(app) {
  const dao = TodosDao();

  const findAllTodos = async (req, res) => {
    const {completed} = req.query;
    if (completed !== undefined) {
      res.json(await dao.findTodosByCompleted(completed === "true"));
      return;
    }
    const todos = await dao.findAllTodos();
    res.json(todos);
  };
  const findTodoById = async (req, res) => {
    const todo = await dao.findTodoById(req.params.todoId);
    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.json(todo);
  };
  const createTodo = async (req, res) => {
    try {
      const todo = await dao.createTodo(req.body);
      res.json(todo);
    } catch (e) {
      if (e.name === "ValidationError") {
        res.status(400).json({ message: e.message });
        return;
      }
      throw e;
    }
  };
  const updateTodo = async (req, res) => {
    const { todoId } = req.params;
    const status = await dao.updateTodo(todoId, req.body);
    if (status.matchedCount === 0) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.json(await dao.findTodoById(todoId));
  };
  const deleteTodo = async (req, res) => {
    const status = await dao.deleteTodo(req.params.todoId);
    if (status.deletedCount === 0) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.sendStatus(200);
  };

  app.get("/lab6/todos", findAllTodos);
  app.get("/lab6/todos/:todoId", findTodoById);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:todoId", updateTodo);
  app.delete("/lab6/todos/:todoId", deleteTodo);
}
