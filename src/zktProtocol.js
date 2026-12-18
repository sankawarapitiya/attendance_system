const net = require('net');
const os = require('os');
const ZKLib = require('node-zklib');
const { COMMANDS, REQUEST_DATA, MAX_CHUNK } = require('node-zklib/constants');
const { createTCPHeader, decodeTCPHeader, checkNotEventTCP } = require('node-zklib/utils');
const { getVerifyModeName, getPunchStateName, getTerminalByIp } = require('./db');

/**
 * Generates the 4-byte ZKTeco CMD_AUTH payload from a numeric Comm Key and active sessionId.
 * Standard ZKTeco protocol algorithm: reverse 32 bits of key, add sessionId, XOR with 'ZKSO',
 * swap 16-bit halves, and obfuscate with ticks byte.
 */
function makeCommKey(key, sessionId, ticks = 50) {
  const numKey = parseInt(key, 10) || 0;
  const numSession = parseInt(sessionId, 10) || 0;
  let k = 0;
  for (let i = 0; i < 32; i++) {
    if (numKey & (1 << i)) {
      k = ((k << 1) | 1) >>> 0;
    } else {
      k = (k << 1) >>> 0;
    }
  }
  k = (k + numSession) >>> 0;
  const buf = Buffer.alloc(4);
  buf.writeUInt32LE(k, 0);
  buf[0] ^= 0x5a; // 'Z'
  buf[1] ^= 0x4b; // 'K'
  buf[2] ^= 0x53; // 'S'
  buf[3] ^= 0x4f; // 'O'
  const h0 = buf.readUInt16LE(0);
  const h1 = buf.readUInt16LE(2);
  buf.writeUInt16LE(h1, 0);
  buf.writeUInt16LE(h0, 2);
  const b = ticks & 0xff;
  buf[0] ^= b;
  buf[1] ^= b;
  buf[2] = b;
  buf[3] ^= b;
  return buf;
}

function formatZkError(err) {
  if (!err) return 'Unknown ZKTeco error';
  if (typeof err === 'string') return err;
  if (err.message) return err.message;
  if (err.err && err.err.message) return err.err.message;
  if (err.err && typeof err.err === 'string') return err.err;
  if (err.command) return `ZKTeco command failed (${err.command})`;
  try {
    const s = JSON.stringify(err);
    return s && s !== '{}' ? s : 'ZKTeco protocol error';
  } catch (_) {
    return String(err);
  }
}

// Per-IP TCP serialization lock so two requests never collide on a single-session ZKTeco device
const _deviceLocks = new Map();
const _activeDeviceIps = new Set();
const _lastReleaseTimes = new Map();
const DEVICE_COOLDOWN_MS = 180;

function isDeviceBusy(ip) {
  return _activeDeviceIps.has(String(ip || '').trim());
}

async function withDeviceLock(ip, fn) {
  const key = String(ip || '').trim();
  const prev = _deviceLocks.get(key) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => { release = resolve; });
  const tail = prev.then(() => current);
  _deviceLocks.set(key, tail);

  await prev;
  _activeDeviceIps.add(key);

  // Respect brief TCP settle gap after previous disconnect so ZKTeco firmware finishes closing session
  const lastDone = _lastReleaseTimes.get(key) || 0;
  const waitMs = DEVICE_COOLDOWN_MS - (Date.now() - lastDone);
  if (waitMs > 0) {
    await new Promise((r) => setTimeout(r, waitMs));
  }

  try {
    return await fn();
  } finally {
    _lastReleaseTimes.set(key, Date.now());
    _activeDeviceIps.delete(key);
    release();
    if (_deviceLocks.get(key) === tail) {
      _deviceLocks.delete(key);
    }
  }
}

async function safeDisconnect(zk) {
  if (!zk) return;
  try {
    await Promise.race([
      zk.disconnect(),
      new Promise((r) => setTimeout(r, 1000))
    ]);
  } catch (e) {}
  try {
    if (zk.zklibTcp && zk.zklibTcp.socket && !zk.zklibTcp.socket.destroyed) {
      zk.zklibTcp.socket.destroy();
    }
  } catch (e) {}
}

/**
 * Returns all active, non-internal IPv4 addresses assigned to this machine.
 */
function getActiveLocalIpv4s() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const netInfo of interfaces[name]) {
      if (netInfo.family === 'IPv4' && !netInfo.internal) {
        ips.push(netInfo.address);
      }
    }
  }
  return ips;
}

