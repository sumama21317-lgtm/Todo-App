const SUPABASE_URL = "https://saifdpxnyiweznqtkclf.supabase.co";
const SUPABASE_KEY = "sb_publishable_5V6yRNTBfLUbbA9OdCrQKA_ZvHwG1SZ";

const db = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const form = document.getElementById("todoForm");
const title = document.getElementById("title");
const description = document.getElementById("description");
const todoList = document.getElementById("todoList");
const message = document.getElementById("message");

function showMessage(text) {
    message.textContent = text;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// READ TODOS
async function getTodos() {
    showMessage("Loading tasks...");

    const { data, error } = await db
        .from("todos")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        showMessage(error.message);
        return;
    }

    todoList.innerHTML = "";

    data.forEach(todo => {
        todoList.innerHTML += `
            <div class="todo-item">
                <h3>${escapeHTML(todo.title)}</h3>
                <p>${escapeHTML(todo.description)}</p>

                <p>
                    Status: ${todo.is_completed ? "Completed" : "Pending"}
                </p>

                <button data-action="complete" data-id="${todo.id}">
                    ${todo.is_completed ? "Mark Pending" : "Complete"}
                </button>

                <button data-action="edit" data-id="${todo.id}">
                    Edit
                </button>

                <button data-action="delete" data-id="${todo.id}">
                    Delete
                </button>
            </div>
        `;
    });

    showMessage(data.length ? "Tasks loaded successfully!" : "No tasks yet.");
}

// CREATE TODO
form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const { error } = await db
        .from("todos")
        .insert([{
            title: title.value,
            description: description.value
        }]);

    if (error) {
        showMessage(error.message);
        return;
    }

    form.reset();
    showMessage("Task added successfully!");
    getTodos();
});

// UPDATE AND DELETE
todoList.addEventListener("click", async function(e) {
    const button = e.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "delete") {
        if (!confirm("Are you sure you want to delete this task?")) {
            return;
        }

        const { error } = await db
            .from("todos")
            .delete()
            .eq("id", id);

        if (error) {
            showMessage(error.message);
            return;
        }

        showMessage("Task deleted!");
        getTodos();
    }

    if (action === "edit") {
        const newTitle = prompt("Enter new task title:");

        if (newTitle === null || !newTitle.trim()) return;

        const newDescription = prompt("Enter new description:");

        if (newDescription === null) return;

        const { error } = await db
            .from("todos")
            .update({
                title: newTitle,
                description: newDescription
            })
            .eq("id", id);

        if (error) {
            showMessage(error.message);
            return;
        }

        showMessage("Task updated!");
        getTodos();
    }

    if (action === "complete") {
        const { data, error: fetchError } = await db
            .from("todos")
            .select("is_completed")
            .eq("id", id)
            .single();

        if (fetchError) {
            showMessage(fetchError.message);
            return;
        }

        const { error } = await db
            .from("todos")
            .update({
                is_completed: !data.is_completed
            })
            .eq("id", id);

        if (error) {
            showMessage(error.message);
            return;
        }

        showMessage("Task status updated!");
        getTodos();
    }
});

// INITIAL LOAD
getTodos();
