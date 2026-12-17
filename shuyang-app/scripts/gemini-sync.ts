/* 本地直连 Gemini API 生成独立数据/页面并自动校验归位
   用法：
     npm.cmd run gemini:gen -- town-profiles
     npm.cmd run gemini:gen -- checkin-nodes
     npm.cmd run gemini:gen -- download-page
     npm.cmd run gemini:gen -- wechat-replies
   可选参数：--model <model-id>（或环境变量 GEMINI_MODEL，默认 gemini-2.5-flash）  --dry-run */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { config as loadEnv } from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  APP_ROOT,
  INCOMING_DIR,
  loadExpectedTownships,
  importFromIncoming,
  type ExternalAssetKey,
} from './verify-external-content.ts';

type TaskName = 'town-profiles' | 'checkin-nodes' | 'download-page' | 'wechat-replies';

const TASK_TO_FILE: Record<TaskName, ExternalAssetKey> = {
  'town-profiles': 'town_profiles.json',
  'checkin-nodes': 'checkin_nodes.json',
  'download-page': 'download.html',
  'wechat-replies': 'wechat_auto_replies.json',
};

function loadApiKey(): string | undefined {
  for (const name of ['.env.local', '.env.development.local', '.env']) {
    const p = resolve(APP_ROOT, name);
    if (existsSync(p)) {
      loadEnv({ path: p, override: false });
    }
  }
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return undefined;
  return key;
}

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json|html)?\s*\r?\n([\s\S]*?)\r?\n```$/i);
  return match ? match[1].trim() : trimmed;
}

function buildPrompt(task: TaskName): string {
  const towns = loadExpectedTownships();
  const townListText = towns.map((t) => `${t.townCode} | ${t.geoId} | ${t.name}`).join('\n');
  const redlines = [
    '1. 仅输出目标文件本身（纯 JSON 或完整单文件 HTML），严禁附带解释文字。',
    '2. 明万历砖城建于万历四十四年（1616），万历二十四年（1596）为知县杜从心莅任年，严禁写万历二十四年建砖城。',
    '3. 迎薰门复建总高需并列规划公示 21.05 m 与建成表述 20.7 m。',
    '4. 沈括治水遗存“八庙村”属章集街道，不可归入沭城。',
    '5. 沭阳闸（25孔）与南偏泓闸（九孔闸）严格区分；胡家花园位于新河镇周圈村（严禁误归塘沟镇）。',
  ].join('\n');

  if (task === 'town-profiles') {
    const sample = readFileSync(resolve(APP_ROOT, 'public/data/town_profiles.json'), 'utf8');
    return `请润色并输出完整的 town_profiles.json（覆盖全部 30 个镇街）。
必须严格沿用以下 townCode | geoId | name 对照表（数量必须为 30，不可增删改名）：
${townListText}

史实与格式红线：
${redlines}

现行骨架样本（请保持相同 JSON Schema 与字段名，提升各镇街 welcomeSubtitle 地方志质感）：
${sample}`;
  }

  if (task === 'checkin-nodes') {
    const sample = readFileSync(resolve(APP_ROOT, 'public/data/checkin_nodes.json'), 'utf8');
    return `请完善并输出完整的 checkin_nodes.json（四卷打卡节点配置）。
史实与格式红线：
${redlines}
注意：不可编造不存在的 kbIds，仅沿用样本与知识库 v2.5.1 中已有的 SY-* / CITY-WALL-SHIP-CITY ID 与 ERR-* 编号。

现行骨架样本：
${sample}`;
  }

  if (task === 'download-page') {
    const sample = readFileSync(resolve(APP_ROOT, 'public/download.html'), 'utf8');
    return `请基于下方单文件 HTML 模板优化《沭阳风物长卷》download.html（60/30/10 宋式宣纸美学，零外部依赖）。
必须保留：
1. MicroMessenger / QQ User-Agent 微信防拦截引导遮罩 + 一键复制链接；
2. 解析 ?town= 参数并请求 ./data/town_profiles.json 渲染「来自【XX】的修志行卷人」横幅；
3. 可配置 const APK_URL = './shuyang-app-latest.apk'; 与 H5 入口 ./index.html。

