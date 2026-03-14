# 登录注册弹窗修复 - 实施计划

## [x] 任务1: 移除首页硬编码登录弹窗
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 移除 page.tsx 文件中的硬编码登录弹窗（图1）
  - 移除相关的状态管理和事件监听器
  - 确保不影响首页的其他功能
- **Acceptance Criteria Addressed**: AC-1, AC-2
- **Test Requirements**:
  - `human-judgement` TR-1.1: 首页不再显示硬编码的登录弹窗（图1）
  - `human-judgement` TR-1.2: 首页点击登录注册按钮只显示 SharedLoginModal（图2）
- **Notes**: 移除的代码包括 isLoginOpen 状态、登录相关的状态管理、事件监听器和登录弹窗的 JSX 代码

## [ ] 任务2: 验证其他页面登录弹窗显示
- **Priority**: P1
- **Depends On**: 任务1
- **Description**:
  - 验证其他非管理员和非工作台页面点击登录注册按钮时只显示 SharedLoginModal（图2）
  - 确保没有硬编码的登录弹窗（图1）在其他页面显示
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `human-judgement` TR-2.1: 其他非管理员和非工作台页面点击登录注册按钮只显示 SharedLoginModal（图2）
  - `human-judgement` TR-2.2: 其他页面不再显示硬编码的登录弹窗（图1）
- **Notes**: 需要测试多个非管理员和非工作台页面

## [ ] 任务3: 验证管理员和工作台页面不显示登录弹窗
- **Priority**: P1
- **Depends On**: 任务1
- **Description**:
  - 验证管理员后台和工作台页面点击登录注册按钮时不显示任何登录弹窗
  - 确保 ConditionalLoginModal 组件的逻辑正常工作
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `human-judgement` TR-3.1: 管理员后台页面点击登录注册按钮不显示任何登录弹窗
  - `human-judgement` TR-3.2: 工作台页面点击登录注册按钮不显示任何登录弹窗
- **Notes**: 需要测试管理员后台和工作台页面

## [ ] 任务4: 验证登录弹窗功能正常
- **Priority**: P1
- **Depends On**: 任务1, 任务2, 任务3
- **Description**:
  - 验证在所有非管理员和非工作台页面，登录注册功能正常工作
  - 测试登录、注册、验证码等功能
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `human-judgement` TR-4.1: 登录功能正常工作
  - `human-judgement` TR-4.2: 注册功能正常工作
  - `human-judgement` TR-4.3: 验证码功能正常工作
- **Notes**: 需要测试完整的登录注册流程