resource "aws_dynamodb_table" "todo_tasks" {
  name         = "${var.project_name}-tasks"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute {
    name = "id"
    type = "S"
  }

  server_side_encryption {
    enabled = true
  }

  tags = {
    Project     = var.project_name
    Environment = var.environment
    Name        = "${var.project_name}-tasks"
  }
}

output "dynamodb_table_name" {
  description = "DynamoDB table used by the ToDo backend"
  value       = aws_dynamodb_table.todo_tasks.name
}

output "dynamodb_table_arn" {
  description = "ARN of the ToDo tasks DynamoDB table"
  value       = aws_dynamodb_table.todo_tasks.arn
}
