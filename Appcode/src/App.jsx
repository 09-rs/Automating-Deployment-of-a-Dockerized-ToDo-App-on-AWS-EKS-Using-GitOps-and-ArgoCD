
import React, { Component } from "react";
import "bootstrap/dist/css/bootstrap.css";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import InputGroup from "react-bootstrap/InputGroup";
import FormControl from "react-bootstrap/FormControl";
import ListGroup from "react-bootstrap/ListGroup";

class App extends Component {
    constructor(props) {
        super(props);

        this.state = {
            userInput: "",
            list: [],
            loading: true,
            error: ""
        };
    }

    async componentDidMount() {
        await this.loadTasks();
    }

    async apiRequest(path, options = {}) {
        const response = await fetch(path, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "API request failed");
        }

        return data;
    }

    async loadTasks() {
        try {
            const tasks = await this.apiRequest("/api/tasks");

            this.setState({
                list: tasks,
                loading: false,
                error: ""
            });
        } catch (error) {
            this.setState({
                loading: false,
                error: `Unable to load tasks: ${error.message}`
            });
        }
    }

    updateInput(value) {
        this.setState({ userInput: value });
    }

    async addItem() {
        const title = this.state.userInput.trim();

        if (!title) return;

        try {
            const task = await this.apiRequest("/api/tasks", {
                method: "POST",
                body: JSON.stringify({ title })
            });

            this.setState((previousState) => ({
                list: [...previousState.list, task],
                userInput: "",
                error: ""
            }));
        } catch (error) {
            this.setState({
                error: `Unable to add task: ${error.message}`
            });
        }
    }

    async deleteItem(id) {
        try {
            await this.apiRequest(`/api/tasks/${encodeURIComponent(id)}`, {
                method: "DELETE"
            });

            this.setState((previousState) => ({
                list: previousState.list.filter((item) => item.id !== id),
                error: ""
            }));
        } catch (error) {
            this.setState({
                error: `Unable to delete task: ${error.message}`
            });
        }
    }

    async editItem(id, currentTitle) {
        const editedTodo = prompt("Edit the todo:", currentTitle);

        if (editedTodo === null || !editedTodo.trim()) return;

        try {
            const updatedTask = await this.apiRequest(
                `/api/tasks/${encodeURIComponent(id)}`,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        title: editedTodo.trim()
                    })
                }
            );

            this.setState((previousState) => ({
                list: previousState.list.map((item) =>
                    item.id === id ? updatedTask : item
                ),
                error: ""
            }));
        } catch (error) {
            this.setState({
                error: `Unable to edit task: ${error.message}`
            });
        }
    }

    render() {
        return (
            <Container>
                <Row
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        fontSize: "3rem",
                        fontWeight: "bolder"
                    }}
                >
                    10WeeksofCloudOps - TODO LIST
                </Row>

                <hr />

                {this.state.error && (
                    <Row>
                        <Col md={{ span: 5, offset: 4 }}>
                            <div className="alert alert-danger" role="alert">
                                {this.state.error}
                            </div>
                        </Col>
                    </Row>
                )}

                <Row>
                    <Col md={{ span: 5, offset: 4 }}>
                        <InputGroup className="mb-3">
                            <FormControl
                                placeholder="add item . . ."
                                size="lg"
                                value={this.state.userInput}
                                onChange={(item) =>
                                    this.updateInput(item.target.value)
                                }
                                aria-label="add something"
                            />

                            <Button
                                variant="dark"
                                className="mt-2"
                                onClick={() => this.addItem()}
                                disabled={!this.state.userInput.trim()}
                            >
                                ADD
                            </Button>
                        </InputGroup>
                    </Col>
                </Row>

                <Row>
                    <Col md={{ span: 5, offset: 4 }}>
                        {this.state.loading ? (
                            <p>Loading tasks...</p>
                        ) : (
                            <ListGroup>
                                {this.state.list.map((item) => (
                                    <ListGroup.Item
                                        key={item.id}
                                        variant="dark"

                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center"
                                        }}
                                    >
                                        <span>{item.title}</span>

                                        <span>
                                            <Button
                                                style={{ marginRight: "10px" }}
                                                variant="light"
                                                onClick={() =>
                                                    this.deleteItem(item.id)
                                                }
                                            >
                                                Delete
                                            </Button>

                                            <Button
                                                variant="light"
                                                onClick={() =>
                                                    this.editItem(
                                                        item.id,
                                                        item.title
                                                    )
                                                }
                                            >
                                                Edit
                                            </Button>
                                        </span>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        )}
                    </Col>
                </Row>
            </Container>
        );
    }
}

export default App;
