#pragma once
// Kept in firmware so first-time provisioning also works without a filesystem image.
namespace portal {
constexpr char top[]=R"HTML(<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Tree Studio · Wi-Fi</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0c0e14;color:#edeff8;font:15px/1.55 system-ui;color-scheme:dark}
main{margin:6vh auto;padding:20px;max-width:490px}section{background:#161922;border:1px solid #323647;border-radius:19px;padding:24px}
strong,a{color:#c4b6ff}h1{font-size:24px;margin:10px 0;letter-spacing:-.6px}p{color:#b0b8cc;margin:12px 0}
label{display:block;font-weight:500;margin:15px 0 5px}input,select,button{font:inherit;font-size:16px;width:100%;padding:12px;border:1px solid #404557;border-radius:10px;background:#0d1018}button{cursor:pointer;margin-top:20px;font-weight:600;background:#b6a6ff;color:#161322}button.alt{margin:10px 0;background:#272939;color:#e3dfff}aside{padding:12px;background:#39282c;color:#ffc3af;border-radius:8px}footer{text-align:center;margin:20px 0;font-size:14px}
select{color:inherit;text-overflow:ellipsis}summary{cursor:pointer;color:#c4b6ff;padding:10px 0}
details{margin-top:16px;border-top:1px solid #323647}small{display:block;color:#b0b8cc;margin:6px 0}button:disabled{opacity:.45}footer{margin-bottom:0}
</style></head><body><main><section><strong>Tree Studio</strong>)HTML";
constexpr char intro[]=R"HTML(<h1>Connect your tree</h1>
<p>Choose a password-protected 2.4 GHz network. The strongest signals appear first.</p>)HTML";
constexpr char form[]=R"HTML(<form method="post" action="/wifi/join" autocomplete="off">
<label for="ssid">Nearby networks</label><select id="ssid" name="ssid" required>
<option value="" selected disabled>Choose a network…</option>)HTML";
constexpr char password[]=R"HTML(</select><label for="password">Wi-Fi password</label><input id="password" name="password" type="password" autocomplete="off" minlength="8" maxlength="63" required>)HTML";
constexpr char manual[]=R"HTML(<summary>Hidden or missing network</summary><form method="post" action="/wifi/join" autocomplete="off">
<label for="manual">Network name</label><input id="manual" name="ssid" maxlength="32" required autocapitalize="off" spellcheck="false">
<label for="manualPassword">Wi-Fi password</label><input id="manualPassword" name="password" type="password" autocomplete="off" minlength="8" maxlength="63" required>)HTML";
constexpr char submit[]=R"HTML(<button>Connect to Wi-Fi</button></form>)HTML";
constexpr char rescan[]=R"HTML(</details><form method="post" action="/wifi/rescan"><button class="alt">Scan again</button><small>Scanning briefly disconnects setup Wi-Fi. Rejoin ChristmasTree and reopen 192.168.4.1 to see the new list.</small>)HTML";
constexpr char scanning[]=R"HTML(<h1>Scanning nearby networks…</h1><p>Reconnect to ChristmasTree in a few seconds, then <a href="http://192.168.4.1/">reopen setup</a>.</p>)HTML";
constexpr char instructions[]=R"HTML(<p>Setup Wi-Fi turns off before the tree tries to join. Switch back to home Wi-Fi and open <b>http://tree.local</b>. If setup returns after about 30 seconds, reconnect and try again.</p>)HTML";
constexpr char retry[]=R"HTML(<form method="post" action="/wifi/retry">)HTML";
constexpr char bottom[]=R"HTML(</section></main></body></html>)HTML";
constexpr char joining[]=R"HTML(<h1>Trying your network…</h1>
<p>Switch this device back to your home Wi-Fi. Then open <a href="http://tree.local/">http://tree.local</a> in a regular browser.</p>
<p>If the setup network returns, reconnect to it and visit <b>http://192.168.4.1</b> to try a different network. The previous settings are kept until the new connection works.</p>)HTML";
}
