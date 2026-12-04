
import express from "express";
import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  ScanCommand,
  DeleteCommand
} from "@aws-sdk/lib-dynamodb";

const app = express();
const PORT = Number(process.env.PORT || 3000);
const TABLE_NAME = process.env.DYNAMODB_TABLE;

app.use(express.json());

const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1"
});

const db = DynamoDBDocumentClient.from(dynamoClient);

// Process health check. This does not verify DynamoDB connectivity.
app.get("/healthz", (req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "todo-backend"
  });
});

// Prevent database operations when the table is not configured.
function requireTable(req, res, next) {
  if (!TABLE_NAME) {
    return res.status(503).json({
      error: "DYNAMODB_TABLE environment variable is not configured"
    });
  }

  next();
}

// Retrieve all tasks.
app.get("/api/tasks", requireTable, async (req, res) => {
  try {
    const result = await db.send(
      new ScanCommand({
        TableName: TABLE_NAME
      })
    );

    res.json(result.Items || []);
  } catch (error) {
    console.error("Failed to retrieve tasks:", error);
    res.status(500).json({ error: "Failed to retrieve tasks" });
  }
});

// Create a task.
app.post("/api/tasks", requireTable, async (req, res) => {
  try {
    const body = req.body ?? {};

    if (typeof body.title !== "string" || !body.title.trim()) {
      return res.status(400).json({
        error: "Task title must be a non-empty string"
      });
    }

    const now = new Date().toISOString();

    const task = {
      id: randomUUID(),
      title: body.title.trim(),
      completed: false,
      createdAt: now,
      updatedAt: now
    };

    await db.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: task
      })
    );

    res.status(201).json(task);
  } catch (error) {
    console.error("Failed to create task:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// Update a task.
app.put("/api/tasks/:id", requireTable, async (req, res) => {
  try {
    const body = req.body ?? {};

    const existing = await db.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { id: req.params.id }
      })
    );

    if (!existing.Item) {
      return res.status(404).json({ error: "Task not found" });
    }

    let title = existing.Item.title;

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return res.status(400).json({
          error: "Task title must be a non-empty string"
        });
      }

      title = body.title.trim();
    }

    const completed =
      body.completed === undefined
        ? existing.Item.completed
        : body.completed;

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        error: "completed must be a boolean"
      });
    }

    const updatedTask = {
      ...existing.Item,
      title,
      completed,
      updatedAt: new Date().toISOString()
    };

    await db.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: updatedTask
      })
    );

    res.json(updatedTask);
  } catch (error) {
    console.error("Failed to update task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// Delete a task.
app.delete("/api/tasks/:id", requireTable, async (req, res) => {
  try {
    const existing = await db.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { id: req.params.id }
      })
    );

    if (!existing.Item) {
      return res.status(404).json({ error: "Task not found" });
    }

    await db.send(
      new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { id: req.params.id }
      })
    );

    res.status(200).json({
      message: "Task deleted successfully",
      id: req.params.id
    });
  } catch (error) {
    console.error("Failed to delete task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ToDo backend listening on port ${PORT}`);
});
