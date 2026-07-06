import { addEmployee, viewEmployees } from "./employee.js";
import { systemInfo } from "./system.js";

export async function handleRoutes(request, response) {

    response.setHeader("Content-Type", "text/plain");

    if (request.url === "/") {
        response.end("Welcome to Employee Management System");
    }

    else if (request.url === "/add") {
        await addEmployee(response);
    }

    else if (request.url === "/employees") {
        await viewEmployees(response);
    }

    else if (request.url === "/system") {
        systemInfo(response);
    }

    else {
        response.statusCode = 404;
        response.end("404 Page Not Found");
    }

}