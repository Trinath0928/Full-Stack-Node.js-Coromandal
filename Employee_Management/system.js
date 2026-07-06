import os from "node:os";

export function systemInfo(response) {

    const data = `
Operating System : ${os.platform()}

Architecture : ${os.arch()}

Home Directory : ${os.homedir()}

Total Memory : ${os.totalmem()}

Free Memory : ${os.freemem()}
`;

    response.end(data);

}