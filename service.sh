#!/system/bin/sh
# SSQ网络优化 · 开机服务：等待系统就绪后应用配置并拉起低负载守护

MODDIR=${0%/*}
[ -d "$MODDIR/bin" ] || MODDIR=/data/adb/modules/ssq_net

(
  i=0
  while [ "$(getprop sys.boot_completed 2>/dev/null)" != "1" ] && [ "$i" -lt 120 ]; do
    sleep 2
    i=$((i+1))
  done
  sleep 3
  if [ -x "$MODDIR/bin/ssq-net" ]; then
    "$MODDIR/bin/ssq-net" start
  fi
) &
