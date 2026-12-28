});const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gaoji', {
  // V2.0.7：透传选中的 serial，让主进程采对应设备的电量/型号/root。
  getStatus: (serial = '') => ipcRenderer.invoke('status:get', serial),
  run: (action, payload) => ipcRenderer.invoke('action:run', action, payload),
  // V2.0：请求中止当前任务。只发信号，不等待任务结束。
  cancel: () => ipcRenderer.invoke('action:cancel'),
  copyLog: (text) => ipcRenderer.invoke('log:copy', text),
  exportLog: (text) => ipcRenderer.invoke('log:export', text),
  onLog: (handler) => ipcRenderer.on('log', (_event, text) => handler(text)),
  // 刷机进度：主进程发结构化事件，界面据此显示进度条与实时输出。
  // 用结构化事件而非让前端解析日志字符串，日志格式调整时界面不会跟着失效。
  onFlashProgress: (handler) => ipcRenderer.on('flash-progress', (_event, payload) => handler(payload)),
  // V2.0.5 安装进度：逐包「正在装哪个 / 成了几个」由安装进度弹窗消费。
  onInstallProgress: (handler) => ipcRenderer.on('install-progress', (_event, payload) => handler(payload))
}