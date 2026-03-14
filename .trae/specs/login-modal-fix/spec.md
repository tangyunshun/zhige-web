# 登录注册弹窗修复 - 产品需求文档

## Overview
- **Summary**: 修复登录注册弹窗显示问题，确保所有非管理员和工作台页面都只显示统一的登录注册弹窗（图2），移除首页的硬编码登录弹窗（图1）。
- **Purpose**: 解决登录弹窗在不同页面显示不一致的问题，提供统一的用户体验。
- **Target Users**: 所有网站用户。

## Goals
- 移除首页（page.tsx）中的硬编码登录弹窗（图1）
- 确保所有非管理员和工作台页面都只显示 SharedLoginModal（图2）
- 保持管理员后台和工作台页面不显示登录弹窗的逻辑
- 确保登录弹窗在所有页面的功能和样式一致

## Non-Goals (Out of Scope)
- 不修改任何其他页面的样式
- 不修改 SharedLoginModal 组件的功能和样式
- 不修改 ConditionalLoginModal 组件的逻辑
- 不修改任何其他功能代码

## Background & Context
- 首页（page.tsx）中存在硬编码的登录弹窗（图1），与全局的 SharedLoginModal（图2）冲突
- 其他页面只显示硬编码的登录弹窗（图1），不显示 SharedLoginModal（图2）
- 已经创建了 ConditionalLoginModal 组件来控制登录弹窗的显示，但首页的硬编码弹窗仍然存在

## Functional Requirements
- **FR-1**: 移除首页（page.tsx）中的硬编码登录弹窗（图1）
- **FR-2**: 确保所有非管理员和工作台页面都只显示 SharedLoginModal（图2）
- **FR-3**: 保持管理员后台和工作台页面不显示登录弹窗的逻辑

## Non-Functional Requirements
- **NFR-1**: 登录弹窗在所有页面的功能和样式必须一致
- **NFR-2**: 修复过程中不能影响其他页面的功能和样式
- **NFR-3**: 修复后用户体验必须流畅，无重复弹窗或显示异常

## Constraints
- **Technical**: 必须保持现有的代码结构和组件设计
- **Business**: 修复必须在不影响其他功能的情况下完成
- **Dependencies**: 依赖现有的 ConditionalLoginModal 和 SharedLoginModal 组件

## Assumptions
- ConditionalLoginModal 组件的逻辑已经正确配置，能够在非管理员和工作台页面显示 SharedLoginModal
- SharedLoginModal 组件的功能和样式已经符合要求

## Acceptance Criteria

### AC-1: 首页登录弹窗修复
- **Given**: 用户访问首页
- **When**: 用户点击登录注册按钮
- **Then**: 只显示 SharedLoginModal（图2），不显示硬编码的登录弹窗（图1）
- **Verification**: `human-judgment`
- **Notes**: 确保首页不再显示重复的登录弹窗

### AC-2: 其他页面登录弹窗修复
- **Given**: 用户访问非管理员和非工作台页面
- **When**: 用户点击登录注册按钮
- **Then**: 只显示 SharedLoginModal（图2），不显示硬编码的登录弹窗（图1）
- **Verification**: `human-judgment`
- **Notes**: 确保所有非管理员和非工作台页面都显示统一的登录弹窗

### AC-3: 管理员和工作台页面不显示登录弹窗
- **Given**: 用户访问管理员后台或工作台页面
- **When**: 用户点击登录注册按钮
- **Then**: 不显示任何登录弹窗
- **Verification**: `human-judgment`
- **Notes**: 保持现有的逻辑不变

### AC-4: 登录弹窗功能正常
- **Given**: 用户在任何非管理员和非工作台页面
- **When**: 用户使用登录注册功能
- **Then**: 登录注册功能正常工作，无错误
- **Verification**: `human-judgment`
- **Notes**: 确保修复后登录注册功能不受影响

## Open Questions
- 无