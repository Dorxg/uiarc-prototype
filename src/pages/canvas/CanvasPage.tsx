import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  Hand,
  Image as ImageIcon,
  Maximize2,
  Minus,
  MousePointer2,
  Music,
  Play,
  Plus,
  Sparkles,
  User,
  Video,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { CanvasInspector } from "./CanvasInspector";
import {
  CANVAS_TEMPLATES,
  NODE_KIND_META,
  type CanvasEdge,
  type CanvasNode,
  type CanvasNodeKind,
} from "./canvasData";
import styles from "./CanvasPage.module.css";

const COPY = {
  zh: {
    nodesCount: (n: number) => `${n} 个节点`,
    runAll: "运行画布",
    running: "生成中…",
    runNode: "运行",
    fitView: "适应画布",
    toolSelect: "选择与拖拽节点",
    toolHand: "抓手平移画布",
    addNode: (label: string) => `添加${label}节点`,
    inspectorTitle: "节点参数",
    fieldTitle: "节点名称",
    fieldModel: "生成模型",
    fieldRatio: "画面比例",
    fieldPrompt: "提示词 / 描述",
    promptPlaceholder: "描述你想生成的内容，Agent 会自动拆解并串联节点…",
    promptSubmit: "生成节点流",
    edgeDeleted: "已断开连线",
    edgeCreated: "已建立节点连线",
    nodeAdded: (name: string) => `已添加「${name}」`,
    runDone: (name: string) => `「${name}」已生成完成`,
    flowDone: "全部节点运行完成",
    connectHint: "点击任意节点的左侧输入点完成连线",
    deleteNode: "删除节点",
    close: "关闭",
  },
  en: {
    nodesCount: (n: number) => `${n} nodes`,
    runAll: "Run flow",
    running: "Running…",
    runNode: "Run",
    fitView: "Fit view",
    toolSelect: "Select & drag nodes",
    toolHand: "Pan canvas",
    addNode: (label: string) => `Add ${label} node`,
    inspectorTitle: "Node inspector",
    fieldTitle: "Title",
    fieldModel: "Model",
    fieldRatio: "Aspect ratio",
    fieldPrompt: "Prompt",
    promptPlaceholder: "Describe what to create — Agent builds and links nodes…",
    promptSubmit: "Generate",
    edgeDeleted: "Connection removed",
    edgeCreated: "Nodes connected",
    nodeAdded: (name: string) => `Added "${name}"`,
    runDone: (name: string) => `"${name}" finished`,
    flowDone: "All nodes finished",
    connectHint: "Click an input port on another node to connect",
    deleteNode: "Delete node",
    close: "Close",
  },
} as const;

const AUDIO_BARS = [24, 52, 36, 78, 62, 40, 88, 70, 44, 60, 82, 38, 56, 74, 48, 30, 64, 50];

function estimateNodeHeight(node: CanvasNode) {
  if (node.preview) return 268;
  if (node.kind === "audio") return 188;
  return 168;
}