/**
 * Decodes the 32-bit encoded timestamp used by ZKTeco SpeedFace-V5L firmware.
 * Format:
 * second = time % 60;
 * minute = ((time - second) / 60) % 60;
 * hour = ((time - second) / 3600) % 24;
 * day = (((time - second) / 86400) % 31) + 1;
 * month = ((((time - second) / 86400) - (day - 1)) / 31) % 12 + 1;
 * year = 2000 + floor(...);
 */
function decodeZKTime(time) {
  if (!time || time <= 0) return null;
  
  const second = time % 60;
  time = Math.floor((time - second) / 60);
  const minute = time % 60;
  time = Math.floor((time - minute) / 60);
  const hour = time % 24;
  time = Math.floor((time - hour) / 24);
  const day = (time % 31) + 1;
  time = Math.floor((time - (day - 1)) / 31);
  const month = (time % 12) + 1;
  time = Math.floor((time - (month - 1)) / 12);
  const year = time + 2000;

  // Validate real calendar date (reject impossible dates like June 31 or Feb 30)
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const maxDayInMonth = new Date(year, month, 0).getDate();
  if (day > maxDayInMonth) return null;

  // Format as YYYY-MM-DD HH:mm:ss
  const yyyy = String(year);
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const min = String(minute).padStart(2, '0');
  const ss = String(second).padStart(2, '0');

  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

/**
 * Auto-detects the attendance log record byte stride (40-byte standard ZKTeco vs 49-byte SpeedFace-V5L).
 */
function detectAttendanceRecordSize(buf, expectedLogCount = 0) {
  const candidates = [40, 49];

  // 1. Exact match against device-reported log count
  if (expectedLogCount > 0) {
    for (const stride of candidates) {
      if (buf.length === expectedLogCount * stride) {
        return stride;
      }
    }
  }

  // 2. Score each candidate stride on sample records from start and end of buffer
  const maxYear = new Date().getFullYear() + 1;
  let bestStride = 49;
  let bestScore = -1;

  for (const stride of candidates) {
    const total = Math.floor(buf.length / stride);
    if (total === 0) continue;

    let score = (buf.length % stride === 0) ? 10 : 0;
    const sampleIndices = [];
    const headCount = Math.min(25, total);
    for (let i = 0; i < headCount; i++) sampleIndices.push(i);
    for (let i = Math.max(headCount, total - 25); i < total; i++) sampleIndices.push(i);

    let validCount = 0;
    let sequentialSnBonus = 0;
    let prevSn = null;

    for (const idx of sampleIndices) {
      const slice = buf.subarray(idx * stride, (idx + 1) * stride);
      const userSn = slice.readUInt16LE(0);
      const userId = slice.subarray(2, 26).toString('ascii').replace(/\0/g, '').trim();
      const verifyMode = slice.readUInt8(26);
      const timeUint = slice.readUInt32LE(27);
      const punchState = slice.readUInt8(31);
      const punchTime = decodeZKTime(timeUint);

      if (
        userId &&
        /^[a-zA-Z0-9_-]+$/.test(userId) &&
        punchTime &&
        verifyMode <= 25 &&
        punchState <= 10
      ) {
        const yr = parseInt(punchTime.slice(0, 4), 10);
        if (yr >= 2005 && yr <= maxYear) {
          validCount++;
          if (prevSn !== null && ((prevSn + 1) & 0xffff) === userSn) {
            sequentialSnBonus++;
          }
          prevSn = userSn;
          continue;
        }
      }
      prevSn = null;
    }

    score += (validCount / sampleIndices.length) * 100 + sequentialSnBonus * 2;
    if (score > bestScore) {
      bestScore = score;
      bestStride = stride;
    }
  }

  return bestStride;
}

/**
 * Encodes a JavaScript Date into ZKTeco 32-bit integer timestamp.
 */
function encodeZKTime(date = new Date()) {
  const year = date.getFullYear() - 2000;
  const month = date.getMonth(); // 0-11
  const day = date.getDate() - 1; // 0-30
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return (
    ((year * 12 + month) * 31 + day) * (24 * 60 * 60) +
    (hour * 60 + minute) * 60 +
    second
  );
}

class SpeedFaceClient {
  constructor(ip = '192.168.10.15', port = 4370, timeout = 7000, localAddress = null, commKey = null) {
    this.ip = ip;
    this.port = parseInt(port, 10) || 4370;
    this.timeout = timeout;
    this.localAddress = localAddress;
    this.commKey = (commKey !== undefined && commKey !== null && String(commKey).trim() !== '')
      ? String(commKey).trim()
      : null;
  }

  createInstance() {
    const zk = new ZKLib(this.ip, this.port, this.timeout, 4000);
    const activeIps = getActiveLocalIpv4s();
    const validBindAddr = (this.localAddress && activeIps.includes(this.localAddress)) ? this.localAddress : null;

    if (this.localAddress && !validBindAddr) {
      console.warn(`[SpeedFaceClient] Configured interface IP ${this.localAddress} is not active on this host (${activeIps.join(', ')}). Connecting via default routing.`);
    }

    zk.zklibTcp.createSocket = function(cbError, cbClose) {
      return new Promise((resolve, reject) => {
        let socket = new net.Socket();
        this.socket = socket;
        let hasResolved = false;

        const connectWith = (bindAddr) => {
          socket.removeAllListeners('error');
          socket.removeAllListeners('connect');
          socket.removeAllListeners('close');

          socket.once('error', (err) => {
            if (bindAddr && (err.code === 'EADDRNOTAVAIL' || err.code === 'EINVAL')) {
              console.warn(`[SpeedFaceClient] Socket bind to ${bindAddr} failed (${err.code}). Retrying without localAddress...`);
              try { socket.destroy(); } catch (e) {}
              socket = new net.Socket();
              this.socket = socket;
              connectWith(null);
              return;
            }
            if (!hasResolved) reject(err);
            cbError && cbError(err);
          });

          socket.once('connect', () => {
            hasResolved = true;
            resolve(socket);
          });

          socket.once('close', (err) => {
            this.socket = null;
            cbClose && cbClose('tcp');
          });

          socket.removeAllListeners('timeout');
          if (this.timeout) {
            socket.setTimeout(this.timeout);
            socket.once('timeout', () => {
              const err = new Error(`Connection to ${this.ip}:${this.port} timed out after ${this.timeout}ms`);
              err.code = 'ETIMEDOUT';
              try { socket.destroy(); } catch (e) {}
              if (!hasResolved) reject(err);
            });
          }

          const connectOpts = { port: this.port, host: this.ip };
          if (bindAddr) connectOpts.localAddress = bindAddr;
          socket.connect(connectOpts);
        };

        connectWith(validBindAddr);
      });
    };

    // Support ZKTeco Comm Key authentication (CMD_ACK_UNAUTH -> CMD_AUTH) automatically
    const self = this;
    zk.zklibTcp.connect = async function() {
      const reply = await this.executeCmd(COMMANDS.CMD_CONNECT, '');
      if (!reply || reply.length < 2) {
        throw new Error('NO_REPLY_ON_CMD_CONNECT');
      }
      const cmdId = reply.readUInt16LE(0);
      if (cmdId === COMMANDS.CMD_ACK_OK) {
        return true;
      }
      if (cmdId === COMMANDS.CMD_ACK_UNAUTH) {
        let resolvedKey = self.commKey;
        if (resolvedKey === null) {
          try {
            const term = await getTerminalByIp(self.ip);
            if (term && term.comm_key !== null && term.comm_key !== undefined && String(term.comm_key).trim() !== '') {
              resolvedKey = String(term.comm_key).trim();
            }
          } catch (e) {}
        }
        const authBuf = makeCommKey(resolvedKey || 0, this.sessionId);
        const authReply = await this.executeCmd(COMMANDS.CMD_AUTH, authBuf);
        const authCmd = (authReply && authReply.length >= 2) ? authReply.readUInt16LE(0) : null;
        if (authCmd !== COMMANDS.CMD_ACK_OK) {
          const authErr = new Error(`Terminal authentication failed (CMD_ACK_UNAUTH -> ${authCmd || 'NO_REPLY'}). Check Comm Key for ${self.ip}:${self.port}`);
          authErr.code = 'ZK_UNAUTH';
          throw authErr;
        }
        return true;
      }
      throw new Error(`Unexpected CMD_CONNECT reply: ${cmdId}`);
    };

    this.activeZk = zk;
    return zk;
  }

  /**
   * Immediately aborts and destroys any active socket connection.
   */
  abort() {
    if (this.activeZk) {
      try {
        if (this.activeZk.zklibTcp && this.activeZk.zklibTcp.socket) {
          this.activeZk.zklibTcp.socket.destroy();
        }
        this.activeZk.disconnect().catch(() => {});
      } catch (e) {}
      this.activeZk = null;
    }
  }

  /**
   * Reads hardware identity (model name, serial number, firmware, platform, vendor, MAC)
   * directly from an already-connected ZKTeco TCP socket.
   */
  async readDeviceIdentity(zk) {
    const parseOptVal = (buf, expectedKey = null) => {
      if (!buf || buf.length <= 8) return null;
      const raw = buf.subarray(8).toString('ascii').replace(/\0/g, '').trim();
      if (!raw) return null;
      const eqIdx = raw.indexOf('=');
      if (eqIdx !== -1) {
        const val = raw.slice(eqIdx + 1).trim();
        return val || null;
      }
      if (expectedKey && raw.toLowerCase() === expectedKey.toLowerCase()) return null;
      return raw;
    };

    const queryOption = async (key) => {
      try {
        const res = await zk.zklibTcp.executeCmd(COMMANDS.CMD_OPTIONS_RRQ, key + '\0');
        return parseOptVal(res, key);
      } catch (e) {
        return null;
      }
    };

    const deviceName = await queryOption('~DeviceName');
    const serialNumber = await queryOption('~SerialNumber');
    const platform = await queryOption('~Platform');
    const vendor = await queryOption('~OEMVendor');
    const macAddress = await queryOption('MAC');

    let firmware = null;
    try {
      const verRes = await zk.zklibTcp.executeCmd(COMMANDS.CMD_GET_VERSION, '');
      firmware = parseOptVal(verRes);
    } catch (e) {}

    // Pick best human-readable model identifier
    let model = deviceName || null;
    if (!model && platform) {
      model = platform;
    }

    return {
      model,
      deviceName: deviceName || null,
      serialNumber: serialNumber || null,
      firmware: firmware || null,
      platform: platform || null,
      vendor: vendor || null,
      macAddress: macAddress || null
    };
  }

  /**
   * Tests TCP connection and retrieves device information & auto-identified hardware model.
   * Serialized per device IP with 1 automatic retry on transient TCP errors.
   */
  async testConnection(options = {}) {
    const skipIdentity = Boolean(options && options.skipIdentity);
    const maxAttempts = (options && options.retries !== undefined) ? Math.max(1, 1 + Number(options.retries)) : 2;

    return withDeviceLock(this.ip, async () => {
      let lastErr = null;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const zk = this.createInstance();
        try {
          await zk.createSocket();
          let info = {};
          try {
            info = await zk.getInfo();
          } catch (err) {
            console.warn('Could not get full info:', formatZkError(err));
          }

          // Query device time
          let deviceTime = null;
          try {
            const timeRes = await zk.zklibTcp.executeCmd(COMMANDS.CMD_GET_TIME, '');
            if (timeRes && timeRes.length >= 12) {
              const rawTime = timeRes.readUInt32LE(8);
              deviceTime = decodeZKTime(rawTime);
            }
          } catch (tErr) {
            console.warn('Could not get device time:', tErr.message);
          }

          // Auto-identify hardware model, serial number, firmware, platform, vendor & MAC
          let identity = {};
          if (!skipIdentity) {
            try {
              identity = await this.readDeviceIdentity(zk);
            } catch (idErr) {
              console.warn('Could not auto-identify device model:', idErr.message);
            }
          }

          await safeDisconnect(zk);
          return {
            success: true,
            ip: this.ip,
            port: this.port,
            deviceTime,
            model: identity.model || null,
            deviceName: identity.deviceName || null,
            serialNumber: identity.serialNumber || null,
            firmware: identity.firmware || null,
            platform: identity.platform || null,
            vendor: identity.vendor || null,
            macAddress: identity.macAddress || null,
            userCounts: info.userCounts || 0,
            logCounts: info.logCounts || 0,
            logCapacity: info.logCapacity || 200000
          };
        } catch (err) {
          lastErr = err;
          await safeDisconnect(zk);
          if (attempt < maxAttempts) {
            await new Promise((r) => setTimeout(r, 350));
          }
        }
      }

      return {
        success: false,
        ip: this.ip,
        port: this.port,
        error: formatZkError(lastErr) || 'Connection failed'
      };
    });
  }

  /**
   * Pulls all users enrolled on the SpeedFace device.
   */
  async getUsers() {
    return withDeviceLock(this.ip, async () => {
      const zk = this.createInstance();
      try {
        await zk.createSocket();
        const usersRes = await zk.getUsers();
        await safeDisconnect(zk);

        const users = (usersRes && usersRes.data) || [];
        return users.map((u) => ({
          uid: u.uid,
          userId: String(u.userId || u.uid).trim(),
          name: (u.name || '').trim(),
          role: u.role,
          cardNo: u.cardno || 0,
          password: u.password || ''
        }));
      } catch (err) {
        await safeDisconnect(zk);
        throw err;
      }
    });
  }

  /**
   * Pulls and decodes attendance logs using the SpeedFace 49-byte packet format.
   */

  /**
   * Robust sequential TCP chunk reader for ZKTeco terminals with large logs (>10,000 records).
   * Downloads each 64KB chunk sequentially with per-chunk timeout and flow control to prevent buffer overflows.
   */
  readBufferSequential(tcp, reqData, onProgress = null) {
    return new Promise(async (resolve, reject) => {
      tcp.replyId++;
      const buf = createTCPHeader(COMMANDS.CMD_DATA_WRRQ, tcp.sessionId, tcp.replyId, reqData);
      let reply = null;
      try {
        reply = await tcp.requestData(buf);
      } catch (err) {
        return reject(err);
      }

      const header = decodeTCPHeader(reply.subarray(0, 16));
      if (header.commandId === COMMANDS.CMD_DATA) {
        return resolve({ data: reply.subarray(16), mode: 8 });
      }

      if (header.commandId !== COMMANDS.CMD_ACK_OK && header.commandId !== COMMANDS.CMD_PREPARE_DATA) {
        return reject(new Error('Unexpected command response: ' + header.commandId));
      }

      const recvData = reply.subarray(16);
      const size = recvData.readUIntLE(1, 4);

      const remain = size % MAX_CHUNK;
      const numberChunks = Math.floor(size / MAX_CHUNK);
      const totalChunks = numberChunks + (remain > 0 ? 1 : 0);
      let replyData = Buffer.alloc(0);
      let totalBuffer = Buffer.alloc(0);
      let realTotalBuffer = Buffer.alloc(0);
      let currentChunk = 0;
      let timer = null;

      const resetTimer = () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          cleanup();
          reject(new Error('Timeout waiting for chunk ' + (currentChunk + 1) + '/' + totalChunks));
        }, 15000);
      };

      const cleanup = () => {
        if (timer) clearTimeout(timer);
        if (tcp.socket) tcp.socket.removeListener('data', handleOnData);
      };

      const sendNextChunk = () => {
        const isLast = (currentChunk === totalChunks - 1);
        const chunkSize = (isLast && remain > 0) ? remain : MAX_CHUNK;
        const offset = currentChunk * MAX_CHUNK;
        resetTimer();
        tcp.sendChunkRequest(offset, chunkSize);
      };

      const handleOnData = (chunk) => {
        if (checkNotEventTCP(chunk)) return;
        resetTimer();
        totalBuffer = Buffer.concat([totalBuffer, chunk]);

        while (totalBuffer.length >= 8) {
          const packetLength = totalBuffer.readUIntLE(4, 2);
          if (totalBuffer.length < 8 + packetLength) break;
          realTotalBuffer = Buffer.concat([realTotalBuffer, totalBuffer.subarray(16, 8 + packetLength)]);
          totalBuffer = totalBuffer.subarray(8 + packetLength);

          const isLast = (currentChunk === totalChunks - 1);
          const expectedChunkSize = (isLast && remain > 0) ? remain : MAX_CHUNK;

          if (realTotalBuffer.length >= expectedChunkSize + 8) {
            replyData = Buffer.concat([replyData, realTotalBuffer.subarray(8, 8 + expectedChunkSize)]);
            realTotalBuffer = realTotalBuffer.subarray(8 + expectedChunkSize);
            currentChunk++;
            if (typeof onProgress === 'function') onProgress(replyData.length, size);

            if (currentChunk >= totalChunks) {
              cleanup();
              return resolve({ data: replyData });
            } else {
              sendNextChunk();
            }
          }
        }
      };

      tcp.socket.on('data', handleOnData);
      sendNextChunk();
    });
  }

  async getAttendances(onProgress = null) {
    return withDeviceLock(this.ip, async () => {
      const zk = this.createInstance();
      try {
        await zk.createSocket();

        // Fetch logCounts first to enable exact 40-byte vs 49-byte record stride detection
        let expectedLogCount = 0;
        try {
          const info = await zk.getInfo();
          expectedLogCount = info?.logCounts || 0;
        } catch (e) {}

        // Read raw attendance buffer
        const res = await this.readBufferSequential(zk.zklibTcp, REQUEST_DATA.GET_ATTENDANCE_LOGS, onProgress);
        try { await zk.zklibTcp.freeData(); } catch (e) {}
        await safeDisconnect(zk);

        if (!res || !res.data || res.data.length < 4) {
          return [];
        }

        // First 4 bytes indicate total data payload size
        const buf = res.data.subarray(4);
        const RECORD_SIZE = detectAttendanceRecordSize(buf, expectedLogCount);
        const totalRecords = Math.floor(buf.length / RECORD_SIZE);
        const maxValidYear = new Date().getFullYear() + 1;

        console.log(`[ZKT] Device ${this.ip}: payload=${buf.length}B, expectedLogs=${expectedLogCount}, detected recordSize=${RECORD_SIZE}B (${totalRecords} records)`);

        const records = [];
        for (let i = 0; i < totalRecords; i++) {
          const slice = buf.subarray(i * RECORD_SIZE, (i + 1) * RECORD_SIZE);
          const userSn = slice.readUInt16LE(0);
          const userId = slice.subarray(2, 26).toString('ascii').replace(/\0/g, '').trim();
          const verifyMode = slice.readUInt8(26);
          const timeUint = slice.readUInt32LE(27);
          const punchState = slice.readUInt8(31);
          const workCode = slice.readUInt8(32);

          // Skip blank or invalid entries
          if (!userId || timeUint === 0) continue;

          const punchTime = decodeZKTime(timeUint);
          if (!punchTime) continue;

          // Ensure valid calendar year (2000 .. currentYear + 1) and clean alphanumeric userId
          const year = parseInt(punchTime.slice(0, 4), 10);
          if (isNaN(year) || year < 2000 || year > maxValidYear) continue;
          if (!/^[a-zA-Z0-9_-]+$/.test(userId)) continue;

          records.push({
            user_sn: userSn,
            user_id: userId,
            punch_time: punchTime,
            verify_mode: verifyMode,
            verify_name: getVerifyModeName(verifyMode),
            punch_state: punchState,
            punch_state_name: getPunchStateName(punchState),
            work_code: workCode,
            device_ip: this.ip,
            source: 'DIRECT_SYNC'
          });
        }

        return records;
      } catch (err) {
        await safeDisconnect(zk);
        throw err;
      }
    });
  }

  /**
   * Retrieves the current clock time from the SpeedFace terminal.
   */
  async getTime() {
    return withDeviceLock(this.ip, async () => {
      const zk = this.createInstance();
      try {
        await zk.createSocket();
        const timeRes = await zk.zklibTcp.executeCmd(COMMANDS.CMD_GET_TIME, '');
        let deviceTime = null;
        let rawTime = null;
        if (timeRes && timeRes.length >= 12) {
          rawTime = timeRes.readUInt32LE(8);
          deviceTime = decodeZKTime(rawTime);
        }
        await safeDisconnect(zk);
        return { success: true, deviceTime, rawTime };
      } catch (err) {
        await safeDisconnect(zk);
        throw err;
      }
    });
  }

  /**
   * Synchronizes the SpeedFace terminal's clock with the specified date/time or current computer time.
   * @param {Date|string|number} [targetDate] - Custom Date, ISO string, or timestamp. If omitted/null, uses current time.
   */
  async syncTime(targetDate = null) {
    return withDeviceLock(this.ip, async () => {
      const zk = this.createInstance();
      try {
        await zk.createSocket();
        let dateToSet;
        if (!targetDate) {
          dateToSet = new Date();
        } else if (targetDate instanceof Date) {
          dateToSet = targetDate;
        } else {
          dateToSet = new Date(targetDate);
        }

        if (isNaN(dateToSet.getTime())) {
          throw new Error('Invalid date/time provided for synchronization.');
        }

        const encoded = encodeZKTime(dateToSet);
        const timeBuf = Buffer.alloc(4);
        timeBuf.writeUInt32LE(encoded, 0);

        await zk.zklibTcp.executeCmd(COMMANDS.CMD_SET_TIME, timeBuf);

        // Verify and read back confirmed device time
        let confirmedTime = null;
        try {
          const timeRes = await zk.zklibTcp.executeCmd(COMMANDS.CMD_GET_TIME, '');
          if (timeRes && timeRes.length >= 12) {
            const rawTime = timeRes.readUInt32LE(8);
            confirmedTime = decodeZKTime(rawTime);
          }
        } catch (e) {
          console.warn('Could not read back confirmed time:', e.message);
        }

        await safeDisconnect(zk);
        return { 
          success: true, 
          syncedTime: confirmedTime || dateToSet.toISOString(),
          formattedTime: confirmedTime || dateToSet.toLocaleString('sv-SE').replace('T', ' ')
        };
      } catch (err) {
        await safeDisconnect(zk);
        throw err;
      }
    });
  }

  /**
   * Sets or updates a single user on the SpeedFace terminal.
   */
  async setUser({ userId, name = '', role = 0, cardNo = 0, password = '', uid = null }) {
    const zk = this.createInstance();
    try {
      let userUid = uid;
      let userCard = cardNo;
      let userPwd = password;

      if (!userUid) {
        try {
          const { dbGet } = require('./db');
          const rec = await dbGet('SELECT user_sn FROM attendance_records WHERE user_id = ? AND user_sn IS NOT NULL AND user_sn > 0 LIMIT 1', [userId]);
          if (rec && rec.user_sn) {
            userUid = rec.user_sn;
          }
        } catch (e) {}
      }

      if (!userUid && !isNaN(parseInt(userId, 10)) && parseInt(userId, 10) > 0) {
        userUid = parseInt(userId, 10);
      }

      await zk.createSocket();

      if (!userUid) {
        try {
          const allUsers = await zk.getUsers();
          const existing = (allUsers && allUsers.data) ? allUsers.data.find(u => String(u.userId) === String(userId)) : null;
          if (existing) {
            userUid = existing.uid;
            if (!userPwd && existing.password) userPwd = existing.password;
            if (!userCard && existing.cardno) userCard = existing.cardno;
          } else if (allUsers && allUsers.data) {
            const maxUid = allUsers.data.reduce((max, u) => Math.max(max, u.uid || 0), 0);
            userUid = maxUid + 1;
          }
        } catch (e) {
          userUid = parseInt(userId, 10) || 1;
        }
      }

      // Ensure TCP socket is alive before writing command
      if (!zk.zklibTcp || !zk.zklibTcp.socket || zk.zklibTcp.socket.destroyed) {
        try {
          await zk.createSocket();
        } catch (sockErr) {
          throw new Error('SpeedFace terminal TCP connection is busy or disconnected');
        }
      }
      if (!zk.zklibTcp || !zk.zklibTcp.socket || zk.zklibTcp.socket.destroyed) {
        throw new Error('SpeedFace terminal TCP connection is unavailable');
      }

      // 72-byte SpeedFace user packet
      const buf = Buffer.alloc(72, 0);
      buf.writeUInt16LE(userUid, 0);

      // Role: 14 = Admin, 0 = Normal User
      const roleCode = (role === 14 || String(role).toLowerCase() === 'admin') ? 14 : 0;
      buf.writeUInt8(roleCode, 2);

      if (userPwd) buf.write(String(userPwd).slice(0, 8), 3, 'ascii');
      if (name) buf.write(String(name).slice(0, 24), 11, 'ascii');
      if (userCard) buf.writeUInt32LE(parseInt(userCard, 10) || 0, 35);
      if (userId) buf.write(String(userId).slice(0, 24), 48, 'ascii');

      await zk.zklibTcp.executeCmd(COMMANDS.CMD_USER_WRQ, buf);
      await zk.zklibTcp.executeCmd(COMMANDS.CMD_REFRESHDATA, '');
      await zk.disconnect();

      return { success: true, userId, name, uid: userUid };
    } catch (err) {
      try { await zk.disconnect(); } catch (e) {}
      throw err;
    }
  }

  /**
   * Deletes a user and their enrolled biometrics from the SpeedFace terminal.
   */
  async deleteUser(userId) {
    const zk = this.createInstance();
    try {
      await zk.createSocket();
      let userUid = null;

      try {
        const allUsers = await zk.getUsers();
        const existing = (allUsers && allUsers.data) ? allUsers.data.find(u => String(u.userId) === String(userId) || String(u.uid) === String(userId)) : null;
        if (existing) {
          userUid = existing.uid;
        }
      } catch (e) {
        console.warn(`[ZK] Could not fetch user list for delete: ${e.message}`);
      }

      if (userUid === null || isNaN(userUid)) {
        const parsed = parseInt(userId, 10);
        userUid = (!isNaN(parsed) && parsed >= 0 && parsed <= 65535) ? parsed : 0;
      }
      const safeUid = (userUid & 0xFFFF);

      // Ensure TCP socket is alive before writing command
      if (!zk.zklibTcp || !zk.zklibTcp.socket || zk.zklibTcp.socket.destroyed) {
        try {
          await zk.createSocket();
        } catch (sockErr) {
          throw new Error('SpeedFace terminal TCP connection is busy or disconnected');
        }
      }
      if (!zk.zklibTcp || !zk.zklibTcp.socket || zk.zklibTcp.socket.destroyed) {
        throw new Error('SpeedFace terminal TCP connection is unavailable');
      }

      // 1. Delete user from terminal (CMD_DELETE_USER: 18)
      try {
        const buf = Buffer.alloc(2);
        buf.writeUInt16LE(safeUid, 0);
        await zk.zklibTcp.executeCmd(COMMANDS.CMD_DELETE_USER, buf);
      } catch (cmdErr) {
        // Fallback: try 72-byte buffer with userId
        const buf72 = Buffer.alloc(72, 0);
        buf72.writeUInt16LE(safeUid, 0);
        buf72.write(String(userId).slice(0, 24), 48, 'ascii');
        await zk.zklibTcp.executeCmd(COMMANDS.CMD_DELETE_USER, buf72);
      }

      // 2. Delete user biometric templates if any (CMD_DELETE_USERTEMP: 19)
      try {
        const tempBuf = Buffer.alloc(3);
        tempBuf.writeUInt16LE(safeUid, 0);
        tempBuf.writeUInt8(0xFF, 2); // all fingers / face templates
        await zk.zklibTcp.executeCmd(COMMANDS.CMD_DELETE_USERTEMP, tempBuf);
      } catch (tErr) {}

      await zk.zklibTcp.executeCmd(COMMANDS.CMD_REFRESHDATA, '');
      await zk.disconnect();

      return { success: true, userId, uid: safeUid };
    } catch (err) {
      try { await zk.disconnect(); } catch (e) {}
      throw err;
    }
  }

  /**
   * Uploads user photo / face template over TCP port 4370.
   */
  async uploadUserPhoto(userId, photoBuffer) {
    const zk = this.createInstance();
    try {
      await zk.createSocket();
      const fileName = `${userId}.jpg\0`;
      const fnBuf = Buffer.from(fileName, 'ascii');

      // CMD_PREPARE_DATA (1500)
      const prepBuf = Buffer.alloc(4);
      prepBuf.writeUInt32LE(photoBuffer.length, 0);
      try {
        await zk.zklibTcp.executeCmd(COMMANDS.CMD_PREPARE_DATA, prepBuf);
      } catch (e) {}

      // CMD_DATA_WRRQ (1503)
      const dataPayload = Buffer.concat([fnBuf, photoBuffer]);
      try {
        await zk.zklibTcp.executeCmd(COMMANDS.CMD_DATA_WRRQ, dataPayload);
        await zk.zklibTcp.executeCmd(COMMANDS.CMD_REFRESHDATA, '');
      } catch (e) {}

      await zk.disconnect();
      return { success: true };
    } catch (err) {
      try { await zk.disconnect(); } catch (e) {}
      return { success: false, error: err.message };
    }
  }

  /**
   * Pushes a batch of users to the SpeedFace terminal.
   */
  async setUsersBatch(users = []) {
    if (!users || users.length === 0) return { success: true, count: 0 };
    const zk = this.createInstance();
    try {
      await zk.createSocket();
      const allUsers = await zk.getUsers();
      const existingMap = {};
      allUsers.data.forEach(u => { existingMap[String(u.userId)] = u; });

      let maxUid = allUsers.data.reduce((max, u) => Math.max(max, u.uid || 0), 0);
      let updatedCount = 0;

      for (const u of users) {
        const userId = String(u.user_id || u.userId).trim();
        if (!userId) continue;

        const existing = existingMap[userId];
        const userUid = existing ? existing.uid : (++maxUid);
        const name = (u.name || '').trim();
        const roleCode = (u.role === 14 || String(u.role).toLowerCase() === 'admin') ? 14 : 0;
        const cardNo = u.card_no || (existing ? existing.cardno : 0);
        const password = u.password || (existing ? existing.password : '');

        const buf = Buffer.alloc(72, 0);
        buf.writeUInt16LE(userUid, 0);
        buf.writeUInt8(roleCode, 2);
        if (password) buf.write(String(password).slice(0, 8), 3, 'ascii');
        if (name) buf.write(String(name).slice(0, 24), 11, 'ascii');
        if (cardNo) buf.writeUInt32LE(parseInt(cardNo, 10) || 0, 35);
        buf.write(String(userId).slice(0, 24), 48, 'ascii');

        await zk.zklibTcp.executeCmd(COMMANDS.CMD_USER_WRQ, buf);
        updatedCount++;
      }

      await zk.zklibTcp.executeCmd(COMMANDS.CMD_REFRESHDATA, '');
      await zk.disconnect();
      return { success: true, count: updatedCount };
    } catch (err) {
      try { await zk.disconnect(); } catch (e) {}
      throw err;
    }
  }

  /**
   * Clears attendance log records stored on the physical SpeedFace terminal.
   */
  async clearAttendanceLogs() {
    return withDeviceLock(this.ip, async () => {
      const zk = this.createInstance();
      try {
        await zk.createSocket();
        await zk.clearAttendanceLog();
        await zk.zklibTcp.executeCmd(COMMANDS.CMD_REFRESHDATA, '');
        await safeDisconnect(zk);
        return { success: true, message: 'Terminal attendance logs cleared successfully' };
      } catch (err) {
        await safeDisconnect(zk);
        throw err;
      }
    });
  }
}

module.exports = {
  SpeedFaceClient,
  decodeZKTime,
  encodeZKTime,
  isDeviceBusy,
  withDeviceLock
};
