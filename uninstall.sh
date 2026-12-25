#!/system/bin/sh
# SSQ网络优化 · 卸载：停止守护、还原系统原值、清理数据目录
MODDIR=${0%/*}
[ -d "$MODDIR/bin" ] || MODDIR=/data/adb/modules/ssq_net
if [ -x "$MODDIR/bin/ssq-net" ]; then
  "$MODDIR/bin/ssq-net" stop >/dev/null 2>&1
  "$MODDIR/bin/ssq-net" revert >/dev/null 2>&1
fi
rm -rf /data/adb/ssq_net 2>/dev/null
