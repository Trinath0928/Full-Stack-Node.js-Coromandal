const dns = require('dns');
const os = require('os');
const util = require('util');

const lookup = util.promisify(dns.lookup);

function getSystemInfo() {
  return {
    operatingSystem: os.type(),
    architecture: os.arch(),
    hostname: os.hostname(),
    homeDirectory: os.homedir(),
    totalMemory: `${Math.round(os.totalmem() / (1024 * 1024))} MB`,
    freeMemory: `${Math.round(os.freemem() / (1024 * 1024))} MB`,
    cpuInfo: os.cpus().map((cpu) => cpu.model),
  };
}

async function resolveDomain(domain) {
  try {
    if (!domain || typeof domain !== 'string') {
      throw new Error('Invalid domain provided.');
    }
    const records = await lookup(domain, { all: true });
    if (!records || records.length === 0) {
      throw new Error(`Could not resolve domain: ${domain}`);
    }
    return records.map((record) => record.address);
  } catch (error) {
    throw new Error(`Domain lookup failed: ${error.message}`);
  }
}

module.exports = {
  getSystemInfo,
  resolveDomain,
};