export function CanvasPage() {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const { canvasId } = useParams<{ canvasId: string }>();
  const [searchParams] = useSearchParams();
  const initialPrompt = searchParams.get("prompt")?.trim() ?? "";

  const initialTemplate = useMemo(() => {
    if (canvasId === "new") return null;
    return CANVAS_TEMPLATES.find((t) => t.id === canvasId) ?? CANVAS_TEMPLATES[0];
  }, [canvasId]);

  const [templateId, setTemplateId] = useState(initialTemplate?.id ?? "new");
  const [nodes, setNodes] = useState<CanvasNode[]>(() => {
    if (initialTemplate) return initialTemplate.nodes;
    if (initialPrompt) {
      return [
        {
          id: "init-script",
          kind: "script",
          title: initialPrompt.slice(0, 14) + (initialPrompt.length > 14 ? "…" : ""),
          x: 120,
          y: 160,
          width: 272,
          prompt: initialPrompt,
          model: NODE_KIND_META.script.defaultModel,
          status: "done",
          meta: "Agent",
        },
        {
          id: "init-video",
          kind: "video",
          title: lang === "zh" ? "Agent 生成成片" : "Agent Video",
          x: 470,
          y: 150,
          width: 288,
          prompt: initialPrompt,
          model: NODE_KIND_META.video.defaultModel,
          ratio: "16:9",
          duration: "5.0s",
          preview: "https://cdn.cosmos.so/07f7b7c6-1f60-41d3-9a5d-6da42ca5f290?format=jpeg&w=800",
          status: "done",
          meta: "1080p",
        },
      ];
    }
    return [
      {
        id: "blank-script",
        kind: "script",
        title: lang === "zh" ? "未命名剧本节点" : "Untitled Script",
        x: 140,
        y: 180,
        width: 276,
        prompt: lang === "zh" ? "输入你的创意或分镜描述，点击右侧端口串联图像与视频节点…" : "Describe your scene and connect image/video nodes…",
        model: NODE_KIND_META.script.defaultModel,
        status: "idle",
      },
    ];
  });
  const [edges, setEdges] = useState<CanvasEdge[]>(() => {
    if (initialTemplate) return initialTemplate.edges;
    if (initialPrompt) return [{ id: "init-edge", from: "init-script", to: "init-video" }];
    return [];
  });
  const [selectedId, setSelectedId] = useState<string | null>(() => (initialTemplate ? initialTemplate.nodes[0]?.id ?? null : null));
  const [tool, setTool] = useState<"select" | "hand">("select");
  const [viewport, setViewport] = useState({ x: 64, y: 108, scale: 0.9 });
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [agentPrompt, setAgentPrompt] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const dragNodeRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selectedNode = useMemo(() => nodes.find((n) => n.id === selectedId) ?? null, [nodes, selectedId]);
  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const switchTemplate = (id: string) => {
    const tpl = CANVAS_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    setTemplateId(id);
    setNodes(tpl.nodes);
    setEdges(tpl.edges);
    setSelectedId(tpl.nodes[0]?.id ?? null);
    setConnectingFrom(null);
    setViewport({ x: 64, y: 108, scale: 0.9 });
  };

  const fitView = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || nodes.length === 0) return;
    const rect = stage.getBoundingClientRect();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.width);
      maxY = Math.max(maxY, n.y + estimateNodeHeight(n));
    }
    const bw = Math.max(1, maxX - minX);
    const bh = Math.max(1, maxY - minY);
    const scale = Math.min(1.15, Math.max(0.45, Math.min((rect.width - 240) / bw, (rect.height - 240) / bh)));
    setViewport({
      x: (rect.width - bw * scale) / 2 - minX * scale,
      y: (rect.height - bh * scale) / 2 - minY * scale,
      scale,
    });
  }, [nodes]);

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== stageRef.current && !(e.target as HTMLElement).dataset.stageBg) return;
    setSelectedId(null);
    setConnectingFrom(null);
    panRef.current = { startX: e.clientX, startY: e.clientY, origX: viewport.x, origY: viewport.y };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragNodeRef.current) {
      const { id, startX, startY, origX, origY } = dragNodeRef.current;
      const dx = (e.clientX - startX) / viewport.scale;
      const dy = (e.clientY - startY) / viewport.scale;
      setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x: Math.round(origX + dx), y: Math.round(origY + dy) } : n)));
      return;
    }
    if (panRef.current) {
      const { startX, startY, origX, origY } = panRef.current;
      setViewport((v) => ({ ...v, x: origX + (e.clientX - startX), y: origY + (e.clientY - startY) }));
    }
  };

  const handleStagePointerUp = () => {
    panRef.current = null;
    dragNodeRef.current = null;
    setIsPanning(false);
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.002;
      setViewport((v) => ({ ...v, scale: Math.min(1.8, Math.max(0.35, Number((v.scale + delta).toFixed(2)))) }));
    } else {
      setViewport((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    }
  };

  const startDragNode = (e: ReactPointerEvent, node: CanvasNode) => {
    if (tool === "hand") return;
    e.stopPropagation();
    setSelectedId(node.id);
    dragNodeRef.current = { id: node.id, startX: e.clientX, startY: e.clientY, origX: node.x, origY: node.y };
  };

  const addNode = (kind: CanvasNodeKind) => {
    const meta = NODE_KIND_META[kind];
    const id = `n-${Date.now().toString(36)}`;
    const offset = (nodes.length % 5) * 28;
    const next: CanvasNode = {
      id,
      kind,
      title: `${meta.label[lang]} ${nodes.length + 1}`,
      x: Math.round((260 - viewport.x) / viewport.scale + offset),
      y: Math.round((180 - viewport.y) / viewport.scale + offset),
      width: 276,
      prompt: lang === "zh" ? "输入画面或创作描述…" : "Enter prompt…",
      model: meta.defaultModel,
      ratio: kind === "image" || kind === "video" ? "16:9" : undefined,
      duration: kind === "video" ? "5.0s" : kind === "audio" ? "15.0s" : undefined,
      status: "idle",
    };
    setNodes((prev) => [...prev, next]);
    setSelectedId(id);
    showToast(copy.nodeAdded(next.title));
  };

  const updateSelected = (patch: Partial<CanvasNode>) => {
    if (!selectedId) return;
    setNodes((prev) => prev.map((n) => (n.id === selectedId ? { ...n, ...patch } : n)));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setNodes((prev) => prev.filter((n) => n.id !== selectedId));
    setEdges((prev) => prev.filter((e) => e.from !== selectedId && e.to !== selectedId));
    setSelectedId(null);
  };

  const runNode = (nodeId: string) => {
    const target = nodes.find((n) => n.id === nodeId);
    if (!target) return;
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, status: "running" } : n)));
    window.setTimeout(() => {
      setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, status: "done" } : n)));
      showToast(copy.runDone(target.title));
    }, 900);
  };

  const runAll = () => {
    const ids = nodes.map((n) => n.id);
    ids.forEach((id, idx) => {
      window.setTimeout(() => {
        setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, status: "running" } : n)));
        window.setTimeout(() => {
          setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, status: "done" } : n)));
          if (idx === ids.length - 1) showToast(copy.flowDone);
        }, 650);
      }, idx * 260);
    });
  };

  const handlePortOutClick = (e: ReactPointerEvent, nodeId: string) => {
    e.stopPropagation();
    if (connectingFrom === nodeId) {
      setConnectingFrom(null);
    } else {
      setConnectingFrom(nodeId);
      showToast(copy.connectHint);
    }
  };

  const handlePortInClick = (e: ReactPointerEvent, nodeId: string) => {
    e.stopPropagation();
    if (!connectingFrom || connectingFrom === nodeId) return;
    const exists = edges.some((ed) => ed.from === connectingFrom && ed.to === nodeId);
    if (!exists) {
      setEdges((prev) => [...prev, { id: `e-${Date.now().toString(36)}`, from: connectingFrom, to: nodeId }]);
      showToast(copy.edgeCreated);
    }
    setConnectingFrom(null);
  };

  const handleAgentSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = agentPrompt.trim();
    if (!text) return;
    const base = Date.now().toString(36);
    const maxRight = nodes.reduce((acc, n) => Math.max(acc, n.x + n.width), 100);
    const startX = Math.min(maxRight + 80, 1180);
    const scriptNode: CanvasNode = {
      id: `ag-s-${base}`,
      kind: "script",
      title: text.slice(0, 14) + (text.length > 14 ? "…" : ""),
      x: startX,
      y: 160,
      width: 268,
      prompt: text,
      model: NODE_KIND_META.script.defaultModel,
      status: "done",
      meta: "Agent",
    };
    const videoNode: CanvasNode = {
      id: `ag-v-${base}`,
      kind: "video",
      title: lang === "zh" ? "Agent 生成成片" : "Agent Video",
      x: startX + 340,
      y: 160,
      width: 288,
      prompt: text,
      model: NODE_KIND_META.video.defaultModel,
      ratio: "16:9",
      duration: "5.0s",
      preview: `${import.meta.env.BASE_URL}assets/academy/activity-6.jpg`,
      status: "running",
      meta: "1080p",
    };
    setNodes((prev) => [...prev, scriptNode, videoNode]);
    setEdges((prev) => [...prev, { id: `ag-e-${base}`, from: scriptNode.id, to: videoNode.id }]);
    setSelectedId(videoNode.id);
    setAgentPrompt("");
    window.setTimeout(() => {
      setNodes((prev) => prev.map((n) => (n.id === videoNode.id ? { ...n, status: "done" } : n)));
      showToast(copy.runDone(videoNode.title));
    }, 1000);
  };

  return (
    <div className={styles.root}>
      <header className={styles.topBar}>
        <div className={styles.topGroup}>
          <Link to="/canvas" className={styles.pillBtn} style={{ textDecoration: "none" }}>
            <ArrowLeft size={14} aria-hidden="true" />
            {lang === "zh" ? "返回画布" : "Back"}
          </Link>
          <span className={styles.divider} aria-hidden="true" />
          <span className={styles.canvasName}>{lang === "zh" ? "无限画布" : "Infinite Canvas"}</span>
          <span className={styles.canvasMeta}>{copy.nodesCount(nodes.length)}</span>
          <span className={styles.divider} aria-hidden="true" />
          {CANVAS_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              className={styles.pillBtn}
              data-active={templateId === tpl.id}
              onClick={() => switchTemplate(tpl.id)}
            >
              {tpl.name[lang]}
            </button>
          ))}
        </div>

        <div className={styles.topGroup}>
          <button type="button" className={styles.pillBtn} onClick={fitView}>
            <Maximize2 size={14} aria-hidden="true" />
            {copy.fitView}
          </button>
          <button type="button" className={styles.runAllBtn} onClick={runAll}>
            <Play size={13} fill="currentColor" aria-hidden="true" />
            {copy.runAll}
          </button>
        </div>
      </header>

      {toast ? (
        <div className={styles.toast} role="status">
          {toast}
        </div>
      ) : null}

      <aside className={styles.leftDock} aria-label={lang === "zh" ? "画布工具" : "Canvas tools"}>
        <button
          type="button"
          className={styles.dockBtn}
          data-active={tool === "select"}
          title={copy.toolSelect}
          aria-label={copy.toolSelect}
          onClick={() => setTool("select")}
        >
          <MousePointer2 size={16} />
        </button>
        <button
          type="button"
          className={styles.dockBtn}
          data-active={tool === "hand"}
          title={copy.toolHand}
          aria-label={copy.toolHand}
          onClick={() => setTool("hand")}
        >
          <Hand size={16} />
        </button>
        <span className={styles.dockSep} aria-hidden="true" />
        {(
          [
            ["script", FileText],
            ["character", User],
            ["image", ImageIcon],
            ["video", Video],
            ["audio", Music],
          ] as const
        ).map(([kind, IconComp]) => (
          <button
            key={kind}
            type="button"
            className={styles.dockBtn}
            title={copy.addNode(NODE_KIND_META[kind].label[lang])}
            aria-label={copy.addNode(NODE_KIND_META[kind].label[lang])}
            onClick={() => addNode(kind)}
          >
            <IconComp size={16} />
          </button>
        ))}
      </aside>

      <div
        ref={stageRef}
        className={styles.stage}
        data-panning={isPanning}
        data-tool={tool}
        style={{
          backgroundPosition: `${viewport.x}px ${viewport.y}px`,
          backgroundSize: `${24 * viewport.scale}px ${24 * viewport.scale}px`,
        }}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onWheel={handleWheel}
      >
        <div
          className={styles.world}
          data-stage-bg="true"
          style={{ transform: `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.scale})` }}
        >
          <svg className={styles.edgesSvg} aria-hidden="true">
            {edges.map((edge) => {
              const a = nodeMap.get(edge.from);
              const b = nodeMap.get(edge.to);
              if (!a || !b) return null;
              const x1 = a.x + a.width;
              const y1 = a.y + estimateNodeHeight(a) / 2;
              const x2 = b.x;
              const y2 = b.y + estimateNodeHeight(b) / 2;
              const dx = Math.max(64, Math.abs(x2 - x1) * 0.45);
              const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
              const active = selectedId === edge.from || selectedId === edge.to;
              return (
                <g
                  key={edge.id}
                  className={styles.edgeGroup}
                  data-active={active}
                  onClick={() => {
                    setEdges((prev) => prev.filter((item) => item.id !== edge.id));
                    showToast(copy.edgeDeleted);
                  }}
                >
                  <path className={styles.edgeHit} d={d} />
                  <path className={styles.edgePath} d={d} />
                </g>
              );
            })}
          </svg>

          {nodes.map((node) => {
            const meta = NODE_KIND_META[node.kind];
            return (
              <article
                key={node.id}
                className={styles.node}
                data-selected={selectedId === node.id}
                data-status={node.status}
                style={{ left: node.x, top: node.y, width: node.width }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelectedId(node.id);
                }}
              >
                <button
                  type="button"
                  className={styles.portIn}
                  aria-label="Input port"
                  onPointerDown={(e) => handlePortInClick(e, node.id)}
                />
                <button
                  type="button"
                  className={styles.portOut}
                  data-connecting={connectingFrom === node.id}
                  aria-label="Output port"
                  onPointerDown={(e) => handlePortOutClick(e, node.id)}
                />

                <div className={styles.nodeHead} onPointerDown={(e) => startDragNode(e, node)}>
                  <div className={styles.nodeHeadLeft}>
                    <span className={styles.nodeDot} style={{ background: meta.accent }} />
                    <h3 className={styles.nodeTitle}>{node.title}</h3>
                  </div>
                  <span className={styles.nodeKind}>{meta.label[lang]}</span>
                </div>

                <div className={styles.nodeBody}>
                  {node.preview ? (
                    <div className={styles.nodePreview}>
                      <img src={node.preview} alt="" draggable={false} />
                      {node.duration || node.meta ? (
                        <span className={styles.nodePreviewBadge}>{node.duration ?? node.meta}</span>
                      ) : null}
                    </div>
                  ) : null}

                  {node.kind === "audio" ? (
                    <div className={styles.audioWave} aria-hidden="true">
                      {AUDIO_BARS.map((h, i) => (
                        <span key={i} className={styles.audioBar} style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  ) : null}

                  <p className={styles.nodePrompt}>{node.prompt}</p>

                  <div className={styles.nodeFoot}>
                    <span className={styles.nodeModel}>{node.model}</span>
                    <button
                      type="button"
                      className={styles.nodeRunBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        runNode(node.id);
                      }}
                    >
                      <Play size={10} fill="currentColor" aria-hidden="true" />
                      {node.status === "running" ? copy.running : copy.runNode}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {selectedNode ? (
        <CanvasInspector
          node={selectedNode}
          copy={copy}
          onChange={updateSelected}
          onRun={() => runNode(selectedNode.id)}
          onDelete={deleteSelected}
          onClose={() => setSelectedId(null)}
        />
      ) : null}

      <div className={styles.bottomBar}>
        <div className={styles.zoomBar}>
          <button
            type="button"
            className={styles.dockBtn}
            aria-label="Zoom out"
            onClick={() => setViewport((v) => ({ ...v, scale: Math.max(0.35, Number((v.scale - 0.1).toFixed(2))) }))}
          >
            <Minus size={14} />
          </button>
          <span className={styles.zoomText}>{Math.round(viewport.scale * 100)}%</span>
          <button
            type="button"
            className={styles.dockBtn}
            aria-label="Zoom in"
            onClick={() => setViewport((v) => ({ ...v, scale: Math.min(1.8, Number((v.scale + 0.1).toFixed(2))) }))}
          >
            <Plus size={14} />
          </button>
        </div>

        <form className={styles.promptForm} onSubmit={handleAgentSubmit}>
          <Sparkles size={15} color="#cbe86b" aria-hidden="true" />
          <input
            className={styles.promptInput}
            value={agentPrompt}
            onChange={(e) => setAgentPrompt(e.target.value)}
            placeholder={copy.promptPlaceholder}
          />
          <button type="submit" className={styles.runAllBtn}>
            {copy.promptSubmit}
          </button>
        </form>

        <div style={{ width: 120 }} aria-hidden="true" />
      </div>
    </div>
  );
}
