   import fs from "node:fs/promises";
import path from "node:path";

const filePath = path.join("reports", "employees.txt");

export async function addEmployee(response) {

    const employeeData = `ID : 101
Name : John
Department : IT

ID : 102
Name : David
Department : HR

`;

    try {
        await fs.appendFile(filePath, employeeData);
        response.end("Employee Added Successfully");
    } catch (error) {
        response.end("Error Adding Employee");
    }

}

export async function viewEmployees(response) {

    try {
        const data = await fs.readFile(filePath, "utf-8");
        response.end(data);
    } catch (error) {
        response.end("No Employee Data Found");
    }

}