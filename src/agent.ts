import { createAgentChat } from "./gemini.js";
import {
  createFolder,
  writeFile,
  readFile,
  ensureWorkspace,
} from "./tools/fileTool.js";
import { runCommand } from "./tools/terminalTool.js";
import { appendLog } from "./tools/loggerTool.js";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

export interface AgentResponse {
  thought: string;
  action:
    | "createFolder"
    | "writeFile"
    | "readFile"
    | "runCommand"
    | "appendLog"
    | "done";
  params: any;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// =========================
// CONFIG
// =========================

const WAIT_BETWEEN_ROUNDS_MS = 15000;
const RATE_LIMIT_WAIT_MS = 60000;
const TEMP_SERVER_ERROR_WAIT_MS = 30000;

const MAX_TOTAL_ERRORS = 15;
const MAX_CONSECUTIVE_ERRORS = 3;

// สำหรับโปรเจกต์เล็ก / หน้าเดียว แนะนำไม่ให้เกินนี้ก่อน
const MAX_TOKEN_BUDGET = 100000;
const MAX_ROUNDS = 35;
const MAX_OBSERVATION_CHARS = 3000;

// =========================
// HELPERS
// =========================

function parseJSONSafely(text: string): AgentResponse {
  try {
    let cleaned = (text || "").trim();

    // ลบ markdown code fence เฉพาะหัว/ท้าย ไม่ลบคำว่า json มั่ว ๆ ใน content
    if (cleaned.toLowerCase().startsWith("```json")) {
      cleaned = cleaned.slice(7).trim();
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.slice(3).trim();
    }

    if (cleaned.endsWith("```")) {
      cleaned = cleaned.slice(0, -3).trim();
    }

    try {
      return JSON.parse(cleaned);
    } catch {
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");

      if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
        throw new Error("No valid JSON object found");
      }

      const jsonOnly = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(jsonOnly);
    }
  } catch (e) {
    console.error("Failed to parse JSON:", text);
    throw new Error("Agent returned invalid JSON");
  }
}

function limitObservation(text: string, maxLength = MAX_OBSERVATION_CHARS) {
  if (!text) return "";

  if (text.length <= maxLength) {
    return text;
  }

  return text.slice(0, maxLength) + "\n...[truncated]";
}

interface ProjectEstimate {
  complexity: "Low" | "Medium" | "High";
  estimatedRoundsMin: number;
  estimatedRoundsMax: number;
  estimatedTokensMin: number;
  estimatedTokensMax: number;
  recommendedBudget: number;
  risk: "Low" | "Medium" | "High";
  reason: string;
}

function estimateProjectBeforeStart(objective: string): ProjectEstimate {
  const text = objective.toLowerCase();

  let score = 1;

  if (text.includes("frontend")) score += 1;
  if (text.includes("backend")) score += 2;
  if (
    text.includes("database") ||
    text.includes("sqlite") ||
    text.includes("mysql")
  )
    score += 2;
  if (
    text.includes("authentication") ||
    text.includes("login") ||
    text.includes("jwt")
  )
    score += 2;
  if (
    text.includes("react") ||
    text.includes("vite") ||
    text.includes("typescript")
  )
    score += 1;
  if (text.includes("dashboard")) score += 2;
  if (text.includes("api")) score += 2;
  if (text.includes("admin")) score += 2;
  if (text.includes("upload")) score += 1;
  if (text.includes("test") || text.includes("tests")) score += 1;

  if (text.includes("single page") || text.includes("one-page")) score -= 1;
  if (text.includes("mvp")) score -= 1;
  if (text.includes("frontend only")) score -= 1;
  if (text.includes("no backend")) score -= 1;
  if (text.includes("no database")) score -= 1;
  if (text.includes("skip")) score -= 1;

  score = Math.max(1, score);

  let complexity: ProjectEstimate["complexity"] = "Low";
  let risk: ProjectEstimate["risk"] = "Low";

  if (score >= 5 && score <= 8) {
    complexity = "Medium";
    risk = "Medium";
  }

  if (score > 8) {
    complexity = "High";
    risk = "High";
  }

  const estimatedRoundsMin = Math.max(8, score * 5);
  const estimatedRoundsMax = Math.max(15, score * 9);

  const estimatedTokensMin = estimatedRoundsMin * 2500;
  const estimatedTokensMax = estimatedRoundsMax * 4500;

  const recommendedBudget =
    Math.ceil((estimatedTokensMax * 1.25) / 10000) * 10000;

  let reason = "Small scoped project.";

  if (complexity === "Medium") {
    reason =
      "Project has multiple sections or technical setup, but still manageable.";
  }

  if (complexity === "High") {
    reason =
      "Project includes larger scope such as backend, database, auth, dashboard, or many features.";
  }

  return {
    complexity,
    estimatedRoundsMin,
    estimatedRoundsMax,
    estimatedTokensMin,
    estimatedTokensMax,
    recommendedBudget,
    risk,
    reason,
  };
}

