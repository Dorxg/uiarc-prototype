import { useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/i18n/LocaleProvider";
import appStyles from "./AppShell.module.css";
import styles from "./McpCliPopover.module.css";

type Tab = "mcp" | "cli";

const MCP_CONFIG = `{
  "mcpServers": {
    "tiaoyue": {
      "url": "https://mcp.tiaoyue.com/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}`;

const CLI_COMMANDS = `npm install -g @tiaoyue/cli
tiaoyue login
tiaoyue create film ./script.txt --ratio 9:16`;

const COPY = {
  zh: {
    trigger: "MCP / CLI",
    title: "在你的工具里使用跳跃视界",
    tabs: { mcp: "MCP", cli: "CLI" } as Record<Tab, string>,
    desc: {
      mcp: "把下面的配置加入 Cursor、Claude 等支持 MCP 的客户端，就能让 AI 助手直接调用创作能力。",
      cli: "在终端安装命令行工具并登录，用脚本批量创建与生成。",
    } as Record<Tab, string>,
    copy: "复制",
    copied: "已复制",
    note: "示例配置，正式地址与密钥以开发者文档为准。",
  },
  en: {
    trigger: "MCP / CLI",
    title: "Use Tiaoyue from your own tools",
    tabs: { mcp: "MCP", cli: "CLI" } as Record<Tab, string>,
    desc: {
      mcp: "Add this to Cursor, Claude, or any MCP client so your assistant can call the creation tools directly.",
      cli: "Install the command-line tool, sign in, and script batch creation from your terminal.",
    } as Record<Tab, string>,
    copy: "Copy",
    copied: "Copied",
    note: "Sample config — use the address and key from the developer docs.",
  },
};

function TerminalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="11" rx="2.4" stroke="currentColor" strokeWidth="1.3" />
      <path d="m4.8 6.2 2 1.8-2 1.8M8.6 10h2.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Top-bar entry for developers: shows how to connect the MCP server or install the CLI. */
export function McpCliPopover() {
  const { locale } = useLocale();
  const copy = COPY[locale.startsWith("zh") ? "zh" : "en"];
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("mcp");
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const code = tab === "mcp" ? MCP_CONFIG : CLI_COMMANDS;
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard may be blocked; the visual feedback still tells the prototype story */
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button type="button" className={appStyles.homeLink}>
          <TerminalIcon />
          <span>{copy.trigger}</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={styles.panel}
          side="bottom"
          align="end"
          sideOffset={10}
          collisionPadding={12}
          aria-label={copy.title}
        >
          <h3 className={styles.title}>{copy.title}</h3>
          <div className={styles.tabs} role="tablist" aria-label="MCP / CLI">
            {(["mcp", "cli"] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                className={styles.tab}
                onClick={() => {
                  setTab(item);
                  setCopied(false);
                }}
              >
                {copy.tabs[item]}
              </button>
            ))}
          </div>
          <p className={styles.desc}>{copy.desc[tab]}</p>
          <div className={styles.code}>
            <pre>
              <code>{code}</code>
            </pre>
            <button type="button" className={styles.copy} onClick={onCopy} aria-live="polite">
              <Icon name={copied ? "indicators-check" : "code-copy"} size={13} aria-hidden="true" />
              {copied ? copy.copied : copy.copy}
            </button>
          </div>
          <p className={styles.note}>{copy.note}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
