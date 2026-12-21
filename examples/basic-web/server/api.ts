import type { ServerResponse } from 'node:http';
import https from 'node:https';
import { issueSweetLinkHandshake, resolveDaemonUrl } from './handshake.js';

export async function handleHandshake(res: ServerResponse): Promise<void> {
  try {
    const payload = await issueSweetLinkHandshake();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(payload));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: message }));
  }
}

export async function handleStatus(res: ServerResponse): Promise<void> {
  const daemonUrl = resolveDaemonUrl();
  const tlsProbe = await probeDaemonTls(daemonUrl);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(
    JSON.stringify({
      daemonUrl,
      reachable: tlsProbe.reachable,
      tlsTrusted: tlsProbe.tlsTrusted,
      message: tlsProbe.message ?? null,
    })
  );
}

async function probeDaemonTls(
  targetUrl: string
): Promise<{ reachable: boolean; tlsTrusted: boolean; message?: string }> {
  return await new Promise((resolve) => {
    try {
      const request = https.request(
        targetUrl,
        {
          method: 'HEAD',
          rejectUnauthorized: true,
          timeout: 5000,
        },
        (response) => {
          response.resume();
          resolve({ reachable: true, tlsTrusted: true, message: `status ${response.statusCode ?? 0}` });
        }
      );

      request.on('error', (error: NodeJS.ErrnoException) => {
        const tlsErrors = new Set([
          'DEPTH_ZERO_SELF_SIGNED_CERT',
          'SELF_SIGNED_CERT_IN_CHAIN',
          'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
          'ERR_TLS_CERT_ALTNAME_INVALID',
        ]);
        if (error.code && tlsErrors.has(error.code)) {
          resolve({ reachable: true, tlsTrusted: false, message: error.message });
          return;
        }
        resolve({ reachable: false, tlsTrusted: false, message: error.message });
      });

      request.on('timeout', () => {
        request.destroy(new Error('Request timed out'));
      });

      request.end();
    } catch (error) {
      resolve({
        reachable: false,
        tlsTrusted: false,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });
}