async function confirmBeforeStart(
  objective: string,
  estimate: ProjectEstimate,
) {
  console.log("\n🧮 [Project Estimate Before Start]");
  console.log("────────────────────────────────────");
  console.log(`📌 Complexity: ${estimate.complexity}`);
  console.log(`⚠️  Risk: ${estimate.risk}`);
  console.log(
    `🔁 Estimated Rounds: ${estimate.estimatedRoundsMin} - ${estimate.estimatedRoundsMax}`,
  );
  console.log(
    `📊 Estimated Tokens: ${estimate.estimatedTokensMin.toLocaleString()} - ${estimate.estimatedTokensMax.toLocaleString()}`,
  );
  console.log(
    `💰 Recommended Token Budget: ${estimate.recommendedBudget.toLocaleString()}`,
  );
  console.log(`📝 Reason: ${estimate.reason}`);
  console.log("────────────────────────────────────");
  console.log("\nObjective Preview:");
  console.log(objective.slice(0, 700));
  if (objective.length > 700) {
    console.log("...[truncated]");
  }

  const rl = readline.createInterface({ input, output });

  const answer = await rl.question(
    "\nเริ่มทำโปรเจกต์นี้ไหม? พิมพ์ y เพื่อเริ่ม หรือ n เพื่อยกเลิก: ",
  );

  rl.close();

  const normalized = answer.trim().toLowerCase();

  return (
    normalized === "y" ||
    normalized === "yes" ||
    normalized === "ok" ||
    normalized === "ตกลง" ||
    normalized === "เริ่ม"
  );
}

function validateAgentResponse(agentData: AgentResponse) {
  if (!agentData) {
    throw new Error("Agent response is empty");
  }

  if (!agentData.thought || typeof agentData.thought !== "string") {
    throw new Error("Agent response missing valid thought");
  }

  if (!agentData.action || typeof agentData.action !== "string") {
    throw new Error("Agent response missing valid action");
  }

  const allowedActions = [
    "createFolder",
    "writeFile",
    "readFile",
    "runCommand",
    "appendLog",
    "done",
  ];

  if (!allowedActions.includes(agentData.action)) {
    throw new Error(`Unknown action: ${agentData.action}`);
  }

  if (agentData.action !== "done" && !agentData.params) {
    throw new Error(`Action ${agentData.action} requires params`);
  }
}

// =========================
// MAIN AGENT RUNNER
// =========================

