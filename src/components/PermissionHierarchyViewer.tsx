"use client";

import React, { useState, useEffect } from "react";
import {
  Network,
  ChevronRight,
  ChevronDown,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  GitBranch,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

interface PermissionNode {
  permissionId: string;
  name: string;
  module: string;
  level: number;
  children: PermissionNode[];
  parent: string | null;
}

interface PermissionHierarchyViewerProps {
  permissions: { permissionId: string; name: string; module: string }[];
}

export default function PermissionHierarchyViewer({ permissions }: PermissionHierarchyViewerProps) {
  const [hierarchyData, setHierarchyData] = useState<Record<string, string[]>>({});
  const [inheritanceData, setInheritanceData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"tree" | "list">("tree");

  // 获取权限层级数据
  const fetchHierarchyData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/permissions/hierarchy');
      const data = await response.json();
      if (data.success) {
        setHierarchyData(data.data.hierarchy);
        setInheritanceData(data.data.inheritance);
      } else {
        toast.error(data.error || '获取权限层级数据失败');
      }
    } catch (error) {
      console.error('获取权限层级数据失败:', error);
      toast.error('获取权限层级数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHierarchyData();
  }, []);

  // 构建权限树
  const buildPermissionTree = (): PermissionNode[] => {
    const nodeMap = new Map<string, PermissionNode>();
    const rootNodes: PermissionNode[] = [];

    // 创建所有节点
    permissions.forEach((perm) => {
      nodeMap.set(perm.permissionId, {
        permissionId: perm.permissionId,
        name: perm.name,
        module: perm.module,
        level: 0,
        children: [],
        parent: inheritanceData[perm.permissionId] || null,
      });
    });

    // 建立父子关系
    permissions.forEach((perm) => {
      const node = nodeMap.get(perm.permissionId);
      if (node) {
        const parentId = inheritanceData[perm.permissionId];
        if (parentId && nodeMap.has(parentId)) {
          const parent = nodeMap.get(parentId);
          if (parent) {
            parent.children.push(node);
            node.level = parent.level + 1;
          }
        } else {
          rootNodes.push(node);
        }
      }
    });

    return rootNodes;
  };

  // 切换节点展开状态
  const toggleNode = (permissionId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(permissionId)) {
      newExpanded.delete(permissionId);
    } else {
      newExpanded.add(permissionId);
    }
    setExpandedNodes(newExpanded);
  };

  // 渲染权限树节点
  const renderTreeNode = (node: PermissionNode, depth: number = 0) => {
    const isExpanded = expandedNodes.has(node.permissionId);
    const hasChildren = node.children.length > 0;
    const isSelected = selectedNode === node.permissionId;

    return (
      <div key={node.permissionId} className="select-none">
        <div
          className={`flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer transition-colors ${
            isSelected
              ? "bg-indigo-100 border border-indigo-200"
              : "hover:bg-slate-50"
          }`}
          style={{ paddingLeft: `${depth * 24 + 12}px` }}
          onClick={() => setSelectedNode(node.permissionId)}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleNode(node.permissionId);
              }}
              className="flex items-center justify-center w-5 h-5 rounded hover:bg-slate-200"
            >
              {isExpanded ? (
                <ChevronDown size={14} className="text-slate-500" />
              ) : (
                <ChevronRight size={14} className="text-slate-500" />
              )}
            </button>
          ) : (
            <span className="w-5" />
          )}
          
          <div className="flex items-center gap-2 flex-1">
            <GitBranch
              size={16}
              className={`${
                hasChildren ? "text-indigo-500" : "text-slate-400"
              }`}
            />
            <div className="flex-1">
              <div className="text-sm font-medium text-slate-800">
                {node.name}
              </div>
              <div className="text-xs text-slate-500">
                {node.permissionId}
              </div>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {node.module}
            </span>
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div className="border-l-2 border-slate-200 ml-6">
            {node.children.map((child) => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // 获取选中节点的详细信息
  const getSelectedNodeInfo = () => {
    if (!selectedNode) return null;

    const perm = permissions.find((p) => p.permissionId === selectedNode);
    if (!perm) return null;

    const parent = inheritanceData[selectedNode];
    const children = hierarchyData[selectedNode] || [];

    return {
      ...perm,
      parent,
      children,
    };
  };

  const selectedNodeInfo = getSelectedNodeInfo();
  const permissionTree = buildPermissionTree();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 标题和控制栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Network className="h-6 w-6 text-indigo-600" />
          <h3 className="text-lg font-semibold text-slate-900">权限层级结构</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("tree")}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              viewMode === "tree"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
            }`}
          >
            树状图
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              viewMode === "list"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
            }`}
          >
            列表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 权限树/列表 */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="p-4 border-b border-slate-200">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Layers size={16} />
                <span>共 {permissions.length} 个权限</span>
              </div>
            </div>
            <div className="p-2 max-h-[500px] overflow-y-auto">
              {viewMode === "tree" ? (
                permissionTree.length > 0 ? (
                  permissionTree.map((node) => renderTreeNode(node))
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    暂无权限数据
                  </div>
                )
              ) : (
                <div className="space-y-1">
                  {permissions.map((perm) => {
                    const parent = inheritanceData[perm.permissionId];
                    const hasParent = !!parent;
                    const isSelected = selectedNode === perm.permissionId;

                    return (
                      <div
                        key={perm.permissionId}
                        className={`flex items-center gap-3 py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-indigo-100 border border-indigo-200"
                            : "hover:bg-slate-50"
                        }`}
                        onClick={() => setSelectedNode(perm.permissionId)}
                      >
                        <GitBranch
                          size={16}
                          className={
                            hasParent ? "text-indigo-500" : "text-slate-400"
                          }
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-800">
                            {perm.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {perm.permissionId}
                          </div>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {perm.module}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 详细信息面板 */}
        <div className="lg:col-span-1">
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="p-4 border-b border-slate-200">
              <h4 className="font-semibold text-slate-900">权限详情</h4>
            </div>
            <div className="p-4">
              {selectedNodeInfo ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase">
                      权限名称
                    </label>
                    <div className="text-sm font-medium text-slate-900 mt-1">
                      {selectedNodeInfo.name}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase">
                      权限ID
                    </label>
                    <div className="text-sm font-mono text-slate-700 mt-1 bg-slate-50 px-2 py-1 rounded">
                      {selectedNodeInfo.permissionId}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase">
                      所属模块
                    </label>
                    <div className="text-sm text-slate-700 mt-1">
                      {selectedNodeInfo.module}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase">
                      父权限
                    </label>
                    <div className="mt-1">
                      {selectedNodeInfo.parent ? (
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle2 size={14} className="text-emerald-500" />
                          <span className="text-slate-700">
                            {selectedNodeInfo.parent}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <XCircle size={14} />
                          <span>无父权限（根权限）</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase">
                      子权限
                    </label>
                    <div className="mt-1">
                      {selectedNodeInfo.children.length > 0 ? (
                        <div className="space-y-1">
                          {selectedNodeInfo.children.map((childId) => {
                            const childPerm = permissions.find(
                              (p) => p.permissionId === childId
                            );
                            return (
                              <div
                                key={childId}
                                className="flex items-center gap-2 text-sm py-1 px-2 rounded bg-slate-50"
                              >
                                <ChevronRight size={14} className="text-slate-400" />
                                <span className="text-slate-700">
                                  {childPerm?.name || childId}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <XCircle size={14} />
                          <span>无子权限（叶子权限）</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <AlertCircle className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p>点击左侧权限查看详细信息</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
