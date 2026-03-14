// 测试登录状态和路径变化

// 模拟用户登录
function testLogin() {
  console.log("=== 测试登录状态 ===");

  // 模拟用户数据
  const userData = {
    id: "fe55b123-d168-49d5-8a61-58f9272124ac",
    username: "userone",
    role: "super_admin",
    avatar:
      "https://api.dicebear.com/9.x/adventurer/svg?seed=Admin&backgroundColor=ffd700",
    nickname: "超级管理员",
    level: 5,
    token: "mock-token",
  };

  // 存储用户信息到 localStorage
  localStorage.setItem("zhige_user", JSON.stringify(userData));

  // 存储 token 到 localStorage
  localStorage.setItem("zhige_token", `${userData.id}:${userData.role}`);

  // 存储 token 到 cookie
  document.cookie = `zhige_token=${userData.id}:${userData.role}; path=/; max-age=604800;`;

  console.log("用户已登录，信息已存储");
  console.log("localStorage 中的用户信息:", localStorage.getItem("zhige_user"));
  console.log("localStorage 中的 token:", localStorage.getItem("zhige_token"));
  console.log("cookie 中的 token:", document.cookie);

  // 触发用户登录事件
  window.dispatchEvent(new Event("userLogin"));
  console.log("已触发 userLogin 事件");
}

// 模拟路径变化
function testPathChange() {
  console.log("=== 测试路径变化 ===");

  // 模拟从首页到管理员后台的路径变化
  console.log("当前路径:", window.location.pathname);

  // 模拟从管理员后台返回首页的路径变化
  console.log("模拟从管理员后台返回首页");

  // 触发路径变化事件（如果有的话）
  if (window.history.pushState) {
    window.history.pushState({}, "", "/");
    console.log("已模拟路径变化到首页");
  }
}

// 测试登录弹窗
function testLoginModal() {
  console.log("=== 测试登录弹窗 ===");

  // 触发登录弹窗事件
  const event = new CustomEvent("openGlobalLoginModal", {
    detail: { message: "请先登录后再进行此操作" },
  });
  window.dispatchEvent(event);
  console.log("已触发 openGlobalLoginModal 事件");
}

// 运行测试
testLogin();
testPathChange();
testLoginModal();

console.log("=== 测试完成 ===");
