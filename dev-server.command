#!/bin/bash
# Double-click in Finder to start the Vistap dev server, or stop it.
# Runs the shared controller in scripts/dev-server.sh.
cd "$(dirname "$0")" || exit 1

echo "Vistap dev server"
echo "  1) 启动 (start)"
echo "  2) 停止 (stop)"
echo "  3) 重启 (restart)"
echo "  4) 查看状态 (status)"
printf "选择 [1-4，回车默认 1]: "
read -r choice

case "${choice:-1}" in
  1) ./scripts/dev-server.sh start ;;
  2) ./scripts/dev-server.sh stop ;;
  3) ./scripts/dev-server.sh restart ;;
  4) ./scripts/dev-server.sh status ;;
  *) echo "无效选择: $choice" ;;
esac

echo
read -r -p "按回车关闭窗口..." _
