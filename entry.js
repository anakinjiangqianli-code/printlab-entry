'use strict';
const repository = 'anakinjiangqianli-code/printlab-entry';
const permanentDestination = 'https://printlab.pocketbay.app';
let busy = false;
function permanentTarget(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !/^[a-z0-9]+(?:-[a-z0-9]+)*\.pocketbay\.app$/.test(url.hostname)
        || url.username || url.password || url.port || url.pathname !== '/' || url.search || url.hash) return null;
    return url.origin + '/#/fleet';
  } catch { return null; }
}
function destination(record, now = Date.now()) {
  if (record?.online !== true || typeof record.checked_at !== 'string') return null;
  const age = now - Date.parse(record.checked_at);
  if (!Number.isFinite(age) || age < -120000 || age > 600000) return null;
  try {
    const url = new URL(record.url);
    if (url.protocol !== 'https:' || !/^[a-z0-9]+(?:-[a-z0-9]+)*\.trycloudflare\.com$/.test(url.hostname)
        || url.username || url.password || url.port || url.pathname !== '/' || url.search || url.hash) return null;
    return url.origin + '/#/fleet';
  } catch { return null; }
}
async function statusRecord() {
  const suffix = '?ref=runtime&t=' + Date.now();
  try {
    const response = await fetch('https://api.github.com/repos/' + repository + '/contents/status.json' + suffix,
      {cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('status');
    const body = await response.json();
    return JSON.parse(atob(body.content.replace(/\s/g, '')));
  } catch {
    const response = await fetch('https://raw.githubusercontent.com/' + repository + '/runtime/status.json?t=' + Date.now(),
      {cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('status');
    return response.json();
  }
}
async function connect() {
  if (busy) return;
  busy = true;
  const title = document.getElementById('title'), message = document.getElementById('message');
  const open = document.getElementById('open');
  open.hidden = true;
  title.textContent = '正在连接工作台';
  message.textContent = '正在查找最新连接地址……';
  try {
    const target = permanentTarget(permanentDestination) || destination(await statusRecord());
    if (target) {
      title.textContent = '工作台已连接';
      message.textContent = '即将打开登录页面；没有跳转时请点击“进入工作台”。';
      open.href = target;open.hidden = false;
      window.location.replace(target);
    } else {
      title.textContent = '工作台暂时离线';
      message.textContent = '请确认工作台电脑已开机、登录并联网。恢复后仍可使用本链接，页面会每分钟重试。';
    }
  } catch {
    title.textContent = '暂时无法连接';
    message.textContent = '请检查网络后重试；也可稍后重新打开本链接。';
  } finally { busy = false; }
}
document.getElementById('retry').addEventListener('click', connect);
connect();
setInterval(connect, 60000);
