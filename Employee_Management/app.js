import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { handleRoutes } from "./routes.js";

await fs.mkdir("reports", { recursive: true });
const server = http.createServer(async (request, response) => {

    if (request.url === "/") {

        const html = await fs.readFile(
            path.join("views", "index.html"),
            "utf-8"
        );

        response.writeHead(200, {
            "Content-Type": "text/html"
        });

        response.end(html);
    }

    else if (request.url === "/style.css") {

        const css = await fs.readFile(
            path.join("public", "style.css"),
            "utf-8"
        );

        response.writeHead(200, {
            "Content-Type": "text/css"
        });

        response.end(css);
    }
    else if (request.url === "/script.js") {

        const js = await fs.readFile(
            path.join("public", "script.js"),
            "utf-8"
        );

        response.writeHead(200, {
            "Content-Type": "application/javascript"
        });

        response.end(js);
    }

    else {
        handleRoutes(request, response);

    }
});

server.listen(3000, () => {

    console.log("Server running on http://localhost:3000");

});