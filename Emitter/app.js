const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { URL } = require("url");
const EventEmitter = require("events");
const eventEmitter = new EventEmitter();
eventEmitter.on("participantRegistered", (name) => {
    console.log(`New participant registered: ${name}`);
});
const dataFolder = path.join(__dirname, "data");
if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder);
}
const filePath = path.join(dataFolder, "participants.txt");
if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "");
}
const server = http.createServer((req, res) => {
    const myURL = new URL(req.url, `http://${req.headers.host}`);
    const pathname = myURL.pathname;
    if (pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(`
<!DOCTYPE html>
<html>
<head>
    <title>Workshop Registration System</title>
    <style>
        body{
            font-family: Arial;
            background:#f4f4f4;
            text-align:center;
            margin-top:40px;
        }
        h1{
            color:#333;
        }
        form{
            background:white;
            width:350px;
            margin:auto;
            padding:20px;
            border-radius:8px;
            box-shadow:0 0 10px gray;
        }
        input{
            width:90%;
            padding:10px;
            margin:10px;

        }
        button{
            padding:10px 20px;
            margin:8px;
            cursor:pointer;
            border:none;
            border-radius:5px;
            background:#007bff;
            color:white;
            font-size:16px;
        }
        button:hover{
            background:#0056b3;
        }
    </style>
</head>
<body>
<h1>Welcome to Workshop Registration System</h1>
<form action="/register" method="GET">
<input type="text" name="name" placeholder="Enter Participant Name" required><br>
<input type="text" name="course" placeholder="Enter Course" required><br>
<button type="submit">Register Participant</button><br>
</form><br>
<button onclick="location.href='/participants'">View Participant</button>
<button onclick="location.href='/system'">System Information</button>
<button onclick="location.href='/download-report'">Download Report</button>
</body>
</html>`);
    }
    else if (pathname === "/register") {
        const name = myURL.searchParams.get("name");
        const course = myURL.searchParams.get("course");
        if (!name || !course) {
            res.writeHead(400, { "Content-Type": "text/plain" });
            return res.end("Please provide both Name and Course.");
        }
        const participant = `Name: ${name}\nCourse: ${course}\n\n`;
        fs.appendFile(filePath, participant, (err) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Unable to save participant.");
            }
            eventEmitter.emit("participantRegistered", name);
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(`
                <h2>Participant Registered Successfully!</h2>
                <a href="/">Go Home</a><br><br>
                <a href="/participants">View Participants</a>
            `);
        });
    }
    else if (pathname === "/participants") {
        fs.readFile(filePath, "utf8", (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Cannot read participants.");
            }
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(`
<!DOCTYPE html>
<html>
<head>
<title>Participants</title>
<style>
body{
font-family:Arial;
text-align:center;
background:#f4f4f4;
}
pre{
background:white;
width:500px;
margin:auto;
padding:20px;
box-shadow:0 0 10px gray;
text-align:left;
}
button{
padding:10px 20px;
margin:10px;
background:#007bff;
color:white;
border:none;
cursor:pointer;
}
</style>     
</head>
<body>
<h1>Registered Participants</h1>
<pre>${data || "No Participants Registered Yet."}</pre>
<button onclick="location.href='/'">Back Home</button>
</body>
</html>`);
        });
    }
    else if (pathname === "/system") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(`
<h2>System Information</h2>
<pre>
Operating System : ${os.platform()}
Architecture     : ${os.arch()}
Hostname         : ${os.hostname()}
Home Directory   : ${os.homedir()}
</pre>
<a href="/">Back Home</a>
`);
    }
    else if (pathname === "/download-report") {
        res.writeHead(200, {
            "Content-Type": "text/plain",
            "Content-Disposition":
            "attachment; filename=participants.txt"
        });
        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
        stream.on("error", () => {
            res.end("Unable to download report.");
        });
    }
    else {
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end(`
<h1>404 Page Not Found</h1>
<a href="/">Go Home</a>
`);
    }
});
server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});