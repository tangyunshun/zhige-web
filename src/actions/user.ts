export async function getCurrentUser() {
  try {
    // 在客户端使用 localStorage
    const storedUser = localStorage.getItem("zhige_user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        return {
          success: true,
          user: userData,
        };
      } catch (error) {
        console.error("解析用户数据失败:", error);
        localStorage.removeItem("zhige_user");
        return { success: false, message: "用户数据损坏" };
      }
    }

    return { success: false, message: "未登录" };
  } catch (error) {
    console.error("获取当前用户失败:", error);
    return { success: false, message: "获取用户信息失败" };
  }
}
