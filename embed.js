/* Roofing AI website integration widget.
   Add this script to a customer's website. It opens the hosted Roofing AI
   experience in an isolated iframe; it does not read or modify the host page. */
(function () {
  "use strict";
  if (window.RoofingAIWidgetLoaded) return;
  window.RoofingAIWidgetLoaded = true;
  var script = document.currentScript;
  var appUrl = (script && script.getAttribute("data-app-url")) || "";
  var label = (script && script.getAttribute("data-label")) || "Roofing AI";
  var accent = (script && script.getAttribute("data-accent")) || "#e56f2e";
  var navy = (script && script.getAttribute("data-navy")) || "#172f3b";
  if (!appUrl || !/^https:\/\//i.test(appUrl)) {
    console.error("Roofing AI: set data-app-url to your deployed HTTPS app URL.");
    return;
  }
  appUrl = appUrl.replace(/\/$/, "");
  var shadowHost = document.createElement("div");
  shadowHost.id = "roofing-ai-widget-host";
  shadowHost.style.cssText = "position:fixed;z-index:2147483000;right:20px;bottom:20px;";
  document.body.appendChild(shadowHost);
  var shadow = shadowHost.attachShadow({mode:"open"});
  var style = document.createElement("style");
  style.textContent = [
    ":host{all:initial;font-family:Arial,sans-serif}",
    ".launch{border:0;border-radius:999px;padding:15px 20px;background:"+accent+";color:#fff;font:700 14px Arial,sans-serif;box-shadow:0 8px 28px #0003;cursor:pointer}",
    ".launch:focus-visible,.close:focus-visible{outline:3px solid #fff;outline-offset:3px}",
    ".backdrop{position:fixed;inset:0;background:#101820a8;display:none;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}",
    ".backdrop.open{display:flex}",
    ".panel{width:min(1120px,100%);height:min(820px,94vh);background:#fff;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 80px #0005}",
    ".bar{height:54px;flex:0 0 54px;background:"+navy+";color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 16px;box-sizing:border-box;font:700 14px Arial,sans-serif}",
    ".close{border:0;border-radius:6px;background:"+accent+";color:#fff;font:700 22px Arial,sans-serif;width:36px;height:36px;cursor:pointer}",
    "iframe{border:0;width:100%;height:100%;background:#fff}",
    "@media(max-width:600px){.backdrop{padding:0}.panel{height:100%;width:100%;border-radius:0}.launch{padding:13px 16px}}"
  ].join("");
  shadow.appendChild(style);
  var launch = document.createElement("button");
  launch.className = "launch";
  launch.type = "button";
  launch.textContent = "✦ " + label;
  launch.setAttribute("aria-haspopup","dialog");
  var backdrop = document.createElement("div");
  backdrop.className = "backdrop";
  backdrop.innerHTML = '<section class="panel" role="dialog" aria-modal="true" aria-label="Roofing AI tools"><div class="bar"><span></span><button class="close" type="button" aria-label="Close Roofing AI">×</button></div><iframe title="Roofing AI tools" loading="lazy" allow="clipboard-read; clipboard-write"></iframe></section>';
  backdrop.querySelector(".bar span").textContent = label;
  var frame = backdrop.querySelector("iframe");
  frame.src = appUrl + "/?embedded=1";
  function open(){backdrop.classList.add("open");launch.setAttribute("aria-expanded","true");backdrop.querySelector(".close").focus();}
  function close(){backdrop.classList.remove("open");launch.setAttribute("aria-expanded","false");launch.focus();}
  launch.addEventListener("click",open);
  backdrop.querySelector(".close").addEventListener("click",close);
  backdrop.addEventListener("click",function(e){if(e.target===backdrop)close();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&backdrop.classList.contains("open"))close();});
  shadow.appendChild(launch);
  shadow.appendChild(backdrop);
})();