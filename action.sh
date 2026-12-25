#!/system/bin/sh
# SSQ网络优化 · 管理器“执行”按钮：立即热应用并输出状态
MODDIR=${0%/*}
[ -d "$MODDIR/bin" ] || MODDIR=/data/adb/modules/ssq_net
exec "$MODDIR/bin/ssq-net" action
