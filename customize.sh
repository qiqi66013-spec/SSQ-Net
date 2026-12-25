#!/system/bin/sh
# SSQ网络优化 · 安装脚本（Magisk / KernelSU / APatch 通用）

ui_print "- 正在安装 SSQ网络优化"
ui_print "- 作者: 声声柒"

MODDIR=${MODPATH:-${0%/*}}
[ -d "$MODDIR/bin" ] || MODDIR=${0%/*}

ui_print "- 架构: $(getprop ro.product.cpu.abi 2>/dev/null)"
ui_print "- 内核: $(uname -r 2>/dev/null)"
ui_print "- 系统: Android $(getprop ro.build.version.release 2>/dev/null)"

if [ ! -f "$MODDIR/bin/ssq-net" ]; then
  abort "缺少 bin/ssq-net，安装包不完整"
fi

for f in bin/ssq-net bin/ssq service.sh action.sh uninstall.sh; do
  if [ -f "$MODDIR/$f" ]; then
    chmod 0755 "$MODDIR/$f" 2>/dev/null
    if command -v set_perm >/dev/null 2>&1; then
      set_perm "$MODDIR/$f" 0 0 0755
    fi
  fi
done

# 独立数据目录：保留升级前的配置、备份与热修
mkdir -p /data/adb/ssq_net/hotfix 2>/dev/null
if [ ! -f /data/adb/ssq_net/config.conf ]; then
  printf 'enabled=1\nprofile=game\nqdisc=auto\ninterval=20\nwifi_ll=0\ndns_opt=0\n' > /data/adb/ssq_net/config.conf 2>/dev/null
fi
chmod 700 /data/adb/ssq_net /data/adb/ssq_net/hotfix 2>/dev/null
chmod 600 /data/adb/ssq_net/config.conf 2>/dev/null

ui_print "- 配置目录: /data/adb/ssq_net"
ui_print "- 重启后自动生效；打开 KernelSU 模块页的 WebUI 即可调节"
ui_print "- 安装完成"
