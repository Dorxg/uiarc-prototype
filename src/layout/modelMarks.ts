export type ModelMark = { id: string; name: string; src: string };

/** Models available on the platform. Single-colour glyphs: HappyWan / MAGI-2 official, rest lobehub.com/icons. */
export const MODEL_MARKS: readonly ModelMark[] = [
  { id: "happywan", name: "HappyWan", src: "/brand/models/happywan-mono.png" },
  { id: "magi-2", name: "MAGI-2", src: "/brand/models/magi-2-mono.svg" },
  { id: "seedance", name: "Seedance", src: "/brand/models/bytedance.svg" },
  { id: "wan", name: "Wan", src: "/brand/models/qwen.svg" },
  { id: "minimax", name: "MiniMax", src: "/brand/models/minimax.svg" },
  { id: "deepseek", name: "DeepSeek", src: "/brand/models/deepseek.svg" },
  { id: "doubao", name: "豆包", src: "/brand/models/doubao.svg" },
  { id: "kling", name: "Kling", src: "/brand/models/kling.svg" },
  { id: "vidu", name: "Vidu", src: "/brand/models/vidu.svg" },
];
