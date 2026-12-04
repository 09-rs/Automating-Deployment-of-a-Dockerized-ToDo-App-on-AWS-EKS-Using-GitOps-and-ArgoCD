import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, test, vi } from "vitest";
import App from "./App.jsx";

describe("ToDo application API integration", () => {
    beforeEach(() => {
        vi.stubGlobal("fetch", vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test("loads tasks and creates a task through the API", async () => {
        const createdTask = {
            id: "test-task-123",
            title: "Learn EKS",
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        fetch
            .mockResolvedValueOnce({
                ok: true,
                json: async () => []
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => createdTask
            });

        render(<App />);

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                "/api/tasks",
                expect.any(Object)
            );
        });

        fireEvent.change(screen.getByLabelText("add something"), {
            target: { value: "Learn EKS" }
        });

        fireEvent.click(screen.getByRole("button", { name: /add/i }));

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                "/api/tasks",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ title: "Learn EKS" })
                })
            );

            expect(screen.getByText("Learn EKS")).toBeTruthy();
        });
    });
});