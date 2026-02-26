5. 弹窗(Modal/Dialog)开发与修复铁律：
   在本项目中，任何时候新建或修复弹出层组件，绝对禁止直接在最外层写 overflow-y-auto 解决溢出。必须严格采用“防截断三段式结构”：

- 外层主容器必须强制包含：`flex flex-col max-h-[85vh] overflow-hidden`
- 头部标题区和底部按钮区必须强制包含：`shrink-0` (若底部吸底可加 `sticky bottom-0 bg-white`)
- 中间内容滚动区必须强制包含：`flex-1 overflow-y-auto custom-scrollbar`
  作为 Agent，你在生成或修改任何 Modal 代码时，必须静默遵守此结构，以保证在 1366x768 小屏幕或 125% 缩放比例下，弹窗底部操作区永远可见，绝不被截断。
