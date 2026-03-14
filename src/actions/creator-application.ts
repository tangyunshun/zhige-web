export async function getCreatorApplicationData(userId: string) {
  if (!userId) {
    return {
      userRole: "user",
      uploads: 0,
      likes: 0,
      days: 0,
      applicationStatus: "none" as const,
    };
  }

  try {
    console.log("开始获取创作者申请数据，用户ID:", userId);
    const response = await fetch(`/api/creator-application?userId=${userId}`);
    console.log("API响应状态:", response.status);
    if (!response.ok) {
      throw new Error("获取数据失败");
    }
    const data = await response.json();
    console.log("API返回数据:", data);
    return data;
  } catch (error) {
    console.error("获取创作者申请数据失败:", error);
    return {
      userRole: "user",
      uploads: 0,
      likes: 0,
      days: 0,
      applicationStatus: "none" as const,
    };
  }
}

export async function submitCreatorApplication(userId: string) {
  if (!userId) {
    throw new Error("用户ID不能为空");
  }

  try {
    const response = await fetch("/api/creator-application", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId }),
    });
    if (!response.ok) {
      throw new Error("提交申请失败");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("提交创作者申请失败:", error);
    throw new Error("提交申请失败，请稍后重试");
  }
}