当前模板：
${sample}`;
  }

  return `请生成个人公众号自动回复配置文件 wechat_auto_replies.json。
要求输出结构：
{
  "version": "1.0.0",
  "updatedAt": "2026-12-06",
  "subscribeReply": {
    "title": "欢迎关注《沭阳风物长卷》",
    "body": "含 H5 试玩入口、download.html 安卓完整版链接，并引导用户回复家乡镇街名。"
  },
  "keywordReplies": [
    {
      "townCode": "shucheng",
      "keywords": ["沭城", "沭城街道"],
      "replyText": "欢迎来自沭城街道的行卷人！专属入口：https://your-domain.example/shuyang/?town=shucheng"
    }
  ]
}
keywordReplies 必须完整覆盖全部 30 个镇街且每条 replyText 必须包含 ?town=<townCode>：
${townListText}

红线：
${redlines}`;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const taskArg = args.find((a) => !a.startsWith('-')) as TaskName | undefined;
  const dryRun = args.includes('--dry-run');
  const modelIdx = args.indexOf('--model');
  const model =
    (modelIdx >= 0 && args[modelIdx + 1]) ||
    process.env.GEMINI_MODEL?.trim() ||
    'gemini-2.5-flash';

  if (!taskArg || !(taskArg in TASK_TO_FILE)) {
    console.log('用法：npm.cmd run gemini:gen -- <town-profiles|checkin-nodes|download-page|wechat-replies> [--model <model-id>] [--dry-run]（也可通过 GEMINI_MODEL 指定默认模型）');
    process.exit(taskArg ? 1 : 0);
  }

  const targetFile = TASK_TO_FILE[taskArg];
  const prompt = buildPrompt(taskArg);

  if (dryRun) {
    console.log(`[gemini-sync] DRY RUN | task=${taskArg} | target=${targetFile} | model=${model}`);
    console.log(`[gemini-sync] Prompt 长度：${prompt.length} 字符`);
    console.log('[gemini-sync] Prompt 预览（前 280 字）：\n' + prompt.slice(0, 280) + '...');
    return;
  }

  const apiKey = loadApiKey();
  if (!apiKey) {
    console.error('[gemini-sync] 未检测到有效的 GEMINI_API_KEY。请按以下 3 步配置后重试：');
    console.error('  1. 在 Google AI Studio（https://aistudio.google.com/apikey）复制你的 API Key；');
    console.error('  2. 在 shuyang-app/.env.local 中写入：GEMINI_API_KEY="你的Key"（该文件已在 .gitignore 中，不会上传）；');
    console.error(`  3. 重新运行：npm.cmd run gemini:gen -- ${taskArg}`);
    process.exit(1);
  }

  console.log(`[gemini-sync] 正在调用 ${model} 生成 ${targetFile}...`);
  const ai = new GoogleGenAI({ apiKey });
  const isJson = targetFile.endsWith('.json');
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: isJson ? { responseMimeType: 'application/json' } : undefined,
  });

  const text = stripCodeFences(response.text ?? '');
  if (!text) {
    console.error('[gemini-sync] 模型返回为空，未写入任何文件。');
    process.exit(1);
  }

  mkdirSync(INCOMING_DIR, { recursive: true });
  const incomingPath = resolve(INCOMING_DIR, targetFile);
  writeFileSync(incomingPath, text + '\n', 'utf8');
  console.log(`[gemini-sync] 已暂存至 ${incomingPath}，开始自动校验并归位...`);

  const { imported, failed } = importFromIncoming([targetFile]);
  if (failed.length > 0) {
    console.error('[gemini-sync] 生成结果未通过项目红线校验（原目标文件未被覆盖）：');
    for (const err of failed[0].errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  if (imported.includes(targetFile)) {
    console.log(`[gemini-sync] 全部完成：${targetFile} 已通过校验并同步至目标目录。`);
  }
}

main().catch((err) => {
  console.error('[gemini-sync] 执行失败：', err);
  process.exit(1);
});