export async function runAgent(objective: string) {
  await ensureWorkspace();


  const estimate = estimateProjectBeforeStart(objective);
  console.log(`\n🤖 [Agent Started] Objective: ${objective}\n`);
  const approved = await confirmBeforeStart(objective, estimate);

  if (!approved) {
    console.log("\n🛑 [Cancelled] ยกเลิกการทำงานตามที่ผู้ใช้เลือก");
    await appendLog("--- Session Cancelled By User Before Start ---");
    return;
  }
  const chat = await createAgentChat();

  console.log(`\n🤖 [Agent Started] Objective: ${objective}\n`);
  await appendLog(`--- New Session Started: ${objective} ---`);
  await appendLog(
    `[Estimate] Complexity: ${estimate.complexity} | Risk: ${estimate.risk} | Estimated Tokens: ${estimate.estimatedTokensMin}-${estimate.estimatedTokensMax} | Recommended Budget: ${estimate.recommendedBudget}`,
  );

  let isDone = false;

  let nextMessage = `
User requirement:
${objective}

Start the task step-by-step.

First, determine the exact project path from the objective.
If the objective explicitly provides a project name or project path, use that exact value.

Do not read this literal placeholder path:
workspace/[project-name]/src/doc/tasks.md

If this is a resumed project:

* Read the real tasks.md from the exact project path.
* Read package.json if it exists.
* Resume from the first Pending or In Progress task.

If this is a new project:

* Create the project folder first.
* Create the real tasks.md inside the project before writing application code.

Continue one action at a time using valid JSON only.
`;

  let totalTokensUsed = 0;

  let totalErrorCount = 0;
  let consecutiveErrorCount = 0;
  let lastErrorMessage = "";

  let loopCounter = 0;

  while (!isDone) {
    loopCounter++;

    if (loopCounter > MAX_ROUNDS) {
      console.log(
        `🚨 [Round Stop] หยุดการทำงาน: เกินจำนวนรอบสูงสุด (${MAX_ROUNDS})`,
      );
      await appendLog(
        `--- Session Terminated: Max rounds reached (${loopCounter}/${MAX_ROUNDS}) ---`,
      );
      break;
    }

    try {
      console.log(
        `\n⏳ [Round ${loopCounter}] Waiting ${WAIT_BETWEEN_ROUNDS_MS / 1000} seconds to prevent rate limit...`,
      );

      await sleep(WAIT_BETWEEN_ROUNDS_MS);

      console.log("⏳ Thinking...");
      const response = await chat.sendMessage({ message: nextMessage });

      if (response.usageMetadata) {
        const roundTokens = response.usageMetadata.totalTokenCount || 0;
        totalTokensUsed += roundTokens;

        console.log(
          `📊 [Token Usage] รอบนี้: ${roundTokens} | รวมทั้งหมด: ${totalTokensUsed}`,
        );

        await appendLog(`[Token] +${roundTokens} (Total: ${totalTokensUsed})`);
      }

      const responseText = response.text || "";
      const agentData = parseJSONSafely(responseText);

      validateAgentResponse(agentData);

      console.log(`\n🧠 [Thought]: ${agentData.thought}`);
      console.log(`🛠️  [Action] : ${agentData.action}`, agentData.params);

      await appendLog(
        `Thought: ${agentData.thought} | Action: ${agentData.action} | Params: ${JSON.stringify(agentData.params)}`,
      );

      let observation = "";

      switch (agentData.action) {
        case "createFolder":
          observation = await createFolder(agentData.params.path);
          break;

        case "writeFile":
          observation = await writeFile(
            agentData.params.path,
            agentData.params.content,
          );
          break;

        case "readFile":
          observation = await readFile(agentData.params.path);
          break;

        case "runCommand":
          observation = await runCommand(agentData.params.command);
          break;

        case "appendLog":
          observation = await appendLog(agentData.params.message);
          break;

        case "done":
          isDone = true;
          observation = "Task completed.";
          console.log("✅ Agent has finished the task.");
          await appendLog("--- Session Completed ---");
          break;

        default:
          observation = `Error: Unknown action '${agentData.action}'`;
      }

      if (!isDone) {
        if (totalTokensUsed >= MAX_TOKEN_BUDGET) {
          console.log(
            `🚨 [Budget Stop] หยุดการทำงาน: ใช้ token ถึง limit แล้ว (${totalTokensUsed}/${MAX_TOKEN_BUDGET})`,
          );

          await appendLog(
            `--- Session Terminated: Token budget reached (${totalTokensUsed}/${MAX_TOKEN_BUDGET}) ---`,
          );

          break;
        }

        const shortObservation = limitObservation(
          observation,
          MAX_OBSERVATION_CHARS,
        );

        nextMessage = `Latest Action Result:
      ${shortObservation}

      Continue the task step-by-step.
      Do not restart the project.
      Do not create a new project if an existing project is being fixed.
      Do not recreate completed files.
      Resume from the first Pending or In Progress task in tasks.md.
      Update tasks.md when task status changes.
      Do not call done until every requirement is complete and verified.
`;
      }

      // ถ้าทำงานผ่านรอบนี้ได้ ให้รีเซ็ต error ที่เกิดติดกัน
      consecutiveErrorCount = 0;
      lastErrorMessage = "";
    } catch (error: any) {
      console.error("\n❌ [System Error]", error.message || error);

      const currentError = error.message || "Unknown Error";

      const isRateLimit =
        currentError.includes("429") ||
        currentError.includes("RESOURCE_EXHAUSTED");

      const isTemporaryServerError =
        currentError.includes("503") ||
        currentError.includes("UNAVAILABLE") ||
        currentError.includes("500") ||
        currentError.includes("INTERNAL");

      const currentErrorType = isRateLimit
        ? "RATE_LIMIT"
        : isTemporaryServerError
          ? "TEMP_SERVER_ERROR"
          : currentError;

      const isSameType = currentErrorType === lastErrorMessage;

      if (isSameType) {
        consecutiveErrorCount++;
      } else {
        consecutiveErrorCount = 1;
        lastErrorMessage = currentErrorType;
      }

      if (!isRateLimit && !isTemporaryServerError) {
        totalErrorCount++;
      }

      console.log(
        `⚠️  [Error Info] พังต่อเนื่อง: ${consecutiveErrorCount}/${MAX_CONSECUTIVE_ERRORS} ครั้งติด | พังรวมทั้งหมด: ${totalErrorCount}/${MAX_TOTAL_ERRORS}`,
      );

      if (totalErrorCount >= MAX_TOTAL_ERRORS) {
        console.log(
          `🚨 [Emergency Stop] หยุดการทำงาน: เกิด Error รวมกันครบ ${MAX_TOTAL_ERRORS} ครั้ง`,
        );

        await appendLog(
          `--- Session Terminated: Exceeded Max Total Errors (${MAX_TOTAL_ERRORS}) ---`,
        );

        break;
      }

      if (consecutiveErrorCount >= MAX_CONSECUTIVE_ERRORS) {
        console.log(
          `🚨 [Emergency Stop] หยุดการทำงาน: เกิด Error ชนิดเดิมซ้ำติดกัน ${MAX_CONSECUTIVE_ERRORS} ครั้ง`,
        );

        await appendLog(
          `--- Session Terminated: Exceeded Max Consecutive Errors (${MAX_CONSECUTIVE_ERRORS}) ---`,
        );

        break;
      }

      if (isRateLimit) {
        console.log(
          `⚠️ โควต้า API ชนเพดาน ระบบจะพัก ${RATE_LIMIT_WAIT_MS / 1000} วินาที แล้วลองต่อด้วยข้อความเดิม`,
        );

        await sleep(RATE_LIMIT_WAIT_MS);
      } else if (isTemporaryServerError) {
        console.log(
          `⚠️ Server ชั่วคราวมีปัญหา ระบบจะพัก ${TEMP_SERVER_ERROR_WAIT_MS / 1000} วินาที แล้วลองต่อด้วยข้อความเดิม`,
        );

        await sleep(TEMP_SERVER_ERROR_WAIT_MS);
      } else {
        nextMessage = `


System Error occurred during JSON parse or execution:
${currentError}

Please correct your format or action parameters and try again.
Return only valid JSON.
Do not restart the project.
`;
      }
    }
  }

  console.log(`\n📊 [Final Token Usage]: ${totalTokensUsed}`);
  await appendLog(`--- Final Token Usage: ${totalTokensUsed} ---`);
}
