// Check one manually delimited, cold-start Chrome HAR. Never log URLs, headers or bodies.
import { readFileSync } from 'node:fs';

const limit = 15_000_000;

function measure(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('没有网络记录');
  let bytes = 0;
  let requests = 0;
  let documentSeen = false;
  const pages = new Set();
  for (const entry of entries) {
    const { request, response, pageref } = entry ?? {};
    const url = request?.url;
    if (typeof url !== 'string') throw new Error('请求缺少 URL');
    if (/^(data|blob):/i.test(url)) continue;
    if (!/^https?:\/\//i.test(url)) throw new Error('包含不能核算的请求类型');
    if (pageref) pages.add(pageref);
    if (pages.size > 1) throw new Error('请为每个入口单独录制');
    if (entry._fromCache || response?._fromCache || response?._fetchedViaServiceWorker ||
        response?._fromServiceWorker || response?.status === 304) {
      throw new Error('检测到缓存或 Service Worker，请冷启动复测');
    }
    const size = response?._transferSize;
    const status = response?.status;
    if (!Number.isInteger(status) || status < 200 || status >= 400 || response?._error ||
        !Number.isSafeInteger(size) || size <= 0 || !Number.isSafeInteger(bytes + size)) {
      throw new Error('存在请求失败或缺少有效的实际传输字节数');
    }
    if (status < 300 && (entry._resourceType === 'document' ||
        /^text\/html\b/i.test(response.content?.mimeType ?? ''))) documentSeen = true;
    bytes += size;
    requests++;
  }
  if (!documentSeen) throw new Error('没有成功加载的入口文档');
  return { requests, bytes };
}

try {
  if (process.argv.length !== 3) throw new Error('用法：node scripts/check-first-screen.mjs <首屏.har>');
  let entries;
  try {
    entries = JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')).log.entries;
  } catch {
    throw new Error('无法读取有效的 HAR');
  }
  const { requests, bytes } = measure(entries);
  const overBudget = bytes > limit;
  console.log(JSON.stringify({ sample: overBudget ? 'over_budget' : 'within_budget', requests, bytes, limit }));
  process.exitCode = overBudget ? 1 : 0;
} catch (error) {
  console.error('unverified:', error.message);
  process.exitCode = 2;
}
