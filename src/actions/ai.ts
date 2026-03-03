"use server";

// AI 知识拼装服务
// 这里可以接入真实的 AI API，如 OpenAI、Moonshot、Claude 等

interface AIRequest {
  contents: string[];
  instruction: string;
}

interface AIResponse {
  success: boolean;
  content?: string;
  error?: string;
}

// 模拟 AI 回复的模板
const responseTemplates: Record<string, string[]> = {
  总结: [
    "根据您提供的 {count} 个知识碎片，我为您总结了以下核心观点：\n\n1. **主题概述**：这些片段主要围绕...\n2. **关键论点**：...\n3. **实践意义**：...\n\n建议进一步关注相关领域的最新发展。",
    "基于您选择的 {count} 个片段，核心要点如下：\n\n• **主要观点**：...\n• **重要细节**：...\n• **应用价值**：...",
  ],
  关联: [
    "我分析了您提供的 {count} 个知识碎片，发现它们之间存在以下关联：\n\n1. **逻辑链条**：片段1 → 片段2 → 片段3...\n2. **共同主题**：...\n3. **互补关系**：...",
    "这些知识片段的联系如下：\n\n• **横向关联**：...\n• **纵向深入**：...\n• **知识网络**：...",
  ],
  思维导图: [
    "基于您的 {count} 个碎片，我建议以下思维导图结构：\n\n```\n中心主题\n├── 分支1\n│   ├── 子节点1\n│   └── 子节点2\n├── 分支2\n│   ├── 子节点3\n│   └── 子节点4\n└── 分支3\n    └── 子节点5\n```\n\n您可以使用 XMind 或 MindNode 等工具创建。",
  ],
  文档: [
    "我已根据您的 {count} 个知识碎片生成了一份结构化文档：\n\n---\n\n# 知识整理文档\n\n## 1. 引言\n基于收集的知识碎片...\n\n## 2. 主要内容\n### 2.1 ...\n{content1}\n\n### 2.2 ...\n{content2}\n\n## 3. 总结与建议\n...\n\n---\n\n您可以根据需要进一步编辑和完善。",
  ],
  default: [
    '我收到了您的请求："{instruction}"\n\n基于您提供的 {count} 个知识碎片，我的分析和建议如下：\n\n**碎片内容概览**：\n{contentPreview}\n\n**处理结果**：\n根据您的需求，我建议...\n\n如果您需要更具体的帮助，请告诉我更多细节。',
  ],
};

// 获取匹配的回复模板
function getResponseTemplate(instruction: string): string[] {
  if (instruction.includes("总结") || instruction.includes("核心")) {
    return responseTemplates.总结;
  }
  if (instruction.includes("关联") || instruction.includes("联系")) {
    return responseTemplates.关联;
  }
  if (instruction.includes("思维") || instruction.includes("导图")) {
    return responseTemplates.思维导图;
  }
  if (instruction.includes("文档") || instruction.includes("创建")) {
    return responseTemplates.文档;
  }
  return responseTemplates.default;
}

// 模拟 AI 处理（可以替换为真实的 AI API 调用）
export async function processKnowledgeClipsAction(
  contents: string[],
  instruction: string,
): Promise<AIResponse> {
  try {
    // 这里可以替换为真实的 AI API 调用
    // 例如：OpenAI GPT-4, Moonshot, Claude 等

    // 模拟网络延迟
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const templates = getResponseTemplate(instruction);
    const template = templates[Math.floor(Math.random() * templates.length)];

    // 替换模板变量
    let response = template
      .replace("{count}", String(contents.length))
      .replace(
        "{contentPreview}",
        contents.map((c, i) => `${i + 1}. ${c.substring(0, 50)}...`).join("\n"),
      )
      .replace("{instruction}", instruction);

    // 如果有具体内容占位符，替换它们
    contents.forEach((content, index) => {
      response = response.replace(`{content${index + 1}}`, content);
    });

    return {
      success: true,
      content: response,
    };
  } catch (error) {
    console.error("AI 处理失败:", error);
    return {
      success: false,
      error: "AI 处理失败，请稍后重试",
    };
  }
}

// 真实的 AI API 调用示例（需要配置 API Key）
export async function callRealAIAction(
  contents: string[],
  instruction: string,
): Promise<AIResponse> {
  try {
    const apiKey = process.env.AI_API_KEY;
    const apiUrl =
      process.env.AI_API_URL || "https://api.moonshot.cn/v1/chat/completions";

    if (!apiKey) {
      console.warn("AI API Key 未配置，使用模拟回复");
      return processKnowledgeClipsAction(contents, instruction);
    }

    const prompt = `你是一个知识管理助手。用户提供了 ${contents.length} 个知识碎片，需要你根据指令处理。

指令：${instruction}

知识碎片：
${contents.map((c, i) => `${i + 1}. ${c}`).join("\n\n")}

请根据指令处理这些知识碎片，给出专业、详细的回复。`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "moonshot-v1-8k",
        messages: [
          {
            role: "system",
            content:
              "你是一个专业的知识管理助手，擅长分析、总结和重组知识片段。",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`API 请求失败: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      content: data.choices[0]?.message?.content || "AI 未返回有效内容",
    };
  } catch (error) {
    console.error("AI API 调用失败:", error);
    // 失败时回退到模拟回复
    return processKnowledgeClipsAction(contents, instruction);
  }
}
